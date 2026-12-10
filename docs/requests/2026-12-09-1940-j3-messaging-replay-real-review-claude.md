# J3 · WEB-138 step 4: texts replay uses the real review text
- From: HQ job list. Run after J1.

## Steps
- [x] 1. `/messaging` "How the texts work" replay (`lib/booking/texts-demo.ts`, `components/after-hours/TextsReplay.tsx`): build the after-visit text with the real J1 template (demo shop, demo review link `g.page/r/...` style), remove the "planned, not sent yet" label. EN + FR.
- [x] 2. Update tests. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- No deploy. Stop and write Result if near the $2 cap.

## Result
Done 2026-12-10. Not deployed.

**Changed**
- `lib/booking/texts-demo.ts`: the after-visit bubble now comes from `buildBookingText("review", …)`, with first name "Sam" and the made-up link `https://g.page/r/northline-demo/review`.
- `components/after-hours/TextsReplay.tsx`: "planned, not sent yet" label removed.
- `lib/i18n/pages.ts`: removed the old demo wording and label (EN, FR, ES). ES mirrors EN, as the real template does.
- `app/styles/after-hours/ai.css`: removed the unused `.ah-msg-note` style.
- `tests/unit/r114-polish.test.ts`: checks the EN and FR bubble matches the real template and the label is gone.

**Checked:** `tsc --noEmit`, lint, vitest (1142 passed), `npm run build`. Not checked by eye in a browser.

**Left:** WEB-138 step 3 (the scheduler that sends the review text) is not built. Without the label, `/messaging` reads as if the text already goes out, so build step 3 before this page goes to production, or accept that gap.
