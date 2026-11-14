# Bookfront (working title)

Done-for-you websites with online booking, and AI phone receptionists, for small service
businesses in Canada. Live at https://bookfront.ca.

> Current state: `docs/STATUS.md`.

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
| Claude Code (any agent) | `CLAUDE.md`, `docs/STATUS.md`, then the doc your ticket points to |
| Harry | `../YOUR_STEPS.md` (one folder up): what is waiting on you |
| A human joining later | `docs/01-product-brief.md` -> `docs/03-architecture.md` -> `docs/runbook.md` |

## Map

```
CLAUDE.md                  Project constitution (read on every run; keep short)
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
