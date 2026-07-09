"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/AppShell";
import { FlagRow } from "@/components/FlagRow";
import { AuditFeed } from "@/components/AuditFeed";
import { StatCard } from "@/components/ui/StatCard";
import { InlineAlert } from "@/components/ui/InlineAlert";
import { EmptyState } from "@/components/ui/EmptyState";
import { Modal } from "@/components/ui/Modal";
import { useEnvironment } from "@/components/EnvironmentProvider";
import { useRole } from "@/components/RoleProvider";
import { apiFetch, ApiError } from "@/lib/api";
import type { AuditLogDTO, FlagDTO } from "@/lib/types";

export default function DashboardPage() {
  const { environmentKey } = useEnvironment();
  const { role } = useRole();

  const [flags, setFlags] = useState<FlagDTO[]>([]);
  const [logs, setLogs] = useState<AuditLogDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({ key: "", name: "", description: "" });

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [flagsRes, logsRes] = await Promise.all([
        apiFetch<{ flags: FlagDTO[] }>("/api/flags"),
        apiFetch<{ logs: AuditLogDTO[] }>("/api/audit?limit=8"),
      ]);
      setFlags(flagsRes.flags);
      setLogs(logsRes.logs);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't load flags.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function handleToggle(flagId: string, environmentId: string) {
    setError(null);
    // optimistic update
    setFlags((prev) =>
      prev.map((f) =>
        f.id !== flagId
          ? f
          : {
              ...f,
              states: f.states.map((s) =>
                s.environmentId === environmentId ? { ...s, enabled: !s.enabled } : s
              ),
            }
      )
    );
    try {
      await apiFetch(`/api/flags/${flagId}`, {
        method: "PATCH",
        body: JSON.stringify({ action: "toggle", environmentId }),
      });
      apiFetch<{ logs: AuditLogDTO[] }>("/api/audit?limit=8").then((r) => setLogs(r.logs));
    } catch (e) {
      // revert on failure
      setFlags((prev) =>
        prev.map((f) =>
          f.id !== flagId
            ? f
            : {
                ...f,
                states: f.states.map((s) =>
                  s.environmentId === environmentId ? { ...s, enabled: !s.enabled } : s
                ),
              }
        )
      );
      setError(e instanceof ApiError ? e.message : "Couldn't toggle flag.");
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    setError(null);
    try {
      await apiFetch("/api/flags", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setCreateOpen(false);
      setForm({ key: "", name: "", description: "" });
      load();
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Couldn't create flag.");
    } finally {
      setCreating(false);
    }
  }

  const stats = useMemo(() => {
    const active = flags.filter((f) =>
      f.states.find((s) => s.environmentKey === environmentKey)?.enabled
    ).length;
    const total = flags.length;
    const avgRollout =
      total === 0
        ? 0
        : Math.round(
            flags.reduce((sum, f) => {
              const s = f.states.find((s) => s.environmentKey === environmentKey);
              return sum + (s?.enabled ? s.rolloutPercentage : 0);
            }, 0) / total
          );
    return { active, inactive: total - active, total, avgRollout };
  }, [flags, environmentKey]);

  return (
    <AppShell
      title="Flags"
      subtitle={`Viewing ${environmentKey === "production" ? "Production" : "Staging"} · acting as ${role}`}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        {error && <InlineAlert>{error}</InlineAlert>}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard label="Active flags" value={stats.active} tone="ok" />
          <StatCard label="Inactive flags" value={stats.inactive} tone="neutral" />
          <StatCard label="Total flags" value={stats.total} />
          <StatCard label="Avg. rollout" value={`${stats.avgRollout}%`} tone="warn" />
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-2xl border border-base-700 bg-base-900/50 shadow-panel">
            <div className="flex items-center justify-between border-b border-base-800 px-5 py-4">
              <h2 className="font-medium text-ink-100">All flags</h2>
              <button
                onClick={() => setCreateOpen(true)}
                disabled={role === "Viewer"}
                className="rounded-lg bg-accent px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-accent-bright disabled:opacity-40 disabled:cursor-not-allowed"
              >
                New flag
              </button>
            </div>

            {loading ? (
              <div className="px-5 py-10 text-center text-sm text-ink-500">Loading flags…</div>
            ) : flags.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  title="No flags yet"
                  description="Create your first feature flag to start rolling out changes gradually."
                  action={
                    <button
                      onClick={() => setCreateOpen(true)}
                      className="rounded-lg bg-accent px-3.5 py-2 text-sm font-medium text-white hover:bg-accent-bright"
                    >
                      New flag
                    </button>
                  }
                />
              </div>
            ) : (
              <div>
                {flags.map((flag) => (
                  <FlagRow
                    key={flag.id}
                    flag={flag}
                    environmentKey={environmentKey}
                    onToggle={handleToggle}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-base-700 bg-base-900/50 p-5 shadow-panel">
            <h2 className="font-medium text-ink-100 mb-2">Recent activity</h2>
            <AuditFeed logs={logs} />
          </div>
        </div>
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Create a new flag">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <div>
            <label className="text-xs text-ink-500 uppercase tracking-wide">Name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="New checkout flow"
              className="mt-1.5 w-full rounded-lg border border-base-600 bg-base-800 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-700 focus:border-accent focus:outline-none"
            />
          </div>
          <div>
            <label className="text-xs text-ink-500 uppercase tracking-wide">Key</label>
            <input
              required
              value={form.key}
              onChange={(e) => setForm({ ...form, key: e.target.value })}
              placeholder="new-checkout-flow"
              className="mt-1.5 w-full rounded-lg border border-base-600 bg-base-800 px-3 py-2 text-sm text-ink-100 font-mono placeholder:text-ink-700 focus:border-accent focus:outline-none"
            />
            <p className="mt-1 text-xs text-ink-700">Lowercase, kebab-case. Used by your SDK calls.</p>
          </div>
          <div>
            <label className="text-xs text-ink-500 uppercase tracking-wide">Description</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="What does this flag control?"
              rows={2}
              className="mt-1.5 w-full rounded-lg border border-base-600 bg-base-800 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-700 focus:border-accent focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="mt-1 w-full rounded-lg bg-accent py-2 text-sm font-medium text-white hover:bg-accent-bright disabled:opacity-50"
          >
            {creating ? "Creating…" : "Create flag"}
          </button>
        </form>
      </Modal>
    </AppShell>
  );
}
