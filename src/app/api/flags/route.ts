import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getDefaultProject } from "@/lib/project";
import { getActingRole, getActorName } from "@/lib/auth";
import { serializeFlag } from "@/lib/serialize";

const stateInclude = {
  states: {
    include: { environment: true, rules: true },
    orderBy: { environment: { isProduction: "asc" as const } },
  },
};

export async function GET() {
  const project = await getDefaultProject();
  const flags = await db.featureFlag.findMany({
    where: { projectId: project.id, archived: false },
    include: stateInclude,
    orderBy: { createdAt: "asc" },
  });

  return NextResponse.json({ flags: flags.map(serializeFlag) });
}

export async function POST(req: NextRequest) {
  const role = getActingRole();
  if (role === "Viewer") {
    return NextResponse.json(
      { error: "Viewers cannot create flags." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const key = String(body.key || "").trim();
  const name = String(body.name || "").trim();
  const description = body.description ? String(body.description) : null;

  if (!key || !name) {
    return NextResponse.json(
      { error: "A flag key and name are required." },
      { status: 400 }
    );
  }
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(key)) {
    return NextResponse.json(
      { error: "Key must be lowercase kebab-case, e.g. new-checkout-flow." },
      { status: 400 }
    );
  }

  const project = await getDefaultProject();

  const existing = await db.featureFlag.findUnique({
    where: { projectId_key: { projectId: project.id, key } },
  });
  if (existing) {
    return NextResponse.json(
      { error: `A flag with key "${key}" already exists.` },
      { status: 409 }
    );
  }

  const flag = await db.featureFlag.create({
    data: {
      projectId: project.id,
      key,
      name,
      description,
      states: {
        create: project.environments.map((env) => ({
          environmentId: env.id,
          enabled: false,
          rolloutPercentage: 0,
        })),
      },
    },
    include: stateInclude,
  });

  await db.auditLog.create({
    data: {
      flagId: flag.id,
      action: "flag.created",
      actor: getActorName(),
      message: `Created flag "${name}" (${key})`,
    },
  });

  return NextResponse.json({ flag: serializeFlag(flag) }, { status: 201 });
}
