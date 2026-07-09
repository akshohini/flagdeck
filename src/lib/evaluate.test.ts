import { describe, it, expect } from "vitest";
import { evaluateFlag, bucketFor, hashString } from "./evaluate";

describe("hashString / bucketFor", () => {
  it("is deterministic for the same input", () => {
    expect(hashString("hello")).toBe(hashString("hello"));
    expect(bucketFor("flag-a", "user-1")).toBe(bucketFor("flag-a", "user-1"));
  });

  it("produces a bucket within 0-99", () => {
    for (const id of ["a", "user-2", "someone@test.com", "🚀"]) {
      const b = bucketFor("flag-a", id);
      expect(b).toBeGreaterThanOrEqual(0);
      expect(b).toBeLessThan(100);
    }
  });

  it("differs across flag keys for the same user (avoids correlated rollouts)", () => {
    const a = bucketFor("flag-a", "user-1");
    const b = bucketFor("flag-b", "user-1");
    // Not a strict guarantee for every possible input, but true for this pair.
    expect(a === b).toBe(false);
  });
});

describe("evaluateFlag", () => {
  const baseState = {
    key: "new-checkout-flow",
    enabled: true,
    rolloutPercentage: 0,
    rules: [],
  };

  it("returns false when the flag is disabled, regardless of rollout", () => {
    const result = evaluateFlag(
      { ...baseState, enabled: false, rolloutPercentage: 100 },
      { userId: "u1" }
    );
    expect(result.value).toBe(false);
    expect(result.reason).toBe("flag_disabled");
  });

  it("respects a 0% rollout as always excluded when no rules match", () => {
    const result = evaluateFlag(baseState, { userId: "any-user" });
    expect(result.value).toBe(false);
    expect(result.reason).toBe("rollout_excluded");
  });

  it("respects a 100% rollout as always included when no rules match", () => {
    const result = evaluateFlag(
      { ...baseState, rolloutPercentage: 100 },
      { userId: "any-user" }
    );
    expect(result.value).toBe(true);
    expect(result.reason).toBe("rollout_included");
  });

  it("matches an 'equals' rule case-insensitively", () => {
    const result = evaluateFlag(
      {
        ...baseState,
        rolloutPercentage: 0,
        rules: [{ attribute: "region", operator: "equals", value: "Europe" }],
      },
      { region: "europe", userId: "u1" }
    );
    expect(result.value).toBe(true);
    expect(result.reason).toBe("rule_match");
  });

  it("matches an 'ends_with' rule for email domains", () => {
    const result = evaluateFlag(
      {
        ...baseState,
        rules: [{ attribute: "email", operator: "ends_with", value: "@test.com" }],
      },
      { email: "qa+1@test.com" }
    );
    expect(result.value).toBe(true);
    expect(result.reason).toBe("rule_match");
  });

  it("matches an 'in' rule against a comma-separated list", () => {
    const result = evaluateFlag(
      {
        ...baseState,
        rules: [{ attribute: "plan", operator: "in", value: "pro, enterprise" }],
      },
      { plan: "enterprise" }
    );
    expect(result.value).toBe(true);
  });

  it("falls back to rollout bucketing when no rule matches", () => {
    const result = evaluateFlag(
      {
        ...baseState,
        rolloutPercentage: 100,
        rules: [{ attribute: "region", operator: "equals", value: "Europe" }],
      },
      { region: "Asia", userId: "u1" }
    );
    expect(result.value).toBe(true);
    expect(result.reason).toBe("rollout_included");
  });

  it("is stable: the same user gets the same result on repeated evaluation", () => {
    const state = { ...baseState, rolloutPercentage: 50 };
    const user = { userId: "consistent-user" };
    const first = evaluateFlag(state, user);
    const second = evaluateFlag(state, user);
    expect(first.value).toBe(second.value);
    expect(first.bucket).toBe(second.bucket);
  });
});
