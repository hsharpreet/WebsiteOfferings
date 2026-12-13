# P2 · Pricing split: Website / Booking / AI as separate products, 10% bundle, clearer promo prices, one-line offer banner
- From: owner (terminal, 2026-12-13). Decision D-030 in docs/DECISIONS.md. Owner likes demo6 (home layout "below").
- Owner words: "The offer banner at the top … it's split into two lines … It needs to be one line, and the fonts can be a little bigger … capital letters … " / "How much is a custom website? How much is a booking system? How much is a custom website plus booking? I want to see those options on Start My Order" / "the 60% off is just sitting there … it could have a different color altogether, including the dollar price and the line '60% off prepaid year' … keep the color for 50% off (the $250) as is … apply it to the '50% off monthly' text as well" / "tick marks where we can click just website, just booking system, or if both are clicked, then it's going to show both pricing" / "whenever they combine two or more products, we're going to give them 10% additional discount".

## Steps
- [ ] 1. Prices (`lib/pricing.ts`, one source of truth): Custom Website $400 setup + $40/mo. New public product "Booking system" $400 setup + monthly `BOOKING_MONTHLY` (keep $80 for now; ONE constant, owner sets it after research P1), same texts/staff rules as the current booking-only internal plan. AI Receptionist unchanged. Bundle rule: 2+ products ticked → extra 10% off setup and monthly, applied AFTER the 50%/60% code (e.g. Website+Booking setup $800 → 50% → $400 → −10% → $360). Round to cents. Update Stripe line items/price calc and the quote tests. Retell knowledge base / AI wording and /leads PriceBox data must read the same numbers. Tests.
- [ ] 2. Start My Order: product ticks (Custom Website, Booking system, AI Receptionist) in any mix; the summary updates live: each product's setup + monthly, the code discount, "Bundle: extra 10% off" line when 2+ ticked, total today and monthly after. Booking alone must be orderable. Keep the current order flow, consent and Stripe checkout working (test mode on TEST). Phone 390 px first. EN + FR. Tests.
- [ ] 3. /pricing: three product cards (Website, Booking, AI) + a "Website + Booking" combined example showing the 10%. Price colours: regular price struck through; the 50% price AND its "50% off monthly" label in the current light amber; the 60% price AND its "60% off prepaid year" label in a clearly different colour (e.g. teal/green), each as its own row so the three prices read as separate choices. Contrast AA. EN + FR.
- [ ] 4. Offer banner: always one line at 390 px and up (shorter copy if needed, e.g. "CHRISTMAS: 50% OFF MONTHLY OR 60% OFF THE YEAR · ENDS DEC 31"), font a little bigger, uppercase allowed. No wrap, no sideways scroll.
- [ ] 5. Terms (`/terms`, EN + FR): add plain-English clause: "We choose the hosting, booking and software providers used to deliver your website and booking system, unless you ask in writing for a specific provider. We may change providers at any time without reducing what you receive." Mark in the Result that a lawyer should review it. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy, no migration. Do not touch the AI Receptionist prices. Keep CHRISTMAS50/60 behaviour. If the $2 cap is near, finish the current step, write Result with what's left.

## Result (unattended run, $2 cap)
**Done**
- Step 1 (part): `lib/pricing.ts`. Custom Website is now $400 + $40/mo. New `BOOKING_MONTHLY = 80` (one constant), `PRODUCT_PRICES`, `BUNDLE_EXTRA_OFF_PERCENT = 10` and `quoteProducts(ids, codePercent)`: code first, then 10% for 2+ products, cent-rounded (Website+Booking $800 → $400 → $360). AI prices untouched. Existing tests updated to the new Website numbers; new `quoteProducts` tests added (qa-tester).
- Step 3 (part): `/pricing` colours in `app/styles/after-hours/pricing.css`: the 50% price and its label stay amber; the 60% price and its "60% off prepaid year" label are teal (#5eead4, AA on the night background). Each already sits on its own row.
- Step 4: offer banner is one line (`base.css`, `portal.ts` EN/FR): nowrap, 12.5px phone / 14px desktop, uppercase, shorter copy ("Christmas: 50% off monthly · 60% off year" on phones). Not checked in a real browser at 390 px.
- Step 5: "Providers we use" clause added to `/terms` in EN, FR and ES (`lib/i18n/legal.ts`). **A lawyer should review this clause.**

**Left (not done, cap)**
- Step 1: the existing Website + Booking plan is still $1,000 + $130 in `computeQuote`/Stripe. It is not yet the sum of the two products ($800 + $120, then the 10%). Booking alone is not an orderable plan. Stripe line items, Retell knowledge base and /leads PriceBox still read the old plan numbers. The Stripe price IDs for the new $400/$40 Website need updating (no deploy done).
- Step 2: Start My Order product tick boxes and the live summary.
- Step 3: the three product cards plus the "Website + Booking" example on `/pricing`.

**Notes for the owner**
- With Website $40/mo, "Websites from $20/mo" now computes as $16/mo (60% off) in the SMS text and Home copy. Decide whether to keep that wording.
- AI setup with a website still adds the old $1,300, so Website + AI setup shows $1,700 now, not $1,800. I did not touch AI prices.
- D-031 (booking monthly $35/$50/$80) is still open; `BOOKING_MONTHLY` is the only place to change.
