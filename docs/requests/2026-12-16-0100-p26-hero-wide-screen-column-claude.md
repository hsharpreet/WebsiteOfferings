# P26 · Home hero on big screens: the text column is too narrow
- From: HQ (found 15 Dec while checking P25 at 1920×900; also on live bookfront.ca). Owner asked (Tg 2273) to take on all tasks one by one; HQ proposed this one in Tg 2281.
- Seen at 1920 px (screenshot _HQ/private/shots/bowl3-1920.png): the hero's left column is only ~220 px wide (h1 380–603 px), so "Bookings while you sleep." wraps to 3 lines, the lead text to 4 lines, "Get an AI receptionist" to 2 lines, and the "From $20/mo · cancel anytime" pill runs right up against the laptop scene (pill ends at 663 px, scene starts at 671 px). At 1280 it looks right.

## Steps
- [x] 1. From 1400 px up, give the hero text column a sensible width (about 440–520 px, using clamp) so that at 1440, 1680 and 1920: the h1 is 2 lines ("Bookings / while you sleep."), both buttons stay on one line, the pill stays on one line with at least 24 px gap to the scene, and the laptop + phone scene scales to the remaining width without overflowing the page or covering the text. Keep 900–1399 px and mobile exactly as now (P21/P23b/P25 rules: menu breakpoint 1100, pill nowrap, dog and bowl clear of the phone; don't break the P25 test). Add a unit/CSS test if the repo tests layout constants. tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Result
- Cause: from 1024 px the content is capped at 1160 px, and the centring inset is left padding inside the hero's 5fr column. At 1920 px that 380 px inset left about 230 px for text.
- Changed: `app/styles/after-hours/home.css` (from 1400 px the column is inset + `clamp(440px, 32vw, 500px)` + 32 px; the scene takes the rest) and new `lib/p26-hero-column.test.ts`. Below 1400 px nothing changes.
- Expected text width, worked out from the CSS: about 461 px at 1440, 500 px at 1680 and 1920; scene column about 604–643 px including its 24 px left padding.
- Checked: `npx tsc --noEmit` clean; `npm run lint` 0 errors (3 old warnings in `media/`); `npx vitest run` 1,415 passed (P25 test included); `npm run build` passed. A first combined shell command was refused by the permission check; the commands were then run one at a time.
- Left: **not looked at in a browser** (h1 on 2 lines, one-line buttons and pill, 24 px gap, scene fit). Check 1440, 1680 and 1920 px, then deploy. No deploy done. Small change, so no subagents or qa-tester.
