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
- [ ] `npm run lint`, `npx tsc --noEmit`, `npm test` and `npm run build` pass. Update any tests that assert 1000.
- [ ] A grep shows no "1,000 businesses" wording is left (any language).
- [ ] 2 screenshots of `/pricing` (desktop + 380 px) saved in `docs/test-reports/2026-11-27-r46/`.
- [ ] Fill in `## Result` below: files changed, test count, anything left.

## Result
