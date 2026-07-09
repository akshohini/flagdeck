"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { RolloutMeter } from "@/components/ui/RolloutMeter";
import { Badge } from "@/components/ui/Badge";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { useEnvironment } from "@/components/EnvironmentProvider";
import { apiFetch, ApiError } from "@/lib/api";

interface EvalResult {
  key: string;
  value: boolean;
  reason: string;
  detail: string;
  bucket?: number;
  rolloutPercentage?: number;
}

const PRESETS = [
  { label: "EU tester", userId: "u-2201", email: "maria@company.eu", region: "Europe", plan: "pro" },
  { label: "QA account", userId: "u-9981", email: "qa+7@test.com", region: "United States", plan: "free" },
  { label: "Random free user", userId: "u-5510", email: "jamie@gmail.com", region: "Asia", plan: "free" },
  { label: "Enterprise admin", userId: "u-1042", email: "ops@acme.io", region: "United States", plan: "enterprise" },
];

export default function SimulatorPage() {
  const { environmentKey } = useEnvironment();
  const [user, setUser] = useState({ ...PRESETS[0] });
  const [results, setResults] = useState<Record<string, EvalResult> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    apiFetch<{ flags: Record<string, EvalResult> }>("/api/evaluate", {
      method: "POST",
      body: JSON.stringify({
        environmentKey,
        user: { userId: user.userId, email: user.email, region: user.region, plan: user.plan },
      }),
    })
      .then((res) => {
        if (!cancelled) setResults(res.flags);
      })
      .catch((e) => {
        if (!cancelled) setError(e instanceof ApiError ? e.message : "Couldn't evaluate flags.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [environmentKey, user]);

  const entries = results ? Object.values(results) : [];
  const onCount = entries.filter((r) => r.value).length;

  return (
    <AppShell
      title="Simulator"
      subtitle="See exactly which flags resolve to true or false for a given user"
    >
      <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2 rounded-2xl border border-base-700 bg-base-900/50 p-5 shadow-panel h-fit">
          <h2 className="font-medium text-ink-100 mb-1">Mock user profile</h2>
          <p className="text-xs text-ink-500 mb-4">
            Values are matched against each flag&apos;s targeting rules and rollout bucket — live, as you type.
          </p>

          <div className="flex flex-wrap gap-1.5 mb-4">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => setUser({ ...p })}
                className="rounded-full border border-base-600 px-2.5 py-1 text-xs text-ink-300 hover:border-accent hover:text-accent-bright transition-colors"
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-3">
            <Field label="User ID" value={user.userId} onChange={(v) => setUser({ ...user, userId: v })} mono />
            <Field label="Email" value={user.email} onChange={(v) => setUser({ ...user, email: v })} mono />
            <Field label="Region" value={user.region} onChange={(v) => setUser({ ...user, region: v })} />
            <Field label="Plan" value={user.plan} onChange={(v) => setUser({ ...user, plan: v })} />
          </div>
        </div>

        <div className="lg:col-span-3 rounded-2xl border border-base-700 bg-base-900/50 shadow-panel">
          <div className="flex items-center justify-between border-b border-base-800 px-5 py-4">
            <h2 className="font-medium text-ink-100">
              Resolved flags <span className="text-ink-500 font-normal">— {environmentKey}</span>
            </h2>
            <Badge tone="ok">{onCount}/{entries.length} on</Badge>
          </div>

          {error && (
            <div className="p-5">
              <InlineAlert>{error}</InlineAlert>
            </div>
          )}

          {loading && !results ? (
            <div className="px-5 py-10 text-center text-sm text-ink-500">Evaluating…</div>
          ) : (
            <ul>
              {entries.map((r) => (
                <li key={r.key} className="border-b border-base-800 px-5 py-4 last:border-b-0">
                  <div className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <code className="text-sm font-mono text-ink-100">{r.key}</code>
                      <p className="mt-0.5 text-xs text-ink-500">{r.detail}</p>
                    </div>
                    <Badge tone={r.value ? "ok" : "neutral"} className="shrink-0">
                      {r.value ? "true" : "false"}
                    </Badge>
                  </div>
                  {r.reason.startsWith("rollout") && r.rolloutPercentage !== undefined && (
                    <div className="mt-3">
                      <RolloutMeter
                        percentage={r.rolloutPercentage}
                        markerBucket={r.bucket}
                        size="sm"
                        animate={false}
                      />
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function Field({
  label,
  value,
  onChange,
  mono,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  mono?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-xs text-ink-500 uppercase tracking-wide">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`mt-1.5 w-full rounded-lg border border-base-600 bg-base-800 px-3 py-2 text-sm text-ink-100 focus:border-accent focus:outline-none ${mono ? "font-mono" : ""}`}
      />
    </label>
  );
}
