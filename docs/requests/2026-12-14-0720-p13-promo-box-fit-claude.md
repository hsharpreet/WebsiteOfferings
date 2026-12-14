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
- [x] 1. Promo box: input and Apply on one row that fits the card (input flex:1, min-width:0; button auto width), or stacked below 360 px card width; the CHRISTMAS60 switch button full card width with wrapping text; nothing wider than the card (box-sizing, max-width:100%). One status line only: "✓ CHRISTMAS50 applied: 50% off setup and your first 12 monthly payments" in readable green (AA contrast). Pre-filled code shown as real input text (normal colour). Fix the bundle box wording (point 5). EN + FR. Test for the single status line. tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## Result
- **Changed:** `app/globals.css` (code box is a one-column grid, `box-sizing`/`max-width:100%`, input `flex:1 1 8rem; min-width:0`, Apply auto width and wraps below the input only when the card is very narrow; CHRISTMAS60 switch button full width with wrapping text; applied text darker green `#14532d` for AA; pre-filled input now uses normal text colour, only the border turns green). `components/intake/IntakeForm.tsx` (one status line: "✓ CHRISTMAS50 applied: 50% off setup and your first 12 monthly payments"; CHRISTMAS60 gets the same shape). `lib/i18n/intake.ts` (bundle line now "−$40 setup, −$4.50/mo", EN/FR/ES). Tests: new `tests/unit/p13-promo-box.test.ts`; updated `tests/unit/p8-order-step1.test.ts`.
- **Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (121 files, 1319 tests) and `npm run build` all pass. No browser check at 1280/390 px was possible (shell limited to those four commands).
- **Left:** HQ to eyeball the box at 1280 px and 390 px. Dark-mode applied text stays `#86efac`. Notion sync skipped (no sync run in this unattended session). No deploy.
