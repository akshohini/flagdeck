"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { Toggle } from "@/components/ui/Toggle";
import { RolloutSlider } from "@/components/ui/RolloutSlider";
import { Badge } from "@/components/ui/Badge";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { useRole } from "@/components/RoleProvider";
import { apiFetch, ApiError } from "@/lib/api";
import type { FlagDTO, StateDTO } from "@/lib/types";
import { canEdit } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

interface DetailAuditLog {
  id: string;
  environmentName: string | null;
  action: string;
  actor: string;
  message: string;
  createdAt: string;
}

const OPERATORS = [
  { value: "equals", label: "equals" },
  { value: "contains", label: "contains" },
  { value: "ends_with", label: "ends with" },
  { value: "in", label: "in list (comma-separated)" },
];
const ATTRIBUTES = ["email", "userId", "region", "plan"];

export default function FlagDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { role } = useRole();

  const [flag, setFlag] = useState<FlagDTO | null>(null);
  const [logs, setLogs] = useState<DetailAuditLog[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [ruleDraft, setRuleDraft] = useState<Record<string, { attribute: string; operator: string; value: string }>>({});

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ flag: FlagDTO; auditLogs: DetailAuditLog[] }>(
        `/api/flags/${params.id}`
      );
      setFlag(res.flag);
      setLogs(res.auditLogs);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't load this flag.");
    } finally {
      setLoading(false);
    }
  }, [params.id]);

  useEffect(() => {
    load();
  }, [load]);

  async function mutate(body: Record<string, unknown>) {
    if (!flag) return;
    setError(null);
    try {
      await apiFetch(`/api/flags/${flag.id}`, { method: "PATCH", body: JSON.stringify(body) });
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "That change couldn't be saved.");
    }
  }

  async function handleArchive() {
    if (!flag) return;
    if (!confirm(`Archive "${flag.name}"? It will stop being served and disappear from the dashboard.`)) return;
    try {
      await apiFetch(`/api/flags/${flag.id}`, { method: "DELETE" });
      router.push("/dashboard");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't archive this flag.");
    }
  }

  if (loading) {
    return (
      <AppShell title="Loading…">
        <div className="mx-auto max-w-4xl py-16 text-center text-sm text-ink-500">Loading flag…</div>
      </AppShell>
    );
  }

  if (!flag) {
    return (
      <AppShell title="Flag not found">
        <div className="mx-auto max-w-4xl py-16 text-center text-sm text-ink-500">
          {error || "This flag doesn't exist or was archived."}
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell title={flag.name} subtitle={flag.key}>
      <div className="mx-auto flex max-w-4xl flex-col gap-6">
        {error && <InlineAlert>{error}</InlineAlert>}

        <div className="flex items-start justify-between rounded-2xl border border-base-700 bg-base-900/50 p-5 shadow-panel">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-semibold text-ink-100">{flag.name}</h1>
              <Badge>{flag.key}</Badge>
            </div>
            {flag.description && <p className="mt-1.5 text-sm text-ink-500 max-w-xl">{flag.description}</p>}
          </div>
          <button
            onClick={handleArchive}
            disabled={role !== "Admin"}
            className="rounded-lg border border-base-600 px-3 py-1.5 text-xs text-ink-500 hover:text-danger hover:border-danger/40 disabled:opacity-30 disabled:cursor-not-allowed"
            title={role !== "Admin" ? "Only Admins can archive flags" : undefined}
          >
            Archive flag
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {flag.states.map((state) => (
            <EnvironmentCard
              key={state.id}
              flagId={flag.id}
              state={state}
              role={role}
              onToggle={() => mutate({ action: "toggle", environmentId: state.environmentId })}
              onRollout={(pct) => mutate({ action: "rollout", environmentId: state.environmentId, rolloutPercentage: pct })}
              onAddRule={() => {
                const draft = ruleDraft[state.id];
                if (!draft?.attribute || !draft.operator || !draft.value) return;
                mutate({ action: "add_rule", environmentId: state.environmentId, rule: draft });
                setRuleDraft((prev) => ({ ...prev, [state.id]: { attribute: "email", operator: "equals", value: "" } }));
              }}
              onRemoveRule={(ruleId) => mutate({ action: "remove_rule", ruleId })}
              draft={ruleDraft[state.id] || { attribute: "email", operator: "equals", value: "" }}
              setDraft={(d) => setRuleDraft((prev) => ({ ...prev, [state.id]: d }))}
            />
          ))}
        </div>

        <div className="rounded-2xl border border-base-700 bg-base-900/50 p-5 shadow-panel">
          <h2 className="font-medium text-ink-100 mb-3">Audit log</h2>
          {logs.length === 0 ? (
            <p className="text-sm text-ink-500 py-4 text-center">No history yet for this flag.</p>
          ) : (
            <ul className="flex flex-col">
              {logs.map((log) => (
                <li key={log.id} className="flex items-center justify-between gap-3 border-b border-base-800 py-2.5 last:border-b-0">
                  <div>
                    <p className="text-sm text-ink-100">{log.message}</p>
                    <p className="text-xs text-ink-500 mt-0.5">
                      {log.actor}
                      {log.environmentName ? ` · ${log.environmentName}` : ""}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-ink-700 font-mono">
                    {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AppShell>
  );
}

function EnvironmentCard({
  flagId,
  state,
  role,
  onToggle,
  onRollout,
  onAddRule,
  onRemoveRule,
  draft,
  setDraft,
}: {
  flagId: string;
  state: StateDTO;
  role: ReturnType<typeof useRole>["role"];
  onToggle: () => void;
  onRollout: (pct: number) => void;
  onAddRule: () => void;
  onRemoveRule: (ruleId: string) => void;
  draft: { attribute: string; operator: string; value: string };
  setDraft: (d: { attribute: string; operator: string; value: string }) => void;
}) {
  const editable = canEdit(role, state.isProduction);

  return (
    <div className="rounded-2xl border border-base-700 bg-base-900/50 p-5 shadow-panel">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span
            className={`h-2 w-2 rounded-full ${state.isProduction ? "bg-danger" : "bg-warn"}`}
          />
          <h3 className="font-medium text-ink-100">{state.environmentName}</h3>
        </div>
        <Toggle checked={state.enabled} onChange={onToggle} disabled={!editable} label={`Toggle in ${state.environmentName}`} />
      </div>

      {!editable && (
        <p className="mb-3 text-xs text-warn bg-warn-soft rounded-lg px-3 py-2">
          {role === "Viewer"
            ? "You're viewing as a Viewer — read-only."
            : `Editors can't modify ${state.environmentName}. Switch to Admin to make changes.`}
        </p>
      )}

      <div className={!state.enabled ? "opacity-40 pointer-events-none" : ""}>
        <RolloutSlider value={state.rolloutPercentage} onCommit={onRollout} disabled={!editable} />
      </div>

      <div className="mt-5">
        <h4 className="text-xs uppercase tracking-wide text-ink-500 mb-2">Targeting rules</h4>
        {state.rules.length === 0 ? (
          <p className="text-sm text-ink-700 mb-3">No rules — falls back to the rollout percentage.</p>
        ) : (
          <ul className="mb-3 flex flex-col gap-1.5">
            {state.rules.map((rule) => (
              <li
                key={rule.id}
                className="flex items-center justify-between rounded-lg bg-base-800 px-3 py-2 text-sm"
              >
                <span className="font-mono text-ink-300 text-xs">
                  {rule.attribute} <span className="text-accent-bright">{rule.operator}</span> &quot;{rule.value}&quot;
                </span>
                <button
                  onClick={() => onRemoveRule(rule.id)}
                  disabled={!editable}
                  className="text-ink-500 hover:text-danger disabled:opacity-30 disabled:cursor-not-allowed"
                  aria-label="Remove rule"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}

        {editable && (
          <div className="flex flex-col gap-2 rounded-lg border border-dashed border-base-600 p-3">
            <div className="flex gap-2">
              <select
                value={draft.attribute}
                onChange={(e) => setDraft({ ...draft, attribute: e.target.value })}
                className="rounded-md border border-base-600 bg-base-800 px-2 py-1.5 text-xs text-ink-100"
              >
                {ATTRIBUTES.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>
              <select
                value={draft.operator}
                onChange={(e) => setDraft({ ...draft, operator: e.target.value })}
                className="rounded-md border border-base-600 bg-base-800 px-2 py-1.5 text-xs text-ink-100"
              >
                {OPERATORS.map((op) => (
                  <option key={op.value} value={op.value}>
                    {op.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <input
                value={draft.value}
                onChange={(e) => setDraft({ ...draft, value: e.target.value })}
                placeholder="e.g. Europe or @test.com"
                className="flex-1 rounded-md border border-base-600 bg-base-800 px-2 py-1.5 text-xs text-ink-100 placeholder:text-ink-700"
              />
              <button
                onClick={onAddRule}
                className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white hover:bg-accent-bright"
              >
                Add
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
