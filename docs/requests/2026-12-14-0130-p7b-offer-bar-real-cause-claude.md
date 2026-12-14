# P7b · Offer bar still wraps on desktop: real cause found by HQ (owner is looking at it now)
- From: owner (Telegram, 14 Dec 01:25 UTC): "I'm on the test website and it still have offer split in 2 lines for no reason".
- HQ measured in a browser: at 768–1920 px the bar's <p class="ah-offer-line"> is 521 px wide and wraps to 2 lines. Cause: `.ah p { text-wrap: pretty; max-width: 62ch; }` (specificity 0,1,1) beats `.ah-offer-line { white-space: nowrap }` (0,1,0): max-width caps the width and `text-wrap: pretty` turns wrapping back on.

## How to work
- Files: Read / Grep / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Steps
- [ ] 1. In app/styles/after-hours/base.css make the offer bar win: `.ah .ah-offer-line, .ah-offer .ah-offer-line { max-width: none; text-wrap: nowrap; white-space: nowrap; }` (and the same `text-wrap: nowrap` on `.ah-offer-line a`). Add/extend the CSS unit test (tests/unit/r114-polish.test.ts) to assert max-width none + nowrap. Run tsc, lint, vitest, build. Tick; `## Result`. No deploy. Keep it small.
