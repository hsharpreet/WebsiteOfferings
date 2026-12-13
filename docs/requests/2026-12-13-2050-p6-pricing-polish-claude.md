# P6 · Pricing polish after HQ's test-site check (13 Dec, after P5)
- From: HQ review of bookfront-test at 390 px, 13 Dec 2026. P5 is verified (1284 tests); these are leftovers.

## How to work
- Files: Read / Grep / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`, `npx playwright test -c playwright.smoke.config.ts` (exactly).

## Steps
- [ ] 1. Start My Order (/request) step 1: the Booking tile's badge says "CUSTOM WEBSITE + BOOKING" and its text says "Your website, plus clients book online" but its price is Booking alone ($400 + $50). Rename the badge to "BOOKING SYSTEM" (FR too) and the line to "Clients book online and get text reminders. On its own or with a website." (match /pricing). Same check on any tile/card that still says "Website + Booking" for a single product.
- [ ] 2. Offer banner at the very top: on a 375–390 px phone it wraps to 3 lines. Owner wants ONE line. On phones show a short version (e.g. "CHRISTMAS: 50% OFF MONTHLY · 60% OFF YEAR · ENDS DEC 31"), smaller letter spacing if needed, still capitals; full text on wider screens. EN + FR. No horizontal overflow.
- [ ] 3. `tests/smoke/smoke.spec.ts` /pricing check still looks for a card named "Custom Website + Booking" (gone since P3). Update it to the current card names ("Custom Website", "Booking system") without weakening it. Run tsc, lint, vitest, build. Tick; `## Result`. No deploy.
