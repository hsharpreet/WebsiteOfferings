# Run 69 (Antigravity): home trust line "Alberta-built" → "Proudly Canadian" (EN/FR/ES)
- From: owner on Telegram 2026-11-29 (msg 571), D-020 changed to B: "I love the wording… put it on our website and go live with it." Live deploy is approved for this change (HQ deploys).
- Agent: frontend-dev

## Do
1. Replace the home trust line "Alberta-built" with **"Proudly Canadian"** in `lib/i18n/pages.ts` (EN line ~89; FR ~474 → "Fièrement canadien"; ES ~857 → "Orgullosamente canadiense"), shown by `components/portal/HomeView.tsx`. If "Proudly Canadian" already appears elsewhere on the home page, make sure it isn't shown twice in a row; keep layout at 380 px.
2. Don't touch the Laval address, time zones, or local demo shops.
3. Update/add the string test. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Hard rules
- **No deploy** (HQ deploys). EN/FR/ES together. Nothing else changes.
- Update `docs/STATUS.md` and the Result below.

## Result
