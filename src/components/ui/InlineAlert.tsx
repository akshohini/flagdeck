import clsx from "clsx";

export function InlineAlert({
  tone = "danger",
  children,
}: {
  tone?: "danger" | "warn" | "ok";
  children: React.ReactNode;
}) {
  const classes = {
    danger: "bg-danger-soft text-danger ring-danger/30",
    warn: "bg-warn-soft text-warn ring-warn/30",
    ok: "bg-ok-soft text-ok ring-ok/30",
  }[tone];

  return (
    <div
      className={clsx(
        "flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-sm ring-1 ring-inset animate-fade-in",
        classes
      )}
      role="alert"
    >
      <svg viewBox="0 0 24 24" className="mt-0.5 h-4 w-4 shrink-0" fill="none">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
        <path d="M12 8v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        <circle cx="12" cy="16" r="0.9" fill="currentColor" />
      </svg>
      <span>{children}</span>
    </div>
  );
}
