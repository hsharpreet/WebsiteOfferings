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
- [ ] The spec with Steps exists. Phase 1 steps are ticked, or the next step is recorded.
- [ ] Refund calculator tests cover: day 0, day 6, day 7, day 8, mid-cycle, usage overage, and prepaid multi-month (CHRISTMAS 3 months up front).
- [ ] All checks pass. Move WEB-081 to Review (or In Progress if partial). Fill in `## Result` below.
