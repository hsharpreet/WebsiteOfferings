# P10 · /demos page: 3 equal product tiles + combo, prices with their build, no underlines, AI animation, barber booking example
- From: owner, 13 Dec 2026. Word for word: docs/requests/2026-12-13-2330-owner-notes-pricing-order-home-demos.md (the "/demos" part). Do after P9. Component: components/portal/DemosView.tsx.
- Rules: no competitor names. EN + FR. Prices from lib/pricing.ts (CHRISTMAS50 price shown, regular struck through, same style as P9).

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`.

## Steps
- [x] 0. Leftovers from HQ check of P9 on test (390 px): (a) /request with Website + Booking and CHRISTMAS50 applied: there is NO separate bundle line; the 10% is folded into "Code CHRISTMAS50 applied −$489.50". Show the code line (50% only) and a separate teal "Bundle: 2 products, extra 10% off −$X" line (also for CHRISTMAS60 and no code). Add a test for exactly this case (Website + Booking + CHRISTMAS50: code line −$445, bundle line −$44.50, today $400.50). (b) Homepage codes section still shows a CHRISTMAS60 "60% off · prepaid year" box: remove it from the homepage (owner: do not show 50% and 60% together; 60% lives only on the order page button and Terms). EN + FR. Tests.
- [x] 1. Layout: Product 1 Custom Website · Product 2 Booking system (alone) · Product 3 Custom AI Receptionist — all three tiles the SAME size. Then a "Combo: Custom Website + Booking" section (what you get + example + price build: Website + Booking − 10% = total), sized like the animated custom-website block. Then the Custom design add-on with NO price ("quoted on request").
- [x] 2. Prices next to each product name, with how it's built (setup + monthly; combo broken into its two prices and the total).
- [x] 3. No underlines on titles/shop names/addresses in tiles (e.g. "Pet Supply Shop", "Paws & Pantry Pet Supply, Calgary, AB"). The whole tile is clickable; only "Open this example" is underlined. Keep visible focus styles for keyboard users.
- [x] 4. Product 3 picture: reuse the AI receptionist animation from /ai-receptionist (smaller text), playing by default; respect prefers-reduced-motion (show a still frame).
- [x] 5. Product 2 example: a barbershop booking demo based on the Royal Fades design. IMPORTANT: lib/clients/royal-fades.ts is a REAL prospect with the owner's real phone. Do NOT link /s/royal-fades publicly. Make a fictional copy (e.g. "Northside Fades Barbershop", Calgary, our demo phone/booking flow, no real person's number or name) and use that as the example, with what it comes with. Note in Result so HQ can ask the owner if he'd rather use the real one with the barber's OK. Tests, tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result
**Changed**
- Step 0a: `lib/bundle-savings.ts` (new `bundleTodaySavings`), `components/intake/IntakeForm.tsx` (summary + final quote: code line now excludes the bundle; separate teal "Bundle: 2 products, extra 10% off −$X" line), `lib/i18n/intake.ts` (`sum.bundleOff`, EN/FR/ES). Test in `lib/bundle-savings.test.ts`: Website + Booking + CHRISTMAS50 = code −$445, bundle −$44.50, today $400.50.
- Step 0b: `components/portal/HomeView.tsx` no longer shows the CHRISTMAS60 box. NOT touched: the Home mobile bar line (`pages.ts` home.mobileBarSub) still names CHRISTMAS60, and `pricing-table.test.ts` asserts it. HQ: ask the owner if that should go too.
- Steps 1-4: `components/portal/DemosView.tsx` rewritten; copy in new `lib/i18n/demos-p10.ts` (EN/FR/ES); CSS in `app/globals.css` (`.demo-trio` equal tiles, no underlines, focus ring, small AI call). Prices come from `quoteProducts` in `lib/pricing.ts`. Product 3 reuses `SampleCall` (auto-plays, reduced motion shows it all).
- Step 5: new fictional demo `lib/demo/northside-fades.ts` (Northside Fades Barbershop, Calgary, 555 phone, sample barber "Alex"), registered in `lib/site/get-site.ts`, linked from Product 2. `/s/royal-fades` is not linked from /demos.
- Tests: `tests/unit/demos-layout.test.ts` rewritten (order, equal tiles, no Royal Fades link/phone, struck prices, combo build, design add-on has no price, EN/FR/ES, CSS rules).

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (119 files, 1,309 tests), `npm run build`: all green. Not run in a browser.

**Left / for HQ**
- Eyeball /demos at 390 px and desktop (three equal tiles, AI call height, combo block) and /request totals.
- Owner decision: keep the fictional barbershop, or use the real Royal Fades with the barber's OK (not done; his real phone is in that file).
- The Product 2 price is the Booking product alone (`PRODUCT_PRICES.booking`); the Home mobile bar still mentions CHRISTMAS60 (see above).
- Notion sync skipped: unattended run near its $2 budget cap.
