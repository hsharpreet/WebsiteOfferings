# Run 78 (Claude): "Booking only" plan in internal sales material (NOT public)
- From: D-021 answered 2026-11-30 (owner, Telegram 735): Booking only = **$500 setup + $80/month** (CHRISTMAS: $200 + 12 × $32 = **$584 today**; year 2 prepaid $56/mo; 1 staff + 500 texts included; extra staff +$50 setup / +$20/mo). **Not on /pricing for now.** Quote it on calls when a shop asks; show it on the leads dashboard pricing table and in sales docs.
- Research: `docs/research/2026-11-30-booking-only-pricing.md`.
- Agent: lead

## Do
1. `lib/pricing.ts`: add the Booking only plan as an **internal** plan (a flag such as `public: false`) so `/pricing`, the order flow and Stripe do NOT show it; tests that it's excluded from public pages.
2. `/leads` "Pricing table" tab: add a Booking only row (setup, monthly, CHRISTMAS today, year 2) clearly marked "On request — not on the website".
3. `docs/22-call-cheat-sheet.md`: add the row + a one-line "when to offer": the shop already has a website and only wants online booking.
4. Call guides `docs/guides/calls/*.md` (and the Notion copies are updated later by HQ): one Q&A — "I already have a website, can I just get booking?" → yes, Booking only, $500 + $80, embed or link, we set it up.
5. Retell knowledge base: **don't change it** (owner hasn't asked the receptionist to quote it). Note it in the Result.
6. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Hard rules
- Nothing public changes (no /pricing, no Stripe products, no order flow). No deploy (HQ deploys; /leads is internal). EN/FR/ES where the leads tab already is.
- Update `docs/STATUS.md` and the Result below.

## Result

Booking only is now an internal plan: quotable on calls and shown on /leads, but not on /pricing, the order flow or Stripe.

**Changed**
- `lib/pricing.ts`: `INTERNAL_PLANS.bookingOnly` ($500 + $80, `public: false`, CHRISTMAS $200 + 12 × $32 = $584, year 2 $56/mo). Not part of `Plan`, `computeQuote` or checkout.
- `components/leads/LeadsView.tsx`: Booking only row under the Pricing table tab, marked "On request, not on the website". The tab is English-only today, so no FR/ES copy.
- `docs/22-call-cheat-sheet.md`: price line plus when to offer it (shop has a website and only wants booking).
- `docs/guides/calls/03-common-questions.md`: Q 7b, "I already have a website, can I just get booking?"
- `lib/pricing.test.ts`: tests for the numbers, `public: false`, and no reference in PricingTable, PricingView, pricing-table copy, checkout or Stripe.

**Checked:** lint clean, typecheck clean, 743 tests passed (72 files), build OK.

**Left**
- Retell knowledge base not changed (owner has not asked the receptionist to quote it).
- Notion copies of the call guides are for HQ to update.
- Not deployed; /leads at 380 px not looked at.
- Notion sync skipped: Bash/Notion approvals unavailable in this unattended session.

**HQ review (2026-11-30): PASS.** HQ re-ran 743/743, lint, typecheck, build. Live /pricing has no "Booking only". The /leads row ships with the pending /messaging deploy (owner approval).
