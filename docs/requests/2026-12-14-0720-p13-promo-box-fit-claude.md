# P13 · /request "Your plan" promo-code box overflows (HQ check of P12 at 1280 px)
- From: HQ browser check of bookfront-test, 14 Dec 2026 07:15 UTC. Owner's ask (P12 step 5): code box on the right side, CHRISTMAS50 already applied, "CHRISTMAS60 is also available" right under it.

## What is wrong (seen at 1280 px; also check 390 px)
1. The Apply button sits OUTSIDE the summary card (to the right of its edge); the input + button do not fit the column.
2. The "Prepay the year instead: CHRISTMAS60 …" button also runs past the card's right edge.
3. The applied text is duplicated and low-contrast: "CHRISTMAS50 applied ✓ CHRISTMAS50 applied: 50% off setup and your first 12 monthly payments" in faint green, partly clipped.
4. The pre-filled code in the input looks like placeholder text (greyed).
5. Under the tiles, the teal bundle box says "−$40 (and −$4.50/mo)" while the summary says "Bundle … −$44.50" (today = setup + first month). Make them say the same thing: "−$40 setup, −$4.50/mo".

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Steps
- [ ] 1. Promo box: input and Apply on one row that fits the card (input flex:1, min-width:0; button auto width), or stacked below 360 px card width; the CHRISTMAS60 switch button full card width with wrapping text; nothing wider than the card (box-sizing, max-width:100%). One status line only: "✓ CHRISTMAS50 applied: 50% off setup and your first 12 monthly payments" in readable green (AA contrast). Pre-filled code shown as real input text (normal colour). Fix the bundle box wording (point 5). EN + FR. Test for the single status line. tsc, lint, vitest, build. Tick; `## Result`. No deploy.
