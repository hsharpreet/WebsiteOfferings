# WEB-114 Two Christmas codes: 50% monthly (cancel anytime) and 60% prepaid year

- Decision: D-024 (owner, Telegram 1142, 2026-12-02)
- Code names: **confirmed by owner (Tg 1145)**: `CHRISTMAS50` (monthly) and `CHRISTMAS60` (prepaid year). The old `CHRISTMAS` code keeps working and means `CHRISTMAS60`, so nothing already printed or said breaks. Names live in one constant in `lib/pricing.ts` so they can be renamed (for example `NEWYEAR50/60` after 31 Dec) in one line.

## The offer
| Code | Who | Setup | Monthly | Paid today | Cancel |
|---|---|---|---|---|---|
| CHRISTMAS50 | pays monthly | 50% off | 50% off for the first 12 months, then regular | setup + first month | anytime (current refund rules) |
| CHRISTMAS60 (and old CHRISTMAS) | pays the year up front | 60% off | 60% off for the 12 prepaid months | setup + 12 months | anytime, unused prepaid time refunded |

Examples at today's list prices (agents must compute from `lib/pricing.ts`, never hard-code):
- Custom Website ($500 + $50/mo): CHRISTMAS50 = $250 setup + $25/mo · CHRISTMAS60 = $440 today
- Website + Booking ($1,000 + $130/mo): CHRISTMAS50 = $500 + $65/mo · CHRISTMAS60 = $1,024 today
- Custom AI Receptionist ($2,000 + $450/mo): CHRISTMAS50 = $1,000 + $225/mo · CHRISTMAS60 = $2,960 today

Unchanged: same end date (31 Dec 2026, first 100 businesses), packs/priority build/.ca domain never discounted, the 300 bonus minutes on the AI plan apply to both codes, year-2 renewal at 30% off stays, the 7-day full refund stays.

## Owner's screen rules (Tg 1145)
"Whenever we go to the front page, we tell them about the offer on the page somewhere on the front page, the homepage. And when we go to the checkout, it shows the plain pricing and a field to apply coupons. And whenever a customer applies a coupon, then it can suggest at the bottom available coupons, and then they can choose between 50 and 60 and the price changes accordingly."
- Home page: a visible offer section (not only the top bar) naming both codes: 50% off monthly, cancel anytime · 60% off when you pay the year up front.
- Checkout (`/request` Pay step): shows regular prices first, with a coupon field. No code is pre-filled.
- Under the coupon field: "Available codes" with both codes as tap-to-apply choices showing what each does and the total for this order (today and per month). Picking one applies it, and switching between 50 and 60 updates the summary instantly. Typing either code (any case, or old CHRISTMAS) does the same.
- 60 switches the order to a prepaid year; 50 keeps it monthly. The summary says which one clearly.

## Every place to update
**1. Price logic (one source of truth)**
- `lib/pricing.ts`: code names, `launchPrice` for 50% and 60%, which code is prepaid, the comments at the top (lines ~17–30).
- `lib/checkout.ts`, `app/api/checkout/route.ts`: accept both codes; CHRISTMAS50 = setup + first month at 50%, then monthly subscription with a 12-month 50% coupon; CHRISTMAS60 = current prepaid-year path.
- `lib/admin/refund.ts`, `components/admin/RefundCalculator.tsx`: refunds for a monthly CHRISTMAS50 customer (nothing prepaid, so only the 7-day rule).

**2. Website (EN, FR, ES together)**
- Offer bar and home: `components/portal/OfferBar.tsx`, `use-offer-now.ts`, `HomeView.tsx` ("Websites from $20/mo" becomes "from $25/mo, cancel anytime").
- Pricing: `PricingView.tsx`, `PricingTable.tsx`, `PlanPrices.tsx`, `lib/i18n/pricing-table.ts`, `lib/i18n/portal.ts`, `lib/i18n/pages.ts`.
- Order form: `components/intake/IntakeForm.tsx`, `lib/i18n/intake.ts` (code box, order summary, renewal line).
- What you get, Terms, Support: `WhatYouGetView.tsx`, `lib/i18n/what-you-get.ts`, `lib/i18n/legal.ts`, `lib/i18n/support.ts`.
- Emails: `lib/customer-emails.ts` (welcome/receipt wording).

