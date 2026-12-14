# P23 · Home hero pill "Websites from $20/mo, cancel anytime" on ONE line
- From: owner (Telegram 14 Dec 17:53 UTC), word for word: "we have written highlighted website start from $20 per month cancel anytime. I want it to be in one line. If you suggest we can reduce the text overall and maybe the size. Size is fine with me. Highlight is looking great, but the overall highlight looks weird because it takes a weird space and the text is not uniform throughout the area."
- Also confirm P22 order: [menu items] [Language] [Start my order]; Start my order stays at the far right.

## Steps
- [ ] 1. Shorten to "From $20/mo · cancel anytime" (FR "Dès 20 $/mois · annulable en tout temps", ES equivalent), keep the same pill colours and font size, `white-space: nowrap`, `display:inline-flex`, width fits the text (no stretched/odd padding). Must be one line at 320, 375, 768, 1280, 1920; at 320 the font may step down ~1px if needed. Update tests; tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.
