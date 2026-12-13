# P6 · Pricing polish after HQ's test-site check (13 Dec, after P5)
- From: HQ review of bookfront-test at 390 px, 13 Dec 2026. P5 is verified (1284 tests); these are leftovers.

## How to work
- Files: Read / Grep / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`, `npx playwright test -c playwright.smoke.config.ts` (exactly).

## Steps
- [ ] 1. Start My Order (/request) step 1: the Booking tile's badge says "CUSTOM WEBSITE + BOOKING" and its text says "Your website, plus clients book online" but its price is Booking alone ($400 + $50). Rename the badge to "BOOKING SYSTEM" (FR too) and the line to "Clients book online and get text reminders. On its own or with a website." (match /pricing). Same check on any tile/card that still says "Website + Booking" for a single product.
- [ ] 2. Offer banner at the very top: on a 375–390 px phone it wraps to 3 lines. Owner wants ONE line. On phones show a short version (e.g. "CHRISTMAS: 50% OFF MONTHLY · 60% OFF YEAR · ENDS DEC 31"), smaller letter spacing if needed, still capitals; full text on wider screens. EN + FR. No horizontal overflow.
- [ ] 3. `tests/smoke/smoke.spec.ts` /pricing check still looks for a card named "Custom Website + Booking" (gone since P3). Update it to the current card names ("Custom Website", "Booking system") without weakening it. Run tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result (13 Dec, Claude, unattended)
All three steps done in code (ticked): 1 [x], 2 [x], 3 [x]. Not deployed.
- **Step 1:** `lib/i18n/intake.ts`: Booking tile badge is now "Booking system" / "Système de réservation" / "Sistema de reservas" (ES done too); line is "Clients book online and get text reminders. On its own or with a website." (FR + ES matching /pricing). Other "Website + Booking" strings (`what-you-get.ts`, `pages.ts` combined-plan titles) describe the combined plan or a bundle, not a single product, so I left them.
- **Step 2:** `lib/i18n/portal.ts` phone line is now "Christmas: 50% off monthly · 60% off year · ends Dec 31" (FR: "Noël : 50 % mensuel · 60 % l'année · fin 31 déc."), still capitals via CSS. `app/styles/after-hours/base.css`: under 480 px the banner is 10px with no letter spacing, nowrap (it was already nowrap with ellipsis). Full text from 720 px up.
- **Step 3:** `tests/smoke/smoke.spec.ts` now expects "Custom Website" and "Booking system" cards.
- **Checks:** tsc clean, lint clean, vitest 1,284/1,284, build OK. **Smoke NOT verified:** `playwright.smoke.config.ts` failed all 22 with ERR_CONNECTION_REFUSED (no server on :3000; I could not start one with the allowed commands).
- **Left for HQ:** run smoke with the app up, and eyeball the banner at 375 and 390 px (the 10px size is my estimate for 54 characters; if it still clips, shorten to "CHRISTMAS: 50% / 60% OFF · ENDS DEC 31").
