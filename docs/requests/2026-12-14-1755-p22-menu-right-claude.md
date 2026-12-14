# P22 · Header: menu items move right, a bit tighter
- From: owner (Telegram 14 Dec 17:51 UTC), word for word: "You see all the menu items—now we have four of them: Plans, Pricing, How it Works, and Contact Us. Can we move everything to the right with some spacing, but not as much as we already have right now?"

## Steps
- [x] 1. Desktop header (≥1100 px): logo stays left; the four menu items sit on the right, just before Language + Start my order, as one group (e.g. nav margin-left:auto). Gap between menu items reduced (~roughly 2/3 of today's), with a slightly larger gap between "Contact us" and the Language button. Same font/sizes. Check 1100, 1280, 1440, 1920 all on one line. Update any test asserting the layout; tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Result
- Changed `app/styles/after-hours/base.css` (second ≥1100px `.ah-nav` rule): `margin-left:auto`, gap `clamp(24px,3.4vw,56px)` → `clamp(16px,2.3vw,38px)` (~2/3), plus `margin-right:clamp(22px,2.2vw,40px)` so Contact us sits a bit further from Language + Start my order. Font sizes unchanged; logo stays left.
- Added a test in `tests/unit/phone-header-fit.test.ts`.
- Checked: tsc, lint (0 errors), vitest 1343 passed, build OK. NOT checked in a browser at 1100/1280/1440/1920 (no browser use allowed). By arithmetic the nav group is narrower than before at 1100 (gaps shrink more than the margin adds), so one line should hold. Please eyeball it.
- Not deployed. No decisions needed.
