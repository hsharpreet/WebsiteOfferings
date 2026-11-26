# WEB-081: Admin portal + insights (spec + Phase 1 view-only)

- Request: `docs/requests/2026-11-26-r42-admin-portal-antigravity.md`
- Owner ask (2026-11-25): *"Admin portal and insights dashboard: customers, messages and replies, plan, payments, refund buttons, and a refund calculator by cancel date."*
- Supersedes / merges **WEB-009**: `docs/specs/WEB-009-admin.md` was never written; `docs/BOARD.md` listed WEB-009 as "Admin portal MVP (view intake requests, create tenant, publish site)". **WEB-081 wins** as the canonical admin portal spec and shell (`/admin`). The tenant creation and site publishing work from WEB-009 stays deferred until `WEB-010` (tenant Supabase schema) is wired, tracked here as Phase 3.

## User stories

1. **Owner sign-in**: As Harry, I sign in once with the existing owner password (`LEADS_PASSWORD`) to access `/admin` (and stay signed in across `/leads` and `/admin`) so customer data, Stripe summaries and text logs are never public.
2. **At-a-glance insights**: As Harry, I see key business numbers at the top of `/admin`: sign-ups (this week, this month, total), estimated MRR (CAD), texts sent this month vs included allowance, demo-shop bookings, and leads called.
3. **Leads daily switch**: As Harry, I can pause or resume the weekday call-list job directly from `/admin` using the exact same `app_settings` switch as `/leads`, with no duplicated state.
4. **Customers list**: As Harry, I view every signed-up customer with owner name, business name, canonical plan name (using the current `PLAN_NAMES`), status, sign-up date, request number (`BF-…`), and read-only Stripe billing info (last payment, next charge date, amount).
5. **Customer detail timeline**: As Harry, clicking a customer opens a unified timeline showing their order, onboarding details submission, Stripe payments, texts sent, inbound replies (Twilio / VoIP.ms), and opt-out status.
6. **Refund calculator (calculation only)**: As Harry, I pick a cancel date (for a selected customer or in standalone mode) and see the exact refund under Bookfront's Terms and Refund Policy, shown line by line, without moving any money.
7. **Stripe dashboard handoff (Phase 1) vs live refund button (Phase 2)**: In Phase 1, the live refund button is shown disabled alongside an active "Refund in Stripe dashboard" link pointing to the payment/customer in Stripe. Executing a Stripe refund from `/admin` is deferred to Phase 2 pending owner confirmation.

## Acceptance criteria

### Auth & security
- `/admin` is private (`robots: { index: false, follow: false }`, disallowed in `/robots.txt` via `PRIVATE_DISALLOW` in `lib/seo.ts`).
- Reuses `lib/leads/auth.ts` (`LEADS_PASSWORD`, `LEADS_COOKIE = "bf_leads"`, timing-safe HMAC verification).
- Every `/api/admin/**` route returns `501` when `LEADS_PASSWORD` is unset and `401` when the cookie is missing or invalid, with `Cache-Control: no-store`.
- No new public routes.
- Stripe calls are strictly read-only, server-side only (`lib/stripe.ts`), and `STRIPE_SECRET_KEY` is never exposed to the browser.
- No money moves and no writes to Stripe occur in Phase 1.

### Data sources
- **Supabase (service-role via `lib/db.ts`, all RLS-enabled with no public policies)**:
  - `signups` (`0003`): paid Stripe Checkout sign-ups (`id`, `stripe_session`, `mode`, `business_name`, `email`, `record`, `created_at`).
  - `onboarding_details` (`0003`): post-payment build details matched by `stripe_session` or lowercased `email`.
  - `sms_log` (`0003` + `0006`): outbound texts (`booked`, `confirmed`, `cancelled`, `rescheduled`, `reminder_*`, `signup_thank_you`) and inbound logs (`inbound_reply`, `inbound_stop`, `inbound_start`, `inbound_help`) for both Twilio and VoIP.ms. Outbound sign-up thank-you texts (`lib/signup-sms.ts`) and Twilio inbound webhooks (`lib/twilio-inbound.ts`) best-effort log into `sms_log` with `provider = 'twilio'` so customer timelines have complete history with no schema migration.
  - `sms_optouts` (`0006`): opted-out phone numbers (E.164).
  - `demo_bookings` (`0003` + `0007`): demo-shop calls and 30-min appointments.
  - `call_list` (`0004` + `0011`) and `call_attempts` (`0006`): cold-call leads and call counts.
  - `app_settings` (`0009`): `leads_daily_paused` switch (read/written via existing `GET`/`POST /api/leads/daily`).
- **Stripe (read-only server-side)**:
  - Subscriptions (`subscriptions.retrieve`) for subscription status, current period / trial end (next charge date), and recurring CAD amount.
  - Charges / invoices (`invoices.list`, `charges.list`) for last payment date, amount, status, and payment ID for the Stripe Dashboard link.
  - Mode-aware: only queries Stripe for sign-ups whose `mode` (`live` | `test`) matches the configured `STRIPE_SECRET_KEY` prefix (`sk_live_` vs `sk_test_`); degrades gracefully when Stripe is unconfigured or unreachable.

