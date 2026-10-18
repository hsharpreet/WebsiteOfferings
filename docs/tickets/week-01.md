# Week 1 (Sep 21-27) - Foundations
Goal: repo, tooling, schema + RLS, CI, deploy pipeline. Exit test: RLS suite passes; hello-world deploys from Git to the VPS.
These are starter tickets; lead-architect may refine them before work begins.

### T-1.1 Scaffold the app
Owner: backend-engineer
Reads: CLAUDE.md, docs/03 (repo layout)
Files: package.json, tsconfig.json, next.config.*, tailwind config, app/ skeleton, .gitignore, .nvmrc
Do: create Next.js App Router + TS strict + Tailwind with pnpm; add ESLint + Prettier; add scripts `lint`, `typecheck`, `test`, `e2e`; add Vitest + Playwright (phone viewport 380x800 as default project); route groups (marketing), (dashboard), (tenant) with placeholder pages.
Acceptance: `pnpm lint && pnpm typecheck && pnpm test` green on a fresh clone; one sample unit test and one sample e2e test pass.
Out of scope: any real UI.
Status: partly done (Oct 18) - scaffold, lint, typecheck, Vitest done. Still to do: Prettier config, Playwright setup and one phone-viewport e2e test.

### T-1.2 Local Supabase + first migration
Owner: backend-engineer
Reads: docs/04, supabase/migrations/0001_init.sql (DRAFT)
Files: supabase/config.toml, supabase/migrations/0001_init.sql, lib/supabase/{server,client}.ts, types/db.ts
Do: init Supabase CLI for local dev; review and fix the draft migration; apply locally; generate TS types; create server and browser clients.
Acceptance: `supabase db reset` applies cleanly; exclusion constraint exists; every tenant table has RLS enabled.
Out of scope: seed UI, auth screens.
Status: todo

### T-1.3 RLS test suite
Owner: backend-engineer
Reads: docs/04 (RLS approach), ADR 0002
Files: tests/rls/*.test.ts, tests/helpers/tenants.ts
Do: helper that creates two tenants with one owner each; for every tenant table assert owner A reads/writes own rows and gets zero rows / denied for tenant B; assert anon role cannot select any tenant table.
Acceptance: suite runs against local Supabase via `pnpm test:rls`; a deliberately removed policy makes it fail.
Out of scope: performance.
Status: todo

### T-1.4 Double-booking constraint test
Owner: booking-engineer
Reads: docs/04, ADR 0004
Files: tests/booking/no-overlap.test.ts
Do: insert overlapping confirmed appointments for the same staff -> expect violation; adjacent (end == start) -> allowed; overlapping but cancelled -> allowed; two concurrent inserts -> exactly one succeeds.
Acceptance: all four cases pass.
Out of scope: slot calculation.
Status: todo

### T-1.5 CI
Owner: backend-engineer
Files: .github/workflows/ci.yml
Do: on PR and main: install, lint, typecheck, unit tests; start local Supabase and run RLS + booking tests.
Acceptance: CI green on main; a failing test blocks merge.
Status: todo

### T-1.6 Docker image + VPS deploy
Owner: backend-engineer
Reads: ADR 0005; ASK HARRY for VPS OS, RAM, what else runs there, and SSH/Coolify access before starting.
Files: Dockerfile, .dockerignore, docs/runbook.md (deploy + rollback sections)
Do: multi-stage Dockerfile (Next.js standalone output); health endpoint `/api/health`; Coolify app deploying from main; Cloudflare proxied DNS for app.ROOT_DOMAIN and wildcard *.ROOT_DOMAIN.
Acceptance: push to main -> new version live in < 5 min; `/api/health` returns 200 through Cloudflare; rollback steps written and tried once. Must not disturb Harry's existing site on the VPS.
Out of scope: custom hostnames (week 9).
Status: todo

### T-1.7 Sentry + uptime
Owner: backend-engineer
Files: sentry config, docs/runbook.md (monitoring section)
Do: wire Sentry for server + client; add an external uptime check on `/api/health`.
Acceptance: a thrown test error appears in Sentry; uptime alert reaches Harry's email.
Status: todo
