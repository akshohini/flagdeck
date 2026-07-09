"use client";

import clsx from "clsx";
import { useEnvironment } from "./EnvironmentProvider";
import { useRole } from "./RoleProvider";
import { ROLES, type Role } from "@/lib/types";

const ENVIRONMENTS = [
  { key: "staging", label: "Staging" },
  { key: "production", label: "Production" },
];

export function TopBar({ title, subtitle }: { title: string; subtitle?: string }) {
  const { environmentKey, setEnvironmentKey } = useEnvironment();
  const { role, actor, setRole } = useRole();

  return (
    <header className="flex flex-col gap-4 border-b border-base-700 bg-base-950/60 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-lg font-semibold text-ink-100 tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-ink-500 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex rounded-full border border-base-600 bg-base-900 p-1">
          {ENVIRONMENTS.map((env) => {
            const active = environmentKey === env.key;
            return (
              <button
                key={env.key}
                onClick={() => setEnvironmentKey(env.key)}
                className={clsx(
                  "rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? env.key === "production"
                      ? "bg-danger-soft text-danger"
                      : "bg-warn-soft text-warn"
                    : "text-ink-500 hover:text-ink-100"
                )}
              >
                {env.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 rounded-full border border-base-600 bg-base-900 px-3 py-1.5">
          <span className="h-2 w-2 rounded-full bg-ok" />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className="bg-transparent text-sm text-ink-100 focus:outline-none cursor-pointer"
            aria-label="Acting role"
          >
            {ROLES.map((r) => (
              <option key={r} value={r} className="bg-base-900 text-ink-100">
                {r}
              </option>
            ))}
          </select>
        </div>

        <div
          className="hidden lg:flex h-8 w-8 items-center justify-center rounded-full bg-base-800 text-xs font-medium text-ink-300 ring-1 ring-base-600"
          title={actor}
        >
          {actor.charAt(0)}
        </div>
      </div>
    </header>
  );
}
