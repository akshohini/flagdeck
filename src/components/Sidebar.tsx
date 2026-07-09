"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const navItems = [
  { href: "/dashboard", label: "Flags", icon: FlagIcon },
  { href: "/simulator", label: "Simulator", icon: BeakerIcon },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-base-700 bg-base-950/80 px-4 py-5">
      <Link href="/dashboard" className="flex items-center gap-2 px-2 mb-8">
        <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-accent to-accent-bright flex items-center justify-center shadow-glow">
          <span className="text-white text-sm font-bold">F</span>
        </div>
        <span className="font-semibold tracking-tight text-ink-100">FlagDeck</span>
      </Link>

      <div className="px-2 mb-3 text-xs uppercase tracking-wide text-ink-700">
        Mobile App
      </div>

      <nav className="flex flex-col gap-0.5">
        {navItems.map((item) => {
          const active = pathname?.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm transition-colors",
                active
                  ? "bg-accent-soft text-ink-100"
                  : "text-ink-500 hover:text-ink-100 hover:bg-base-800"
              )}
            >
              <Icon className={clsx("h-4 w-4", active ? "text-accent-bright" : "text-ink-700")} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto px-2 pt-4 text-xs text-ink-700 font-mono">
        v1.0.0 · local SQLite
      </div>
    </aside>
  );
}

function FlagIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path d="M5 3v18" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M5 4.5c3-1.6 4.8-1.6 7 0s4 1.6 7 0v9c-3 1.6-4.8 1.6-7 0s-4-1.6-7 0V4.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BeakerIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className}>
      <path
        d="M9 3h6M10 3v6.2l-5 8.3a1.6 1.6 0 0 0 1.4 2.5h11.2a1.6 1.6 0 0 0 1.4-2.5l-5-8.3V3"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M6.5 15h11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}
