# CLAUDE.md — Bookfront project constitution

Read this fully on every run. It is deliberately short; details live in `docs/`.

## What we are building
A **done-for-you website factory + digital services marketplace** for small service businesses
(barbershops, salons, dental, nail, auto, and more). A business owner fills a short intake form
and pays a one-time setup fee; Harry builds and publishes their site from an admin panel.
One Next.js app serves every tenant; a site is JSON in Postgres rendered by shared templates.
**Adding a customer never needs a deploy.**

**Business model (ADR 0021 + 0022; customer-facing update 2026-11-24):** setup + first month, then monthly. Custom Website
$500 then $50/mo; Custom Website + Booking $1,000 then $130/mo (+$50 and $20/mo per extra team member);
Custom AI Receptionist $2,000 then $450/mo (phone bookings and 500 texts included). Packs: 100 texts $5, 100 minutes $29, never discounted. Code CHRISTMAS:
60% off setup and monthly only, when paying 12 months up front; from year 2, renewing the year up front is 30% off. Full refund within 7 days (less use over
100 AI minutes or 100 texts), then cancel anytime with a prorated refund and the setup kept. Prices on `/pricing` only; Home says "Websites from $20/mo". Customers have no login: Stripe emails receipts, and they email us.
See `lib/pricing.ts`, `docs/06-pricing.md`, `docs/22-call-cheat-sheet.md`, ADR 0015 to 0022.

Launch target: first paying shop by **Nov 27, 2026**. Market: Alberta, Canada. Currency: CAD.

## Non-negotiable rules
1. **Scope guard.** Only build what `docs/02-mvp-scope.md` lists under "MVP". Anything else:
   add a line to `docs/tickets/parking-lot.md` and move on. Rule: *if it does not help a business
   go live or take a booking, or help Harry onboard them, it waits.*
2. **Tenant isolation lives in Postgres.** Every tenant-owned table has `tenant_id` + RLS.
   Never rely on app code alone. Service-role key is used only in server routes listed in
   `docs/04-data-model.md`.
3. **Double-booking is impossible by constraint** (GiST exclusion on `appointments`), not by checks.
4. **Time:** store UTC, compute slots in the tenant's IANA zone (default `America/Edmonton`). DST cases must be tested.
5. **Mobile first.** Every screen is designed and tested at 380 px before desktop.
6. **Public pages cached at Cloudflare, availability never cached.**
7. **No secrets in Git.** New env var => add to `.env.example` with a comment.
8. **Minimal personal data:** client name, phone, email, appointments. No health notes, no card data.
9. **Canadian spelling** in all user-facing copy.

## Stack
Next.js (App Router) + TypeScript strict + Tailwind · Supabase (Postgres/RLS/Auth magic-link/Storage)
· Stripe Billing · Resend · Twilio SMS · Claude API (copy generation, small model)
· Vitest (unit) + Playwright (e2e, phone viewport) · Docker -> Coolify on Hostinger VPS · Cloudflare (DNS, CDN, for SaaS hostnames)
· pnpm

## How work flows
The **main Claude Code session is the orchestrator** (subagents cannot call other subagents).
1. `lead-architect` turns the next item in `docs/14-next-steps.md` into tickets in `docs/tickets/week-NN.md`.
2. Orchestrator hands ONE ticket to the right builder: `frontend-dev`, `backend-dev` or `booking-engineer`.
3. `test-runner` runs after every ticket. Red tests => back to the builder.
4. `security-reviewer` runs at the end of each phase and on any change touching auth, RLS, public endpoints or billing.
5. The lead updates the board/status and hooks log activity (`docs/ACTIVITY.md`). Then `/clear` and take the next ticket.

## Definition of done (every ticket)
- Acceptance criteria in the ticket pass, proven by tests where testable
- `pnpm lint && pnpm typecheck && pnpm test` green
- Works at 380 px width
- No new env var without `.env.example` entry; no new table without RLS + RLS test
- Decision made? Add `docs/decisions/NNNN-title.md` (10 lines max)
- Ticket marked done with a one-line note

## Stop conditions (credit protection)
- Max **3 attempts** at the same failing step. Then write the blocker to the ticket file under "BLOCKED", summarise what was tried, and stop.
- Never refactor outside the ticket's listed files without asking.
- Never install a dependency that duplicates an existing one; say why any new dependency is needed.
- Ask Harry before: deleting data, changing schema already deployed, spending money (new paid service), touching DNS.

## Where things are
Current state and gotchas: `docs/STATUS.md` (read it at the start of every session) · Next.js 16 docs: `node_modules/next/dist/docs/`
Brief `docs/01` · Scope `docs/02` · Architecture `docs/03` · Data model `docs/04`
· Pricing `docs/06` · Build plan `docs/07` · Risks/compliance `docs/08` · GTM `docs/09` · Design direction `docs/10`
· Glass theme `docs/11` · AI receptionist `docs/12` · Tools & vendors `docs/13` · **Next steps roadmap `docs/14`** · Paid services, credits, alerts `docs/23`
· Project overview `docs/PROJECT.md`


## Team setup
<!-- team-kit:start -->
> One or two sentences: what this project is and who it's for. Details live in `docs/PROJECT.md`.

## Commands
<!-- Fill these in so every agent runs the same checks. -->
- Install: `npm install`
- Run dev: `npm run dev`
- Test: `npm test`
- Lint / typecheck: `npm run lint` · `npx tsc --noEmit`

## Card prefix
`WEB` (cards are `WEB-001`, `WEB-002`, …)

## Ownership map
Agents edit only their own paths. Anything not listed (root config, `package.json`, CI) is owned by the lead.

> This repo uses root-level `app/`, `components/`, `lib/` — **not** a `src/` prefix. Paths below are real.

| Area | Owner | Paths |
|---|---|---|
| Frontend / UI | frontend-dev | `app/**` (except `app/api/**`), `components/**`, `lib/i18n/**`, `lib/site/**`, `lib/demo/**` |
| Backend / data | backend-dev | `app/api/**`, `supabase/**`, `lib/stripe.ts`, `lib/checkout.ts`, `lib/pricing.ts` |
| Booking engine | booking-engineer | `lib/booking/**`, `lib/calendar/**`, `lib/time/**` |
| Tests | qa-tester | `**/*.test.*`, `docs/test-reports/**` |
| Specs | business-analyst | `docs/specs/**`, Backlog column of `docs/BOARD.md` |
| Board & status | lead (main session) | `docs/BOARD.md`, `docs/STATUS.md`, `docs/decisions/**` |

Agent names are canonical: **frontend-dev, backend-dev, booking-engineer, qa-tester, business-analyst,
test-runner, security-reviewer, lead-architect** (all defined — builder/QA at `~/.claude/agents/`, the
rest in `.claude/agents/`). Older docs that say `frontend-designer`/`backend-engineer` mean
frontend-dev/backend-dev.

<!-- Adjust the paths above to match this project's real folder layout. -->
<!-- team-kit:end -->
