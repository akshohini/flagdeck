 import { cookies } from "next/headers";
import type { Role } from "./types";

export const ROLE_COOKIE = "flagdeck_role";
export const ACTOR_COOKIE = "flagdeck_actor";

/**
 * FlagDeck mocks authentication with a role picker in the top bar rather than
 * a real login system (no external services, no API keys). The chosen role
 * and display name are stored in cookies and enforced here on every
 * mutating API call, so the "Viewer can't touch Production" rule is a real
 * server-side check, not just a disabled button in the UI.
 */
export function getActingRole(): Role {
  const value = cookies().get(ROLE_COOKIE)?.value;
  if (value === "Admin" || value === "Editor" || value === "Viewer") return value;
  return "Admin";
}

export function getActorName(): string {
  const raw = cookies().get(ACTOR_COOKIE)?.value;
  if (!raw) return "Alex (Admin)";
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}
