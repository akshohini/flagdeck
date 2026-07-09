import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getActingRole, getActorName } from "@/lib/auth";
import { canEdit } from "@/lib/types";
import { serializeFlag } from "@/lib/serialize";

const stateInclude = {
  states: {
    include: { environment: true, rules: true },
    orderBy: { environment: { isProduction: "asc" as const } },
  },
};

interface EnvironmentRow {
  key: string;
  name: string;
  isProduction: boolean;
}

interface RuleRow {
  id: string;
  attribute: string;
  operator: string;
  value: string;
}

interface StateRow {
  id: string;
  environmentId: string;
  enabled: boolean;
  rolloutPercentage: number;
  environment: EnvironmentRow;
  rules: RuleRow[];
}

interface FlagWithStates {
  id: string;
  key: string;
  name: string;
  description: string | null;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
  states: StateRow[];
}

async function loadFlag(id: string): Promise<FlagWithStates | null> {
  return db.featureFlag.findUnique({ where: { id }, include: stateInclude });
}

interface AuditLogRow {
  id: string;
  environment: { name: string } | null;
  action: string;
  actor: string;
  message: string;
  createdAt: Date;
}

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const flag = await loadFlag(params.id);
  if (!flag) return NextResponse.json({ error: "Flag not found." }, { status: 404 });

  const auditLogs: AuditLogRow[] = await db.auditLog.findMany({
    where: { flagId: params.id },
    include: { environment: true, flag: true },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return NextResponse.json({
    flag: serializeFlag(flag),
    auditLogs: auditLogs.map((l) => ({
      id: l.id,
      environmentName: l.environment?.name ?? null,
      action: l.action,
      actor: l.actor,
      message: l.message,
      createdAt: l.createdAt.toISOString(),
    })),
  });
}

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const role = getActingRole();
  const actor = getActorName();
  const body = await req.json();
  const flag = await loadFlag(params.id);
  if (!flag) return NextResponse.json({ error: "Flag not found." }, { status: 404 });

  const { action } = body;

  if (action === "toggle" || action === "rollout") {
    const state = flag.states.find((s) => s.environmentId === body.environmentId);
    if (!state) {
      return NextResponse.json({ error: "Environment state not found." }, { status: 404 });
    }
    if (!canEdit(role, state.environment.isProduction)) {
      return NextResponse.json(
        {
          error:
            role === "Viewer"
              ? "Viewers have read-only access and cannot change flags."
              : `Editors cannot modify flags in ${state.environment.name}. Switch to Admin.`,
        },
        { status: 403 }
      );
    }

    if (action === "toggle") {
      const nextEnabled = !state.enabled;
      await db.flagEnvironmentState.update({
        where: { id: state.id },
        data: { enabled: nextEnabled },
      });
      await db.auditLog.create({
        data: {
          flagId: flag.id,
          environmentId: state.environmentId,
          action: "flag.toggled",
          actor,
          message: `${nextEnabled ? "Enabled" : "Disabled"} "${flag.name}" in ${state.environment.name}`,
        },
      });
    } else {
      const pct = Math.max(0, Math.min(100, Number(body.rolloutPercentage)));
      await db.flagEnvironmentState.update({
        where: { id: state.id },
        data: { rolloutPercentage: pct },
      });
      await db.auditLog.create({
        data: {
          flagId: flag.id,
          environmentId: state.environmentId,
          action: "flag.rollout_changed",
          actor,
          message: `Set rollout for "${flag.name}" in ${state.environment.name} to ${pct}%`,
        },
      });
    }
  } else if (action === "add_rule") {
    const state = flag.states.find((s) => s.environmentId === body.environmentId);
    if (!state) {
      return NextResponse.json({ error: "Environment state not found." }, { status: 404 });
    }
    if (!canEdit(role, state.environment.isProduction)) {
      return NextResponse.json(
        { error: "You don't have permission to add rules in this environment." },
        { status: 403 }
      );
    }
    const { attribute, operator, value } = body.rule || {};
    if (!attribute || !operator || !value) {
      return NextResponse.json({ error: "Rule requires attribute, operator and value." }, { status: 400 });
    }
    await db.targetingRule.create({
      data: { stateId: state.id, attribute, operator, value: String(value) },
    });
    await db.auditLog.create({
      data: {
        flagId: flag.id,
        environmentId: state.environmentId,
        action: "rule.added",
        actor,
        message: `Added rule "${attribute} ${operator} ${value}" to "${flag.name}" in ${state.environment.name}`,
      },
    });
  } else if (action === "remove_rule") {
    const ruleId = body.ruleId as string;
    let target: { id: string; attribute: string; operator: string; value: string } | undefined;
    let owningState: (typeof flag.states)[number] | undefined;
    for (const s of flag.states) {
      const r = s.rules.find((r) => r.id === ruleId);
      if (r) {
        target = r;
        owningState = s;
        break;
      }
    }
    if (!target || !owningState) {
      return NextResponse.json({ error: "Rule not found." }, { status: 404 });
    }
    if (!canEdit(role, owningState.environment.isProduction)) {
      return NextResponse.json(
        { error: "You don't have permission to remove rules in this environment." },
        { status: 403 }
      );
    }
    await db.targetingRule.delete({ where: { id: ruleId } });
    await db.auditLog.create({
      data: {
        flagId: flag.id,
        environmentId: owningState.environmentId,
        action: "rule.removed",
        actor,
        message: `Removed rule "${target.attribute} ${target.operator} ${target.value}" from "${flag.name}"`,
      },
    });
  } else {
    return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  }

  const updated = await loadFlag(params.id);
  return NextResponse.json({ flag: serializeFlag(updated!) });
}

export async function DELETE(_req: NextRequest, { params }: { params: { id: string } }) {
  const role = getActingRole();
  if (role !== "Admin") {
    return NextResponse.json({ error: "Only Admins can archive flags." }, { status: 403 });
  }
  const flag = await db.featureFlag.update({
    where: { id: params.id },
    data: { archived: true },
  });
  await db.auditLog.create({
    data: {
      flagId: flag.id,
      action: "flag.archived",
      actor: getActorName(),
      message: `Archived "${flag.name}"`,
    },
  });
  return NextResponse.json({ ok: true });
}
