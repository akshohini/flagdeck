import type { AuditLogDTO } from "@/lib/types";
import { formatDistanceToNow } from "date-fns";

const actionTone: Record<string, string> = {
  "flag.created": "bg-accent",
  "flag.toggled": "bg-ok",
  "flag.rollout_changed": "bg-warn",
  "rule.added": "bg-accent-bright",
  "rule.removed": "bg-danger",
  "flag.archived": "bg-danger",
};

export function AuditFeed({ logs }: { logs: AuditLogDTO[] }) {
  if (logs.length === 0) {
    return (
      <p className="text-sm text-ink-500 px-1 py-6 text-center">
        No activity yet — changes you make will show up here.
      </p>
    );
  }

  return (
    <ul className="flex flex-col">
      {logs.map((log) => (
        <li key={log.id} className="flex gap-3 border-b border-base-800 px-1 py-3 last:border-b-0">
          <span
            className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${actionTone[log.action] || "bg-ink-500"}`}
          />
          <div className="min-w-0 flex-1">
            <p className="text-sm text-ink-100 leading-snug">{log.message}</p>
            <p className="mt-0.5 text-xs text-ink-500">
              {log.actor}
              {log.environmentName ? ` · ${log.environmentName}` : ""} ·{" "}
              {formatDistanceToNow(new Date(log.createdAt), { addSuffix: true })}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
