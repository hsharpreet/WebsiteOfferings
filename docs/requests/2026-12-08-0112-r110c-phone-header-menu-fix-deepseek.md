# r110c Fix: phone header — Menu button pushed off screen (deepseek)
- From: HQ review on the test site at 390 px, 2026-12-08 01:12 UTC (after r110b; the offer line now shows).
- **Bug:** at 390 px wide the header holds logo (20–181), "Language" (193–287), "Start my order" (295–382, wrapped onto 3 lines) and the **"Menu" button at 390–466 — off screen**, so phone visitors cannot open the menu.
- **Target (demo 3 on a phone, https://demo3.truagenticai.com at 390 px):** logo, one short amber "Build" button, and "Menu". Language switch and the full "Start my order" go inside the full-screen phone menu.

## Steps
- [ ] 1. Below the phone breakpoint: hide the header language switch (show it inside the phone menu instead), shorten the order button to a one-line label (EN "Build" / FR "Créer", or keep "Start" if it fits on one line), always show "Menu" within the screen. Check 320, 360, 390 and 430 px: nothing off screen, no text wrapping in header buttons.
- [ ] 2. Add a Playwright check (or unit test on the header markup/CSS) that at 390 px every header control is inside the viewport.
- [ ] 3. Quick look that the footer is fully visible at 390 px (after r110b).
- [ ] 4. `npx tsc --noEmit`, `npm run lint`, `npm test`, `npm run build`. Write `## Result`.

## Rules
- Only this fix. Any new text in EN + FR (ES gets English, WEB-135). No deploy (HQ deploys).
