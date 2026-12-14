# P23 · Home hero pill "Websites from $20/mo, cancel anytime" on ONE line
- From: owner (Telegram 14 Dec 17:53 UTC), word for word: "we have written highlighted website start from $20 per month cancel anytime. I want it to be in one line. If you suggest we can reduce the text overall and maybe the size. Size is fine with me. Highlight is looking great, but the overall highlight looks weird because it takes a weird space and the text is not uniform throughout the area."
- Result: see `## Result` at the bottom of this file.
- Also confirm P22 order: [menu items] [Language] [Start my order]; Start my order stays at the far right.

## Steps
- [x] 1. Shorten to "From $20/mo · cancel anytime" (FR "Dès 20 $/mois · annulable en tout temps", ES equivalent), keep the same pill colours and font size, `white-space: nowrap`, `display:inline-flex`, width fits the text (no stretched/odd padding). Must be one line at 320, 375, 768, 1280, 1920; at 320 the font may step down ~1px if needed. Update tests; tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result
- Copy: pill now "From $20/mo · cancel anytime" (FR "Dès 20 $/mois · annulable en tout temps", ES "Desde 20 $/mes · cancele cuando quiera") in `lib/i18n/pages.ts`; test updated in `lib/i18n/pricing-table.test.ts`.
- CSS (`.ah-from-pill` in `app/styles/after-hours/home.css`): inline-flex, width fit-content, nowrap, same colours/size; at ≤340px font 0.9em, tighter padding.
- P22 order confirmed in `PortalNav.tsx` markup: menu items, Language, Start my order (last, far right).
- Checked: tsc clean, lint 0 errors, vitest 1,343 passed, build green. Not eyeballed in a browser at 320/375/768/1280/1920. Not deployed.
- Notion sync skipped: not run in this unattended session.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.