### Customers list & detail
- Displays owner name, business name, canonical new plan name (`Custom Website`, `Custom Website + Booking`, `Custom AI Receptionist`, normalizing pre-r37 names), status, sign-up date (Alberta time), request number (`BF-XXXXXX`), last Stripe payment, next charge date, and recurring amount.
- Mode filter (`Live` / `Test` / `All`) so test checkouts never pollute live metrics.
- Clicking a customer loads their full detail view with a chronological timeline of order, onboarding submission, Stripe payments, texts sent, replies received, and opt-outs.
- Includes a disabled "Issue refund (Phase 2)" button and an active "Refund in Stripe dashboard" external link.

### Insights tiles
- Sign-ups: this week (last 7 days), this month (calendar month in `America/Edmonton`), and total.
- MRR estimate (CAD/mo) across active customers.
- Texts sent this month vs monthly included texts across active plans.
- Demo-shop bookings (this month / upcoming / total).
- Leads called (`call_list` contacted + `call_attempts`).

### Leads pause/start switch
- Shared `DailyPauseSwitch` component used on both `/leads` and `/admin`, backed by `GET`/`POST /api/leads/daily` (`app_settings.leads_daily_paused`).

### Refund calculator (exact rules from `app/terms`, `app/refund`, `lib/i18n/legal.ts`, `lib/pricing.ts`)
- Pure function `calculateRefund()` in `lib/admin/refund.ts` with line-by-line working (`lines`).
- **Within 7 days of order (`0 <= daysElapsed <= 7`, `CANCEL.days = 7`)**:
  - 100% refund of everything paid (setup, first month or prepaid multi-month/CHRISTMAS year, Priority delivery, add-ons).
  - Subtract only usage beyond the free 7-day allowance: AI minutes beyond `CANCEL.freeMinutes` (100) at `CANCEL.perMinute` ($0.35/min), and texts beyond `CANCEL.freeTexts` (100) at `CANCEL.perText` ($0.05/text).
- **After 7 days (`daysElapsed >= 8`)**:
  - Setup fee is kept ($0 refunded).
  - Priority delivery ($249) is kept once work has started (toggleable in calculator; defaults to started after 7 days).
  - Refund unused prepaid days of the current prepaid span (`prepaidPaid × (unusedDays / totalPeriodDays)`), supporting 1-month cycles, 3-month prepaid, and 12-month CHRISTMAS prepaid years.
  - Subtract usage beyond the plan's included monthly allowance using flat pack rates (`PACKS.texts`: $5 per block of 100 texts; `PACKS.minutes`: $29 per pack of 100 AI minutes).
  - Show informational note when a managed `.ca` domain is cancelled within the first 12 months ($50 one-time transfer fee, `EXTRAS.domainReleaseFee`).
- Tested at day 0, day 6, day 7, day 8, mid-cycle, usage overage (both windows), and prepaid multi-month (3 months up front + 12-month CHRISTMAS year).

### Responsive UI
- Works cleanly at 380 px mobile width and desktop (no horizontal overflow), dark and light theme, English owner-only UI.

## Steps

### Phase 1 (view only, no money moves)
- [x] 0. Write this spec (`docs/specs/WEB-081-admin-portal.md`) and reconcile WEB-009 (WEB-081 wins)
- [x] 1. Build pure refund calculator (`lib/admin/refund.ts`) from Terms / `lib/pricing.ts` + thorough unit tests (`lib/admin/refund.test.ts`)
- [x] 2. Best-effort log outbound sign-up texts (`lib/signup-sms.ts`) and Twilio inbound texts (`lib/twilio-inbound.ts`) into `sms_log` + update unit tests
- [x] 3. Build server-side admin data aggregator and read-only Stripe reader (`lib/admin/types.ts`, `lib/admin/normalize.ts`, `lib/admin/stripe.ts`, `lib/admin/data.ts`) + unit tests
- [x] 4. Build authenticated admin API routes (`app/api/admin/route.ts`, `app/api/admin/customers/[id]/route.ts`) reusing `LEADS_COOKIE` + unit tests (auth, no writes, no secret leakage)
- [x] 5. Build `/admin` UI (`app/admin/page.tsx`, `components/admin/AdminView.tsx`, `components/admin/RefundCalculator.tsx`), extract shared `DailyPauseSwitch` for `/leads` and `/admin`, add mobile-first styles (`app/globals.css`), disallow `/admin` in `lib/seo.ts`, and list routes in `docs/04-data-model.md`
- [x] 6. Run `npm run lint`, `npm run typecheck`, `npm test`, and `npm run build`; update `docs/BOARD.md`, `docs/STATUS.md`, and request `## Result`

### Phase 2 (NOT in this run — requires owner approval)
- [ ] 7. Live Stripe refund button inside customer detail: owner confirmation modal, typed amount/reason confirmation, idempotency key, server-side `stripe.refunds.create()`, and audit trail row

### Phase 3 (merged from WEB-009 — after WEB-010 tenant schema is wired)
- [ ] 8. Create tenant from sign-up, edit `sites.content` JSON, and publish live site from `/admin`
