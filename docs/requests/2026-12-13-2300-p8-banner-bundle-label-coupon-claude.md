# P8 · Offer bar = live text on one line · Start My Order: CHRISTMAS50 pre-applied, 60 button on step 1, labelled 10% bundle, team size required
- From: owner, 13 Dec 2026. Word for word: docs/requests/2026-12-13-2330-owner-notes-pricing-order-home-demos.md (order-page parts) and the earlier note: "go to bookfront.ca. Whatever banner we have there, I just want it to be in one line."
- Rule for all of P8–P11: no competitor names, logos or links anywhere (Canadian Trademarks Act s.22 risk). EN + FR together (ES if the file has it). Discount order unchanged: code first, then the 10% bundle.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build` (exactly). No sed/python/`cd … &&`.

## Steps
- [x] 1. Offer bar: put back the LIVE wording (git history before 13 Dec P2): desktop "CHRISTMAS50: 50% off setup and 12 months, to Dec 31 or the first 100 businesses. See codes", phone "Christmas: 50% off with a code. See terms" (+ FR/ES as they were). Remove the 50%/60% two-offer text. Keep capitals and the P7 show/hide fix. ONE line at every width 320–1920 px (nowrap; smaller font on small screens; ellipsis last resort). Test.
- [x] 2. Step 1 "Your plan": CHRISTMAS50 is pre-applied (while the promo is live): show "CHRISTMAS50 applied: 50% off setup and your first 12 monthly payments" in green, regular prices struck through, discounted prices in green. Under it a button "Prepay the year instead: CHRISTMAS60 (60% off, 12 months paid up front)". Clicking it switches to CHRISTMAS60 and clearly says "Yearly prepaid pricing: 60% off, 12 months paid today", with a way back to 50%. Move the two code buttons that exist on step 3 to step 1; step 3 becomes a summary only (shows the applied code, no code buttons). The applied code must carry to checkout (same validation as today). Tests.
- [x] 3. Bundle: when 2+ products are ticked, a separate line "Bundle: 2 products, extra 10% off −$X (and −$Y/mo)" in its own colour (teal family, not the code green), plus a one-line note "Extra 10% off because you picked 2 products". Tests.
- [x] 4. Booking needs a team size: when Booking system is ticked, show a "How many team members take bookings?" stepper right on the Booking tile (1 included, +$10/mo and $50 setup each extra; move it out of the hidden add-ons). Continue stays disabled with a clear hint ("Pick your team size to continue") until a number is chosen. Tests. Then tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result
**Done, not deployed.** tsc, lint, vitest (118 files, 1,295 tests) and `npm run build` all green.

Files:
- `lib/i18n/portal.ts`: offer bar back to the live wording (EN, FR; ES had English before and still does). Desktop and phone text, no 60% text. The `ah-offer-line` CSS already had nowrap, ellipsis and a smaller phone font, so no CSS change was needed there.
- `components/intake/IntakeForm.tsx`: CHRISTMAS50 pre-applied when the draft loads (browser only, so the build's prerender stays clean); step 1 shows the green "applied" box with the CHRISTMAS60 switch and a way back; step 3 is summary only (no code field or code buttons); teal bundle line + note; team size picker on the Booking tile, and Continue is disabled with "Pick your team size to continue" until chosen (`teamPicked`; old drafts with extras count as picked).
- `lib/i18n/intake.ts`: new EN/FR/ES lines. `lib/bundle-savings.ts` (new): the −$X and −$Y/mo amounts. `app/globals.css`: new styles.
- Tests: `lib/bundle-savings.test.ts`, `tests/unit/p8-order-step1.test.ts` (new), `tests/unit/christmas-promo.test.ts` (updated to the live wording).

Choices made (nobody to ask):
- The 10% bundle in `lib/pricing.ts` is Website + Booking only (D-032), so the bundle line shows only for that pair, with "2 products". Other pairs (with AI) get no bundle line because the quote gives no bundle discount there.
- Extra team member price shown comes from `lib/pricing.ts` ($50 setup, $10/mo), not typed into the copy.
- Step 3's free-text code field was removed along with the buttons ("summary only").
- Team size shows total people (1 included + extras); the first "+" click picks "1 team member".

Left: look at it on a phone at 380 px (no browser check was run). Notion sync skipped (see STATUS). No deploy.