**3. Leads dashboard**
- `components/leads/LeadsView.tsx`, `lib/leads/offer.ts`, `lib/leads/playbook.ts` (call lines).
- `lib/leads/text-info.ts` (info text: lead with the monthly price and "cancel anytime", mention 60% for the prepaid year; keep ≤ 4 segments, EN/FR/ES).

**4. Admin portal**
- `lib/admin/data.ts`, `lib/admin/normalize.ts`: show which code a customer used and whether they are monthly or prepaid.

**5. Stripe (live + test)** — HQ does this, not the agent
- New coupon: 50% off, duration 12 months (repeating), for the monthly plan; a separate 50% once-off coupon or price for setup.
- Promotion codes `CHRISTMAS50`, `CHRISTMAS60`; keep `CHRISTMAS` active pointing at the 60% coupon. Same expiry (31 Dec 2026 23:59 Alberta) and 100-redemption cap.
- Update `docs/18-stripe-go-live.md` with the new IDs.

**6. AI receptionist and call guides**
- Retell prompt and knowledge base: `docs/retell-bookfront-agent.md`, `docs/retell-knowledge-base.md` (owner pastes into Retell).
- Call guides: `docs/22-call-cheat-sheet.md`, `docs/guides/calls/01..03`, Notion "Guides for calls".

**7. Marketing**
- `docs/guides/social/daily-posting.md` picture texts, `docs/media/ad-launch-plan.md`, and the running Meta ad text if it quotes a price.

**8. Docs**
- `docs/06-pricing.md` (current table), new ADR in `docs/decisions/` (supersedes the "prepaid only" part of ADR 0021).

## Steps
- [x] 1 Price logic + tests (`lib/pricing.ts`, checkout, refund)
- [x] 2 Website pages EN/FR/ES + screenshots 1280/380 px
- [x] 3 Leads dashboard + info text
- [x] 4 Admin portal
- [x] 5 Docs, call guides, Retell text, ADR
- [x] 6 [HQ] Stripe test-mode coupons + codes, test checkout with 4242 card for both codes — 2026-12-02: test coupon CHRISTMAS-12M-50 (50%, 12 months, 4 plan products, expires 31 Dec 23:59 Alberta) in `.env.test`; TEST deployed (backup /opt/bookfront-test.bak-20261202-1301, image bookfront:test-before-20261202-1301); Website+Booking totals 1,130 / 565 / 1,024 / 1,024 (none/50/60/legacy) PASS
- [x] 7 [HQ] Stripe live coupons, release (owner says "release now") — LIVE 2026-12-02 13:24 Alberta (owner Tg 1160): tag deploy-live-20261202-1324, backup /opt/bookfront.bak-live-20261202-1324 + image bookfront:before-20261202-1324; migration 0014 applied; live coupon CHRISTMAS-12M-50 (4 plan products, domain excluded); live sessions checked and expired: basic 550/275/440, booking+50 565, AI+50 1,225, legacy CHRISTMAS 440. Rollback: docker tag bookfront:before-20261202-1324 bookfront:latest && cd /opt/bookfront && docker compose up -d. LEFT: Retell prompt + knowledge base (patch ready on server: /root/retell_two_codes_2026-12-02.py --apply, backup /root/.secrets/retell-flow-before-2026-12-02-two-codes.json), needs owner OK at laptop; LEADS_TEXT_INFO_ENABLED still off until owner approves wording.

## Acceptance
- Both codes (any case) and the old CHRISTMAS work on test checkout; totals match the table above.
- No page, email, text or guide still says "no discount for monthly payers".
- Lint 0, typecheck clean, all tests pass.
