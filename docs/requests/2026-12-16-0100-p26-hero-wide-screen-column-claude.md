# P26 · Home hero on big screens: the text column is too narrow
- From: HQ (found 15 Dec while checking P25 at 1920×900; also on live bookfront.ca). Owner asked (Tg 2273) to take on all tasks one by one; HQ proposed this one in Tg 2281.
- Seen at 1920 px (screenshot _HQ/private/shots/bowl3-1920.png): the hero's left column is only ~220 px wide (h1 380–603 px), so "Bookings while you sleep." wraps to 3 lines, the lead text to 4 lines, "Get an AI receptionist" to 2 lines, and the "From $20/mo · cancel anytime" pill runs right up against the laptop scene (pill ends at 663 px, scene starts at 671 px). At 1280 it looks right.

## Steps
- [ ] 1. From 1400 px up, give the hero text column a sensible width (about 440–520 px, using clamp) so that at 1440, 1680 and 1920: the h1 is 2 lines ("Bookings / while you sleep."), both buttons stay on one line, the pill stays on one line with at least 24 px gap to the scene, and the laptop + phone scene scales to the remaining width without overflowing the page or covering the text. Keep 900–1399 px and mobile exactly as now (P21/P23b/P25 rules: menu breakpoint 1100, pill nowrap, dog and bowl clear of the phone; don't break the P25 test). Add a unit/CSS test if the repo tests layout constants. tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.
