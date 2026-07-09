import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getDefaultProject } from "@/lib/project";
import { serializeAuditLog } from "@/lib/serialize";

export async function GET(req: NextRequest) {
  const project = await getDefaultProject();
  const limit = Number(new URL(req.url).searchParams.get("limit") || 20);

  const logs = await db.auditLog.findMany({
    where: { flag: { projectId: project.id } },
    include: { flag: true, environment: true },
    orderBy: { createdAt: "desc" },
    take: Math.min(limit, 100),
  });

  return NextResponse.json({ logs: logs.map(serializeAuditLog) });
}
