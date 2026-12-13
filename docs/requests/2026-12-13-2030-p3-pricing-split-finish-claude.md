# P3 · Finish the pricing split (continues P2)
- From: owner (terminal, 13 Dec 2026). D-030 + D-031 (answered: Booking $50/mo + $10/mo per extra staff, setup $400, 500 texts). Read the `## Result` of docs/requests/2026-12-13-2000-p2-pricing-split-claude.md first: steps 1 (part), 3 (colours), 4, 5 are done.

## Steps
- [ ] 1. `lib/pricing.ts`: `BOOKING_MONTHLY = 50`, extra staff monthly $10 (setup for an extra staff unchanged unless it is part of the booking setup logic; say what you chose). "Website + Booking" is no longer its own price: it is Website ($400 + $40) + Booking ($400 + $50) = $800 + $90, then the code, then −10% for 2+ products (multiply: code first, then 10%). Same for any mix incl. AI Receptionist (AI prices unchanged; its setup is the AI product's own setup — remove the old "+$1,300 with website" special case if it conflicts, and state the new totals). `computeQuote`, Stripe line items, Retell/AI knowledge text, SMS/home "from $X/mo" wording (use the true lowest: Website with 60% = $16/mo) and the /leads price data all read these numbers. Booking alone is an orderable public plan. Tests.
- [ ] 2. Start My Order: tick boxes for Custom Website, Booking system, AI Receptionist (any mix, at least one). Live summary: each product's setup + monthly, the code line, "Bundle: extra 10% off" when 2+ ticked, total today and monthly after. Extra staff picker when Booking is ticked. Checkout works for every mix in test mode. Phone 390 px first. EN + FR. Tests.
- [ ] 3. `/pricing`: three product cards (Website, Booking, AI) with the amber 50% row and teal 60% row already styled, plus one "Website + Booking" example card showing the 10% saving. Remove the old combined plan card. EN + FR. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result` with the price table you implemented.

## Rules
- No deploy, no migration. Stop at the $2 cap with an honest Result.
