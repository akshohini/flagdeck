import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getDefaultProject } from "@/lib/project";
import { evaluateFlags, type UserContext } from "@/lib/evaluate";

/**
 * Mock SDK endpoint. Given an environment key and a user context, returns
 * the resolved boolean for every non-archived flag — exactly what a real
 * client SDK would call on app start.
 *
 * POST body: { environmentKey: "staging" | "production", user: { userId?, email?, region?, plan? } }
 */
interface EnvLike {
  key: string;
}

interface RuleRow {
  attribute: string;
  operator: string;
  value: string;
}

interface StateRow {
  enabled: boolean;
  rolloutPercentage: number;
  rules: RuleRow[];
}

interface FlagRow {
  key: string;
  states: StateRow[];
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const environmentKey = String(body.environmentKey || "production");
  const user: UserContext = body.user || {};

  const project = await getDefaultProject();
  const environment = project.environments.find((e: EnvLike) => e.key === environmentKey);
  if (!environment) {
    return NextResponse.json({ error: `Unknown environment "${environmentKey}".` }, { status: 404 });
  }

  const flags: FlagRow[] = await db.featureFlag.findMany({
    where: { projectId: project.id, archived: false },
    include: {
      states: {
        where: { environmentId: environment.id },
        include: { rules: true },
      },
    },
  });

  const states = flags
    .filter((f) => f.states.length > 0)
    .map((f) => ({
      key: f.key,
      enabled: f.states[0].enabled,
      rolloutPercentage: f.states[0].rolloutPercentage,
      rules: f.states[0].rules.map((r) => ({
        attribute: r.attribute,
        operator: r.operator,
        value: r.value,
      })),
    }));

  const results = evaluateFlags(states, user);

  return NextResponse.json({
    environment: environment.key,
    user,
    flags: results,
  });
}
