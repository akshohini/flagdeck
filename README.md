# FlagDeck

A feature flag & gradual rollout console for developers. Toggle flags per
environment, target specific users, roll changes out gradually by percentage,
and see every change in an audit log — all backed by a local SQLite database.
No external services, no API keys.

## Stack

- **Next.js 14** (App Router) + TypeScript
- **Tailwind CSS** — dark-mode-first, Vercel/Linear-inspired UI
- **Prisma + SQLite** — local file database, zero config
- **Vitest** — unit tests for the flag evaluation engine

## Getting started

```bash
npm install
npm run db:push     # creates prisma/dev.db and applies the schema
npm run db:seed     # seeds a demo project with 5 flags, rules, and history
npm run dev
```

Open http://localhost:3000. The landing page links to `/dashboard` and
`/simulator`.

> **First run without seeding:** if you skip `db:seed`, the app still works —
> it lazily creates an empty "Mobile App" project with Staging and Production
> environments the first time any page loads. Seeding just gives you a
> populated demo to explore immediately.

## What to try

- **Dashboard** (`/dashboard`) — toggle a flag and watch the audit log update
  instantly. Switch the environment pill (Staging/Production) in the top bar
  to see per-environment state.
- **Flag detail** (`/flags/[id]`) — drag the rollout slider, add a targeting
  rule (e.g. `region equals Europe`), and watch the per-flag history grow.
- **Simulator** (`/simulator`) — plug in a mock user (or pick a preset) and
  see, live, which flags resolve `true`/`false` and exactly why (rule match,
  in-rollout, out-of-rollout, or disabled).
- **Role picker** (top bar) — switch between **Admin**, **Editor**, and
  **Viewer**. Viewers are read-only everywhere; Editors can't touch
  Production; only Admins can archive a flag or edit Production. This is
  enforced in the API routes, not just the UI, so trying to toggle a
  Production flag as an Editor is rejected server-side.

## How flag evaluation works

The core logic lives in `src/lib/evaluate.ts` — pure, dependency-free
functions with no I/O, so they're fully unit tested (`npm run test`):

1. If the flag is disabled in the environment → always `false`.
2. If any targeting rule matches the user → `true` (rules force it on).
3. Otherwise, a deterministic hash of `flagKey + user identifier` places the
   user in a 0–99 bucket; if that bucket is below the rollout percentage →
   `true`. Same user, same flag, same result every time — no randomness, no
   server-side session state.

The `/api/evaluate` route (the mock SDK endpoint) and the `/simulator` page
both call this exact same function, so what you see in the simulator is
precisely what a real client SDK would resolve.

## Project structure

```
prisma/schema.prisma        Project / Environment / FeatureFlag /
                             FlagEnvironmentState / TargetingRule / AuditLog
prisma/seed.ts               Demo data
src/lib/evaluate.ts          Flag evaluation engine (pure, unit tested)
src/lib/evaluate.test.ts     Unit tests
src/lib/db.ts                Prisma client singleton
src/lib/project.ts           Default-project bootstrap
src/lib/auth.ts              Mocked role-based access (cookie-backed)
src/lib/types.ts             Shared types + canEdit() permission rule
src/app/page.tsx             Landing page
src/app/dashboard/page.tsx   Main console: stats, flag list, audit feed
src/app/flags/[id]/page.tsx  Flag detail: rollout slider, rules, history
src/app/simulator/page.tsx   Live SDK sandbox
src/app/api/flags/*          Flag CRUD + toggle/rollout/rule mutations
src/app/api/evaluate/route.ts  Mock SDK evaluate endpoint
src/app/api/audit/route.ts   Recent activity feed
```

## Verification run in development

- `npm run lint` — no errors
- `npx tsc --noEmit` — no errors
- `npm run test` — 11/11 passing (bucket determinism, rule matching for
  `equals`/`contains`/`ends_with`/`in`, disabled-flag precedence, rollout
  edge cases at 0% and 100%)

## Notes

- `npm install` runs `prisma generate` automatically via `postinstall`. This
  needs to download a small query-engine binary from Prisma's CDN the first
  time — make sure you have a normal internet connection when you install.
- The SQLite file (`prisma/dev.db`) is created next to the schema and is
  gitignored. Delete it and re-run `npm run db:push && npm run db:seed` any
  time you want a clean slate.
