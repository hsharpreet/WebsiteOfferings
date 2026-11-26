# Run 42 (Antigravity): WEB-081 admin portal + insights, spec + phase 1 (view only)

- From: owner via Telegram, 2026-11-26 ("yes for all A, B, C, D, E"). Item b = WEB-081.

## Owner's words (2026-11-25, shortened)
> Admin portal and insights dashboard: customers, messages and replies, plan, payments, refund buttons, and a refund calculator by cancel date.

## What HQ understood
This is big, so build it in small resumable steps (team rules).

### Step 0: spec
Write `docs/specs/WEB-081-admin-portal.md`:
- user stories;
- acceptance criteria;
- data sources (Supabase tables: sign-ups, `sms_optouts`, texts/replies log, demo-shop bookings, call_list; Stripe);
- auth;
- a `## Steps` checklist (15–30 min each).
Check WEB-009 (old admin MVP spec) and reuse or merge it, noting which one wins.

### Phase 1, build now (view only, no money moves)
1. **Admin-only access.** Reuse whatever protects `/leads` today. Same owner-only auth; no new public routes.
2. **Customers list**:
   - name, business, plan (new names), status, sign-up date, request number (BF-…);
   - Stripe: last payment, next charge date, amount. Read-only, server-side, secret key never sent to the browser.
