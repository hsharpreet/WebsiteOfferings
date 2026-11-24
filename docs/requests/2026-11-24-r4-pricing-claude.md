# Run 4 (Claude): WEB-050, WEB-049, WEB-051, WEB-056, WEB-057, WEB-055
Brief and owner answers: `docs/requests/2026-11-24-pricing-and-site-overhaul.md` (the "Owner answers" section overrides).
Research to use: `docs/research/2026-11-24-pricing-checkout-research.md` (if missing, use good judgement).
Use the team (frontend-dev, backend-dev, qa-tester) per CLAUDE.md. Write the steps into `docs/specs/WEB-049-pricing-page.md` and tick them as you go.

- **WEB-050 (first):** in `lib/pricing.ts`:
  - minute pack: 100 minutes for $29 (replaces 500 for $149; drop the per-minute overage text); text pack: 100 for $5;
  - CHRISTMAS applies to setup + monthly only, never to packs;
  - AI tile $2,000 / $450 with texts and booking included;
  - Premium model and custom agents: no price, "custom pricing".
  - Terms (EN/FR/ES): full refund incl. setup within 7 days; after that, cancel anytime, charged to the cancel day, unused prepaid time refunded, setup kept. Replace "a prepaid year runs to its end" everywhere.
  - Update tests. **No live Stripe** (HQ does that with the owner after). In the Result, list exactly which Stripe prices must be created or archived.
- **WEB-049:** new /pricing with 3 plan columns (Business Website · Business Website + Text Reminders · Custom AI Receptionist), spaced apart, with one column highlighted. Rows:
  - One-time setup; Monthly fee.
  - Text messages: ✗ / "500 included, +300 per extra team member" / "500 included".
  - AI minutes: ✗ / ✗ / "200 included **+100 bonus** with CHRISTMAS".
  - "5 calls at once", AI only. This must be the only place on the site that says it.
  - Regular price struck through, next to the CHRISTMAS price.
  - A highlighted **"No lock-in: cancel anytime, prorated refund"** line.
  - Add-on packs (flat prices; the coupon doesn't apply).
  - "Custom requests (premium AI, custom agents, animations, video, anything else): contact us for custom pricing", with Contact us and 403-713-1007.
  - An "All prices in CAD" note, top right.
  - The existing order window on the right. On phones, columns stack or swipe and stay readable at 380 px.
  - Remove prices and extras lists (Google reviews, live reviews embed, extra minutes, etc.) from **every other page**. Home keeps only "Websites from $20/mo"; other pages link to /pricing.
- **WEB-051:** /request step 2 becomes plain 3 tiles with a simple selected state. Remove the WEB-041 stage/FLIP animation code. Animated add-on: no price, "Available on request; additional charges may apply."
- **WEB-056:** /leads gets a **"Pricing table"** tab that renders the same table component.
- **WEB-057:** rewrite /leads "What to say" into short, call-friendly lines (about 12 words max each, bullets, the price in one line). EN first.
- **WEB-055:** on /demos, move the "Booking texts + AI receptionist, try the live demo" group to the top.

Lint, typecheck, tests, and a Playwright check at 1280 and 380 px if the browser is allowed. Don't deploy.

## Result
**Built (Run 4, not deployed, no live Stripe).**
- WEB-050 (backend-dev): `lib/pricing.ts` (new `PACKS` flat, minute pack 100 for $29, `CUSTOM_PRICING_TEXT`, premium/animated unpriced, overage removed, refund comments), `lib/checkout.ts`, `app/api/checkout/route.ts`, tests. AI tile verified $2,000 / $450.
- WEB-049 (frontend-dev): new `components/portal/PricingTable.tsx`, `lib/i18n/pricing-table.ts` (EN/FR/ES), `pt-*` styles in `app/globals.css`, `PricingView.tsx` rewritten; prices/extras removed from Home, Services, AI page; "5 calls at once" only in the table.
- Refund wording (EN/FR/ES) in `lib/i18n/legal.ts`, `intake.ts`, `pages.ts`; "prepaid year runs to its end" removed.
- WEB-051 `/request` step 2 plain tiles (FLIP/stage code removed); WEB-056 `/leads` Pricing table tab; WEB-057 `lib/leads/playbook.ts` short lines; WEB-055 `/demos` live-demo group on top.
- QA: `lib/i18n/pricing-table.test.ts`, `docs/test-reports/2026-11-24-r4-pricing.md` (its pre-run state; later runs below).

**Checked.** `npx vitest run` 271/271, `npx tsc --noEmit` clean, `npm run lint` 0 errors (1 old `<img>` warning). **Playwright at 1280/380 px NOT run** (no browser/Bash for the QA subagent).

**Stripe prices (nothing touched).**
- Archive `STRIPE_PRICE_AI_PREMIUM` ($49/mo, price_1UbQZAGWsxNM1ILCbXQ3WbUX) and `STRIPE_PRICE_ANIMATED` ($10/mo; find the ID in the dashboard). Remove both env vars and the two lines in `.env.example`.
- `STRIPE_PRICE_AI_EXTRA_MINUTES` (not read in code): create a one-time $29 / 100 minutes price and archive the old one (price_1Ubk4oGWsxNM1ILC7oVqh7l2), or archive it and sell packs by hand. Needs owner decision.
- No new recurring prices; text packs are billed at month end. `docs/18-stripe-go-live.md` is stale ($299/$99/$249).

**Choices made.** No "order window" existed on /pricing, so a right-hand aside with "Start my order" was added. On phones the plan columns stack (no swipe). `/request` premium checkbox remains but is ignored by the quote.

**Left.**
- Playwright check at both widths.
- "Several calls at once" in `lib/i18n/pages.ts` (AI page): decide if OK.
- AI minutes: table says "200 + 100 bonus with CHRISTMAS" but code gives 300 always; align with owner.
- Dead copy (`portal.ts` monthItems etc.), `PlanPrices.tsx`, old tile-animation CSS to remove.
- WEB-054 (Retell agent update) and Stripe, with HQ.
