import clsx from "clsx";

export function StatCard({
  label,
  value,
  sub,
  tone = "neutral",
}: {
  label: string;
  value: string | number;
  sub?: string;
  tone?: "neutral" | "ok" | "warn" | "danger";
}) {
  const dot = {
    neutral: "bg-ink-500",
    ok: "bg-ok",
    warn: "bg-warn",
    danger: "bg-danger",
  }[tone];

  return (
    <div className="rounded-2xl border border-base-700 bg-base-900/60 p-5 shadow-panel">
      <div className="flex items-center gap-2 text-ink-500 text-xs uppercase tracking-wide">
        <span className={clsx("h-1.5 w-1.5 rounded-full", dot)} />
        {label}
      </div>
      <div className="mt-3 text-3xl font-semibold tracking-tight text-ink-100 font-mono">
        {value}
      </div>
      {sub && <div className="mt-1 text-sm text-ink-500">{sub}</div>}
    </div>
  );
}
