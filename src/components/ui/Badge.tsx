import clsx from "clsx";

type Tone = "accent" | "ok" | "warn" | "danger" | "neutral";

const toneClasses: Record<Tone, string> = {
  accent: "bg-accent-soft text-accent-bright ring-1 ring-inset ring-accent/30",
  ok: "bg-ok-soft text-ok ring-1 ring-inset ring-ok/30",
  warn: "bg-warn-soft text-warn ring-1 ring-inset ring-warn/30",
  danger: "bg-danger-soft text-danger ring-1 ring-inset ring-danger/30",
  neutral: "bg-base-800 text-ink-500 ring-1 ring-inset ring-base-600",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: Tone;
  className?: string;
}) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
        toneClasses[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