3. **Customer detail**: a timeline of the order, payments, texts sent, replies received (Twilio inbound log) and opt-outs.
4. **Insights tiles**: sign-ups this week/month, MRR estimate, texts sent this month vs included, demo-shop bookings, leads called.
5. **Leads pause/start switch**: show it here too (the same setting as /leads; don't duplicate state).
6. **Refund calculator, calculation only**:
   - pick a cancel date and it shows the refund under the Terms:
     - within 7 days of ordering: full refund, setup included, less extra use;
     - after 7 days: refund unused prepaid days, keep setup, subtract usage beyond the included minutes/texts;
   - read the exact rules from `app/terms` / `lib/i18n/legal.ts`, not from this summary;
   - show the working line by line;
   - a pure function with thorough unit tests.

### Phase 2: NOT in this run
The Stripe **refund button** that moves money. It needs the owner's yes and a confirm step. Leave it as an unticked step in the spec, and show a disabled button with "Refund in Stripe dashboard" linking to the payment in Stripe.

## Hard rules
- No money moves, no writes to Stripe, no new paid services. Never print secrets.
- Admin text in English is fine (owner-only). The customer-facing text stays EN/FR/ES.
- Run lint, typecheck, tests and `npm run build`. If you can't run commands, say so plainly.
- If you run out of time, stop at a ticked step, and set `docs/STATUS.md` **Next step:** to the next unticked step.

## Done means
- [x] The spec with Steps exists. Phase 1 steps are ticked, or the next step is recorded.
- [x] Refund calculator tests cover: day 0, day 6, day 7, day 8, mid-cycle, usage overage, and prepaid multi-month (CHRISTMAS 3 months up front).
- [x] All checks pass. Move WEB-081 to Review (or In Progress if partial). Fill in `## Result` below.

## Result

### What changed
- **Spec (`docs/specs/WEB-081-admin-portal.md`)**: Documented user stories, acceptance criteria, Supabase + read-only Stripe data sources, auth reuse, Phase 1–3 checklist, and reconciled `WEB-009` (**WEB-081 wins** as the canonical admin portal spec/shell; tenant creation & site publishing stay deferred as Phase 3 after `WEB-010`).
- **Pure Terms-based refund calculator (`lib/admin/refund.ts`, `lib/admin/refund.test.ts`)**: Implements exact rules from `app/terms`, `app/refund`, `lib/i18n/legal.ts`, and `lib/pricing.ts`:
  - Days 0–7 inclusive (`CANCEL.days = 7`): 100% refund (setup + Priority + prepaid plan), less usage beyond 100 AI min (`$0.35/min`) or 100 texts (`$0.05/text`).
  - Day 8+: setup kept, Priority kept once started (toggleable if not started), calendar-day proration of unused prepaid span (supports 1-month, 3-month multi-month, and 12-month CHRISTMAS prepaid), less flat pack overages (`$5/100` texts, `$29/100` AI min) beyond included allowances, plus `$50` managed `.ca` domain transfer note within 12 months.
  - Produces structured line-by-line working and has 13 unit tests covering day 0, day 6, day 7, day 8, mid-cycle, usage overages (both windows), clamping/balance owed, 3-month CHRISTMAS prepaid, 12-month CHRISTMAS year, domain note, and invalid/expired dates.
- **Twilio SMS logging (`lib/signup-sms.ts`, `lib/twilio-inbound.ts`, `app/api/sms/twilio/route.ts`, `tests/unit/signup-sms.test.ts`)**: Best-effort logs outbound sign-up thank-you texts (`signup_thank_you`) and Twilio inbound replies/STOP/START/HELP (`inbound_*`, `provider = 'twilio'`) to `sms_log` with no schema changes so customer timelines show real sent texts and inbound replies.
- **Read-only admin data layer (`lib/admin/types.ts`, `lib/admin/normalize.ts`, `lib/admin/stripe.ts`, `lib/admin/data.ts`, `lib/admin/admin.test.ts`)**: Normalizes legacy plan names to current `PLAN_NAMES`, computes live insights (sign-ups week/month, MRR estimate, texts sent vs included, demo-shop bookings, leads called), enriches customers with strictly read-only server-side Stripe lookups (`subscriptions.retrieve` + `charges.list`, mode-aware, graceful degradation, secret key never sent to browser), and builds unified customer timelines.
- **Authenticated admin API routes (`app/api/admin/route.ts`, `app/api/admin/customers/[id]/route.ts`, `tests/unit/admin-route.test.ts`)**: Reuses `lib/leads/auth.ts` (`LEADS_PASSWORD` / `bf_leads` cookie), returns `501` when off / `401` when unauthenticated, `Cache-Control: no-store`, zero Stripe writes, zero money movement.
- **Admin UI & shared leads switch (`app/admin/page.tsx`, `components/admin/AdminView.tsx`, `components/admin/RefundCalculator.tsx`, `components/leads/DailyPauseSwitch.tsx`, `components/leads/LeadsView.tsx`, `app/globals.css`)**:
  - Private `/admin` route (`noindex, nofollow`, added `/admin` to `PRIVATE_DISALLOW` in `lib/seo.ts` and `lib/seo.test.ts`).
  - Shared `DailyPauseSwitch` component reused on both `/leads` and `/admin` (single `app_settings.leads_daily_paused` state via `/api/leads/daily`), plus cross-links between `/admin` and `/leads`.
  - Insights tiles, searchable/filterable customers list (`Live`/`Test`/`All`), customer detail view with chronological timeline and pre-filled refund calculator, standalone refund calculator tab with plan presets, disabled `"Issue refund (Phase 2)"` button + active `"Refund in Stripe dashboard ↗"` link.
- **Docs (`docs/04-data-model.md`, `docs/BOARD.md`, `docs/STATUS.md`)**: Listed `/api/admin` service-role call sites and moved `WEB-081` to Review.

### How it was checked
- `npm run lint`: 0 errors, 0 warnings.
- `npm run typecheck`: `next typegen && tsc --noEmit` clean.
- `npm test`: 45 test files, 457 tests passed (+29 new tests for refund calculator, normalization, read-only Stripe reader, timeline/insights, admin API auth, and Twilio SMS logging).
- `npm run build`: clean production build (56 routes, including `/admin`, `/api/admin`, `/api/admin/customers/[id]`).
- Headless Chrome check against local `next start` at `1280×800` and `380×812`: 0 page errors, 0 console errors, 0 px horizontal overflow on both overview and refund calculator tabs; screenshots in `docs/test-reports/2026-11-26-admin-portal/`.

### What's left
- **Deploy**: Deploy WEB-081 with the other Review cards; `/admin` uses the existing `LEADS_PASSWORD` env var (no new env vars or DB migrations required; the leads pause switch still needs migration `0009` applied on live if not yet run).
- **Phase 2 (requires owner approval)**: Live Stripe refund button with two-step confirmation, idempotency key, and audit trail (step 7 in `docs/specs/WEB-081-admin-portal.md`).
- **Phase 3 (after WEB-010)**: Create tenant & publish site from `/admin` (merged from `WEB-009`, step 8 in spec).

