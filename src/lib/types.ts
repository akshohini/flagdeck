export type Role = "Admin" | "Editor" | "Viewer";

export const ROLES: Role[] = ["Admin", "Editor", "Viewer"];

/** Can this role toggle/edit a flag in an environment with the given prod flag? */
export function canEdit(role: Role, isProduction: boolean): boolean {
  if (role === "Viewer") return false;
  if (role === "Editor" && isProduction) return false;
  return true;
}

export interface RuleDTO {
  id: string;
  attribute: string;
  operator: string;
  value: string;
}

export interface StateDTO {
  id: string;
  environmentId: string;
  environmentKey: string;
  environmentName: string;
  isProduction: boolean;
  enabled: boolean;
  rolloutPercentage: number;
  rules: RuleDTO[];
}

export interface FlagDTO {
  id: string;
  key: string;
  name: string;
  description: string | null;
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  states: StateDTO[];
}

export interface AuditLogDTO {
  id: string;
  flagId: string | null;
  flagName: string | null;
  environmentId: string | null;
  environmentName: string | null;
  action: string;
  actor: string;
  message: string;
  createdAt: string;
}
