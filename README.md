# Bookfront (working title)

One-page website + built-in appointment booking for Alberta barbers and salons.
Self-serve: an owner answers a 7-step wizard and gets a live, modern site that takes bookings.

> Status: glass-theme tenant site + demo booking flow built (Oct 18, 2026). See `STATUS.md`.

## Run it

```bash
pnpm install
pnpm dev            # http://localhost:3000/s/northline  (demo shop)
pnpm test           # unit tests
pnpm lint && pnpm typecheck
pnpm build && pnpm preview:html   # one-file phone preview in preview/dist/
```

## Start here

| If you are... | Read |
|---|---|
| Claude Code (any agent) | `CLAUDE.md`, `STATUS.md`, then the doc your ticket points to |
| Harry, starting the build | `KICKOFF_PROMPT.md` |
| A human joining later | `docs/01-product-brief.md` -> `docs/03-architecture.md` -> `docs/runbook.md` |

## Map

```
CLAUDE.md                  Project constitution (read on every run; keep short)
KICKOFF_PROMPT.md          Copy-paste prompts for Claude Code sessions
.claude/agents/            The 7 subagents
docs/01..10-*.md           Plan: brief, scope, architecture, data, wizard, pricing, build plan, risks, GTM, design
docs/decisions/            One short file per architectural decision (ADR)
docs/tickets/              Weekly ticket files written by lead-architect
docs/runbook.md            Ops: deploy, rollback, restore (filled as we build)
docs/support.md            Support playbook (filled from pilot feedback)
supabase/migrations/       SQL migrations (0001 is a DRAFT for review)
.env.example               Every secret the app needs, no values
```

## Stack (decided)

Next.js + TypeScript + Tailwind | Supabase (Postgres, RLS, Auth, Storage) | Stripe Billing |
Resend email | Twilio SMS | Claude API (site copy) | Docker + Coolify on a Hostinger VPS behind Cloudflare
(Cloudflare for SaaS custom hostnames). Phase 2: Retell voice agent.

## Open questions (owner: Harry)

- [ ] Final product name + domain (.com, .ca, Instagram handle)
- [ ] Confirm pricing: $79 list / $49 founding (first 50 shops) vs original $100 -> $49 idea
- [ ] .ca registrar pricing
- [ ] VPS specs + OS (needed for the week-1 deploy ticket)
- [ ] New Notion page ID for this project's build log
