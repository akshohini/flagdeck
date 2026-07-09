"use client";

import Link from "next/link";
import { Toggle } from "./ui/Toggle";
import { RolloutMeter } from "./ui/RolloutMeter";
import { Badge } from "./ui/Badge";
import type { FlagDTO } from "@/lib/types";
import { canEdit } from "@/lib/types";
import { useRole } from "./RoleProvider";

export function FlagRow({
  flag,
  environmentKey,
  onToggle,
}: {
  flag: FlagDTO;
  environmentKey: string;
  onToggle: (flagId: string, environmentId: string) => void;
}) {
  const { role } = useRole();
  const state = flag.states.find((s) => s.environmentKey === environmentKey);
  if (!state) return null;

  const editable = canEdit(role, state.isProduction);

  return (
    <div className="group flex flex-col gap-4 border-b border-base-800 px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:justify-between hover:bg-base-900/40 transition-colors">
      <div className="flex min-w-0 items-start gap-3 sm:items-center">
        <Toggle
          checked={state.enabled}
          onChange={() => onToggle(flag.id, state.environmentId)}
          disabled={!editable}
          label={`Toggle ${flag.name}`}
        />
        <div className="min-w-0">
          <Link
            href={`/flags/${flag.id}`}
            className="font-medium text-ink-100 hover:text-accent-bright transition-colors"
          >
            {flag.name}
          </Link>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-0.5">
            <code className="text-xs text-ink-500 font-mono">{flag.key}</code>
            {state.rules.length > 0 && (
              <Badge tone="accent">
                {state.rules.length} rule{state.rules.length > 1 ? "s" : ""}
              </Badge>
            )}
            {!editable && <Badge tone="neutral">Read only</Badge>}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-4 pl-14 sm:pl-0">
        <RolloutMeter percentage={state.enabled ? state.rolloutPercentage : 0} size="sm" animate={false} />
        <span className="w-10 text-right font-mono text-sm text-ink-300">
          {state.enabled ? `${state.rolloutPercentage}%` : "—"}
        </span>
        <Link
          href={`/flags/${flag.id}`}
          className="rounded-lg border border-base-600 px-3 py-1.5 text-xs text-ink-300 opacity-0 transition-opacity hover:bg-base-800 group-hover:opacity-100"
        >
          Configure
        </Link>
      </div>
    </div>
  );
}
