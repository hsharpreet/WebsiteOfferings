# Bookfront

Done-for-you websites with online booking, and a Custom AI Receptionist, for small service
businesses in Alberta. Live at https://bookfront.ca. Prices: `lib/pricing.ts` (website $500 then $50/mo; full table on `/pricing` only).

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
| Any agent | `CLAUDE.md`, `docs/STATUS.md`, then the doc the ticket points to |
| Harry | `../YOUR_STEPS.md` (one folder up): what is waiting on you |
| A human joining later | `docs/STATUS.md` -> `docs/01-product-brief.md` -> `docs/03-architecture.md` |

## Map

```
CLAUDE.md                  Project constitution (read on every run; keep short)
.claude/agents/            The 7 subagents
docs/01..10-*.md           Early plan. Prices in those files can be stale. Use `lib/pricing.ts`.
docs/decisions/            One short file per architectural decision (ADR). Do not rewrite them.
docs/STATUS.md             What is live, what is not, and the next step
docs/BOARD.md              Kanban
supabase/migrations/       SQL migrations (HQ applies them; do not run them from a docs pass)
.env.example               Every secret the app needs, no values
```

## Stack

Next.js + TypeScript + Tailwind | Supabase (Postgres, RLS) | Stripe Billing |
Resend email | Twilio SMS | VoIP.ms for the demo's 30-minute texts | Retell (sales line and the Custom AI Receptionist) | Docker on a Hostinger VPS behind Cloudflare.

## Still open

See `docs/DECISIONS.md` (D-001, D-010) and the Next step line in `docs/STATUS.md`. The product name is Bookfront. The site is bookfront.ca. The $79 / $49 founding price is not the price.
