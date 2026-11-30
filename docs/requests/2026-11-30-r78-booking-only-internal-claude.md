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
