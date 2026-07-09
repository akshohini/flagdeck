// Core flag evaluation logic — pure functions, no I/O, fully unit-testable.
// This is the same logic used by the /api/evaluate mock SDK endpoint and by
// the in-browser simulator, so both stay perfectly in sync.

export type RuleOperator = "equals" | "contains" | "ends_with" | "in";

export interface RuleLike {
  attribute: string;
  operator: string;
  value: string;
}

export interface UserContext {
  userId?: string;
  email?: string;
  region?: string;
  plan?: string;
  [key: string]: string | undefined;
}

export interface FlagStateLike {
  key: string;
  enabled: boolean;
  rolloutPercentage: number;
  rules: RuleLike[];
}

export interface EvaluationResult {
  key: string;
  value: boolean;
  reason:
    | "flag_disabled"
    | "rule_match"
    | "rollout_included"
    | "rollout_excluded";
  detail: string;
  bucket?: number;
  rolloutPercentage?: number;
}

/**
 * Deterministic string hash (FNV-1a, 32-bit) so the same user always lands in
 * the same rollout bucket for a given flag — no randomness, no server state.
 */
export function hashString(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/** Maps a flag key + stable user identifier to a 0-99 bucket. */
export function bucketFor(flagKey: string, identifier: string): number {
  return hashString(`${flagKey}::${identifier}`) % 100;
}

function stableIdentifier(user: UserContext): string {
  return user.userId || user.email || user.region || "anonymous";
}

function matchesRule(rule: RuleLike, user: UserContext): boolean {
  const raw = user[rule.attribute];
  if (raw === undefined || raw === null || raw === "") return false;
  const subject = raw.toLowerCase();
  const target = rule.value.toLowerCase();

  switch (rule.operator as RuleOperator) {
    case "equals":
      return subject === target;
    case "contains":
      return subject.includes(target);
    case "ends_with":
      return subject.endsWith(target);
    case "in":
      return target
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
        .includes(subject);
    default:
      return false;
  }
}

/**
 * Evaluate a single flag's state against a user context.
 *
 * Order of precedence:
 *   1. Flag disabled in this environment -> always false.
 *   2. Any targeting rule matches -> true (rules force the flag on).
 *   3. Otherwise, deterministic rollout bucket decides the outcome.
 */
export function evaluateFlag(
  state: FlagStateLike,
  user: UserContext
): EvaluationResult {
  if (!state.enabled) {
    return {
      key: state.key,
      value: false,
      reason: "flag_disabled",
      detail: "Flag is turned off in this environment.",
    };
  }

  const matchedRule = state.rules.find((rule) => matchesRule(rule, user));
  if (matchedRule) {
    return {
      key: state.key,
      value: true,
      reason: "rule_match",
      detail: `Matched rule: ${matchedRule.attribute} ${matchedRule.operator} "${matchedRule.value}"`,
    };
  }

  const identifier = stableIdentifier(user);
  const bucket = bucketFor(state.key, identifier);
  const included = bucket < state.rolloutPercentage;

  return {
    key: state.key,
    value: included,
    reason: included ? "rollout_included" : "rollout_excluded",
    detail: included
      ? `User bucket ${bucket} is within the ${state.rolloutPercentage}% rollout.`
      : `User bucket ${bucket} falls outside the ${state.rolloutPercentage}% rollout.`,
    bucket,
    rolloutPercentage: state.rolloutPercentage,
  };
}

export function evaluateFlags(
  states: FlagStateLike[],
  user: UserContext
): Record<string, EvaluationResult> {
  return Object.fromEntries(
    states.map((state) => [state.key, evaluateFlag(state, user)])
  );
}
