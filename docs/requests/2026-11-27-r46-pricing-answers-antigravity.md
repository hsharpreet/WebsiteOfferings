# Run 46 (Antigravity): apply the owner's pricing answers D-012 to D-015 (cap 100, "prices rise Jan 1", one small edit a month)

- From: owner in the terminal, 2026-11-26 20:20 (Calgary). HQ wrote this request.
- Answers are recorded in `docs/DECISIONS.md` under `## Decided` (D-012 to D-015). D-016 is still open, so don't change the $1,000 + $130 Website + Booking price.

## Owner's words
> D-012: ... until the end of this year, we will keep option A. We can certainly write on our website that prices will go higher after January 1.
> D-013: Agree to lower the number of customers to 100.
> D-014: B option
> D-015: agree with recommendation, A.

## Do
1. **D-013 (cap 100):**
   - Set `CHRISTMAS_CAP` to 100 in `lib/pricing.ts` (line ~525).
   - Change every "first 1,000" / "1000" wording on the site, emails, Terms and FAQ to 100, in EN/FR/ES. Grep for `1,000`, `1000`, `1 000` and `mille`.
   - If the site shows "spots left", make sure it uses the new cap.
2. **D-012 (keep 60% until 31 Dec, then prices rise):**
   - Add one short line near the CHRISTMAS offer on `/pricing` and in the offer bar: "Launch prices end December 31. Prices go up on January 1, 2027." Translate it to FR and ES.
   - It must hide after the code ends, using the same `couponOpen()` / `COUPON_ENDS_MS` as WEB-030.
   - Don't invent the new 2027 prices.
3. **D-014 (one small edit a month included in the $50 Custom Website plan):**
   - Add "1 small edit a month included" to the Custom Website plan's features on `/pricing`, `/what-you-get`, `/request`, the Terms and the FAQ (EN/FR/ES).
   - Define "small edit" once in the Terms: text, hours, prices, photo swap, up to ~15 minutes. It doesn't roll over, and larger changes are the paid extra revision (`EXTRAS.extraRevision`, $25).
   - Same rule for the website part of Custom Website + Booking and AI plans? **No.** Only the Custom Website plan, as the owner chose. Note it in the Result.
