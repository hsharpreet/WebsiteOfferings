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

Home trust line now says Canada, in all three languages. Not deployed.

- `lib/i18n/pages.ts`: EN "Proudly Canadian · website live in 5 to 10 business days · 7-day full refund"; FR "Fièrement canadien · …"; ES "Orgullosamente canadiense · …". Days and refund wording unchanged.
- `components/portal/HomeView.tsx` already prints `h.trust`. No component edit.
- Offer bar (`lib/i18n/portal.ts` `builtIn`) already said the same phrase and was left as is. At 380 px that label is `display: none`, so the words show once, on the trust line. At 1280 px both show, with the nav and headline between them (about 400 px). Not stacked.
- Laval footer (10 Rue D'Edimbourg), time zones, and demo shops were not edited.
- Test: `lib/i18n/copy-consistency.test.ts` (two new cases).
- Checks: `npm run lint` 0, `npm run typecheck` clean, `npm test` 708/708 (68 files), `npm run build` green (69 routes + Proxy).
- Browser: localhost home at 380×812, EN/FR/ES, overflow 0 px. ES wraps to three lines inside the column. Shot: `docs/test-reports/2026-11-29-r69/home-trust-es-380.png`. Desktop 1280 px EN also overflow 0.
- Left: HQ deploys. The AI receptionist line ("Bookfront is a proudly Canadian business") was not in this run. The home page title still says "Alberta shops".

**HQ review (2026-11-29): PASS.** HQ re-ran: 708/708 tests, lint ok, typecheck ok; EN/FR/ES lines checked in code. Home page title "Alberta shops" left as is on purpose (owner: leads are local). Waiting for TEST + live deploy (server login approval).
