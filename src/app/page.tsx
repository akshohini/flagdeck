"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RolloutMeter } from "@/components/ui/RolloutMeter";

const FEATURES = [
  {
    title: "Gradual rollouts",
    body: "Ship to 5% of users, watch the metrics, then dial it up to 100% — one slider, deterministic bucketing, no surprises.",
  },
  {
    title: "Targeting rules",
    body: "Force a flag on for a region, an email domain, or a plan tier, independent of the rollout percentage.",
  },
  {
    title: "Per-environment state",
    body: "Staging and Production hold separate on/off state, rollout %, and rules for every flag.",
  },
  {
    title: "Immutable audit log",
    body: "Every toggle, rollout change, and rule edit is recorded with who did it and when.",
  },
  {
    title: "Role-aware access",
    body: "Admins, Editors, and Viewers get different write access — enforced on the server, not just the UI.",
  },
  {
    title: "Live simulator",
    body: "Plug in a mock user and see exactly which flags resolve true or false, and why.",
  },
];

export default function LandingPage() {
  const [pct, setPct] = useState(8);

  useEffect(() => {
    const targets = [8, 35, 65, 100, 20];
    let i = 0;
    const interval = setInterval(() => {
      i = (i + 1) % targets.length;
      setPct(targets[i]);
    }, 2200);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-base-950 text-ink-100">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-accent to-accent-bright flex items-center justify-center shadow-glow">
            <span className="text-white text-sm font-bold">F</span>
          </div>
          <span className="font-semibold tracking-tight">FlagDeck</span>
        </div>
        <nav className="flex items-center gap-6 text-sm text-ink-500">
          <Link href="/simulator" className="hover:text-ink-100 transition-colors">
            Simulator
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg bg-base-800 px-3.5 py-2 text-ink-100 ring-1 ring-base-600 hover:ring-accent/50 transition-colors"
          >
            Open dashboard
          </Link>
        </nav>
      </header>

      <section className="mx-auto max-w-6xl px-6 pt-16 pb-20 sm:pt-24">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-2">
          <div className="animate-fade-in">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-medium text-accent-bright ring-1 ring-inset ring-accent/30">
              Local-first · SQLite · no API keys
            </span>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
              Ship features to
              <br />
              <span className="bg-gradient-to-r from-accent-bright to-ok bg-clip-text text-transparent">
                the right percent
              </span>{" "}
              of users.
            </h1>
            <p className="mt-5 max-w-md text-ink-500 leading-relaxed">
              FlagDeck is a feature flag and gradual rollout console for developers.
              Toggle flags per environment, target specific users, and roll changes
              out gradually — all backed by a local SQLite database you fully control.
            </p>
            <div className="mt-8 flex items-center gap-3">
              <Link
                href="/dashboard"
                className="rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent-bright transition-colors"
              >
                Open dashboard
              </Link>
              <Link
                href="/simulator"
                className="rounded-lg border border-base-600 px-5 py-2.5 text-sm font-medium text-ink-300 hover:border-ink-500 hover:text-ink-100 transition-colors"
              >
                Try the simulator
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-base-700 bg-base-900/60 p-6 shadow-panel">
            <div className="flex items-center justify-between mb-5">
              <div>
                <p className="text-xs uppercase tracking-wide text-ink-500">Production</p>
                <p className="font-medium text-ink-100">new-checkout-flow</p>
              </div>
              <span className="rounded-full bg-ok-soft px-2.5 py-1 text-xs font-medium text-ok">
                enabled
              </span>
            </div>
            <RolloutMeter percentage={pct} size="lg" />
            <div className="mt-3 flex items-center justify-between text-sm">
              <span className="text-ink-500">Rollout</span>
              <span className="font-mono text-ink-100">{pct}%</span>
            </div>
            <div className="mt-5 border-t border-base-800 pt-4 space-y-2.5">
              {[
                "1 targeting rule · region equals Europe",
                "Audit log · 12 changes this week",
                "Deterministic bucketing · same user, same result",
              ].map((line) => (
                <p key={line} className="flex items-center gap-2 text-xs text-ink-500">
                  <span className="h-1 w-1 rounded-full bg-ink-700" />
                  {line}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-base-800">
        <div className="mx-auto max-w-6xl px-6 py-16">
          <h2 className="text-sm uppercase tracking-wide text-ink-500 mb-8">
            What&apos;s inside
          </h2>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <div
                key={f.title}
                className="rounded-2xl border border-base-800 bg-base-900/30 p-5 hover:border-base-600 transition-colors"
              >
                <h3 className="font-medium text-ink-100 mb-1.5">{f.title}</h3>
                <p className="text-sm text-ink-500 leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-base-800">
        <div className="mx-auto max-w-6xl px-6 py-8 text-xs text-ink-700 font-mono">
          FlagDeck · runs entirely on your machine · no external services required
        </div>
      </footer>
    </div>
  );
}