4. **D-015:** no change; it's already published (ADR 0022).
5. Add ADR `docs/decisions/0027-christmas-cap-100-and-small-edit.md` (short). Update `docs/STATUS.md` and the WEB-030 card text (don't move cards to Done).

## Hard rules
- Change EN, FR and ES together. Don't change Stripe prices or coupons. Don't deploy. Never print secrets.
- Keep changes small. Don't touch D-016 prices.

## Done means
- [x] `npm run lint`, `npx tsc --noEmit`, `npm test` and `npm run build` pass. Update any tests that assert 1000.
- [x] A grep shows no "1,000 businesses" wording is left (any language).
- [x] 2 screenshots of `/pricing` (desktop + 380 px) saved in `docs/test-reports/2026-11-27-r46/`.
- [x] Fill in `## Result` below: files changed, test count, anything left.

## Result

- **Scope & decisions applied (2026-11-26, Antigravity):**
  - **D-013 (cap 100):** Lowered `CHRISTMAS_CAP` from `1000` to `100` in `lib/pricing.ts`. All EN/FR/ES copy (`lib/i18n/legal.ts`, `lib/i18n/intake.ts`, `lib/i18n/pages.ts`, `components/leads/LeadsView.tsx`), checkout route comments, and pricing/Retell docs now use `100`. The site does not display a live "spots left" counter; checkout already enforces `>= CHRISTMAS_CAP`.
  - **D-012 (prices rise Jan 1, 2027):** Added `"Launch prices end December 31. Prices go up on January 1, 2027."` (FR: `"Les prix de lancement prennent fin le 31 décembre. Les prix augmentent le 1er janvier 2027."`, ES: `"Los precios de lanzamiento terminan el 31 de diciembre. Los precios suben el 1 de enero de 2027."`) to `OfferBar` (`components/portal/OfferBar.tsx`, `lib/i18n/portal.ts`) and inside the `/pricing` promo box (`components/portal/PricingTable.tsx`, `lib/i18n/pricing-table.ts`). Both hide automatically after `COUPON_ENDS_MS` via `christmasPromoVisible()` / `couponOpen()`. No 2027 prices were invented.
  - **D-014 (1 small edit a month included):** Added `"1 small edit a month included"` (EN/FR/ES) to the $50 **Custom Website** plan only across `/pricing` (new "Monthly edits" table row + new collapsible "Common questions" FAQ), `/what-you-get`, `/request` (Step 1 tile bullets, "What's included" details, Step 3 summary note), `/services`, `/support`, `/leads`, and Terms. Defined "small edit" once in the Terms (`lib/i18n/legal.ts`, EN/FR/ES): text, hours, prices, or photo swap, up to ~15 minutes; unused edits do not roll over; larger or extra changes are charged as an extra change request (`EXTRAS.extraRevision`, $25). **Only the Custom Website plan got this rule**, as the owner chose — Custom Website + Booking keeps its existing 2 change requests a month, and Custom AI Receptionist plans are unchanged.
  - **D-015 & D-016:** No change to Year-2 30% prepaid renewal (ADR 0022). D-016 ($1,000 + $130 Booking price) and Stripe prices/coupons were not touched.
- **Files changed:**
  - App & copy: `lib/pricing.ts`, `app/api/checkout/route.ts`, `app/globals.css`, `components/portal/OfferBar.tsx`, `components/portal/PricingTable.tsx`, `components/portal/PricingView.tsx`, `components/intake/IntakeForm.tsx`, `components/leads/LeadsView.tsx`, `lib/i18n/portal.ts`, `lib/i18n/pricing-table.ts`, `lib/i18n/pages.ts`, `lib/i18n/what-you-get.ts`, `lib/i18n/intake.ts`, `lib/i18n/legal.ts`, `lib/i18n/support.ts`.
  - Tests: `lib/pricing.test.ts`, `tests/unit/christmas-promo.test.ts`, `lib/i18n/pricing-table.test.ts`, `lib/i18n/prices-copy.test.ts`.
  - Docs & screenshots: `docs/decisions/0027-christmas-cap-100-and-small-edit.md`, `docs/06-pricing.md`, `docs/22-call-cheat-sheet.md`, `docs/retell-bookfront-agent.md`, `docs/retell-knowledge-base.md`, `docs/STATUS.md`, `docs/BOARD.md`, `docs/test-reports/2026-11-27-r46/pricing-desktop-1280.png`, `docs/test-reports/2026-11-27-r46/pricing-mobile-380.png`.
- **Checks:**
  - `npm run lint`: 0 errors, 0 warnings.
  - `npx tsc --noEmit`: clean.
  - `npm test`: **474 tests passed** (46 test files; +3 new assertions covering `CHRISTMAS_CAP === 100`, Jan 1 rise line hiding after `COUPON_ENDS_MS`, and EN/FR/ES small-edit copy).
  - `npm run build`: clean (56 routes).
  - Grep across `app/`, `components/`, `lib/`, `tests/`, `scripts/` and active pricing docs confirms zero `"1,000 businesses"` (or FR/ES equivalents) remain.
  - Playwright against production `next start`: 0 px horizontal overflow on `/pricing` at 1280 px (EN) and 380 px (EN/FR/ES); screenshots inspected cleanly.
- **Left:**
  - Not deployed (WEB-030 stays in Review).
  - Historical `docs/retell-publish-2026-11-25.md` still has the Nov 25 snapshot (current draft files `docs/retell-bookfront-agent.md` and `docs/retell-knowledge-base.md` were updated to 100; republish Retell when ready under WEB-054).
  - D-016 ($1,000 + $130 Website + Booking price) remains open in `docs/DECISIONS.md`.
