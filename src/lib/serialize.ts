import type { FlagDTO, AuditLogDTO } from "./types";

type PrismaFlagWithRelations = {
  id: string;
  key: string;
  name: string;
  description: string | null;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
  states: Array<{
    id: string;
    environmentId: string;
    enabled: boolean;
    rolloutPercentage: number;
    environment: { key: string; name: string; isProduction: boolean };
    rules: Array<{ id: string; attribute: string; operator: string; value: string }>;
  }>;
};

export function serializeFlag(flag: PrismaFlagWithRelations): FlagDTO {
  return {
    id: flag.id,
    key: flag.key,
    name: flag.name,
    description: flag.description,
    archived: flag.archived,
    createdAt: flag.createdAt.toISOString(),
    updatedAt: flag.updatedAt.toISOString(),
    states: flag.states.map((s) => ({
      id: s.id,
      environmentId: s.environmentId,
      environmentKey: s.environment.key,
      environmentName: s.environment.name,
      isProduction: s.environment.isProduction,
      enabled: s.enabled,
      rolloutPercentage: s.rolloutPercentage,
      rules: s.rules.map((r) => ({
        id: r.id,
        attribute: r.attribute,
        operator: r.operator,
        value: r.value,
      })),
    })),
  };
}

type PrismaAuditLog = {
  id: string;
  flagId: string | null;
  flag: { name: string } | null;
  environmentId: string | null;
  environment: { name: string } | null;
  action: string;
  actor: string;
  message: string;
  createdAt: Date;
};

export function serializeAuditLog(log: PrismaAuditLog): AuditLogDTO {
  return {
    id: log.id,
    flagId: log.flagId,
    flagName: log.flag?.name ?? null,
    environmentId: log.environmentId,
    environmentName: log.environment?.name ?? null,
    action: log.action,
    actor: log.actor,
    message: log.message,
    createdAt: log.createdAt.toISOString(),
  };
}
