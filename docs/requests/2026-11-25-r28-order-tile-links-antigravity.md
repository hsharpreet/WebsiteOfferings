# Run 28 (Antigravity): order step 1: show "What's included" / "See the demos" under the tile, not inside it

- From: owner, 2026-11-25.

## Owner's words (for the record)
> On step one of three during the checkout, there are small links that would appear that say "What's included" and "See the demos." What happens is the transition is so instant that it distorts the tiles that we have displayed. I'm thinking it can be outside the tile, at the bottom—outside the tile—so it can appear there rather than leaving it on the top, because it pushes the whole thing down. Let's keep it outside the box, directly under each tile. That's how it would happen: if I click, then it appears. If I click the other one, then the other one appears and the first one disappears.

## What HQ understood
On /request step 1 of 3 (`components/intake/IntakeForm.tsx`, styles in `app/globals.css`, text in `lib/i18n/intake.ts`), clicking a plan tile reveals the small links "What's included" and "See the demos" **inside the tile, at the top**. They appear instantly and push the tile content down, so the row of tiles jumps and looks distorted.

Change to:
- The links sit **outside the tile, directly under the tile that is selected**. The tile itself never changes size or shifts when selected.
- Click tile A: its links appear under A. Click tile B: B's links appear under B and A's disappear. Only one set visible at a time.
- The reveal is a short, smooth fade/slide (about 150–200 ms, ease-out), and the space under the tiles is reserved so the content below does not jump. Respect `prefers-reduced-motion` (no movement, instant).
- Works at 380 px (tiles stacked: links under the selected tile) and 1280 px (tiles in a row: links under the chosen column).

## Hard rules
- Same link targets and wording as today; any new or changed text in EN, FR and ES.
- Don't change prices, the CHRISTMAS logic, steps 2–3, or the tile animation from WEB-041 except where needed for this.
- Light (C) and dark (B) themes both checked. Don't deploy. Never print secrets.
- Card `WEB-074 Order step 1: tile links under the tile, one at a time` to Review.

## Done means
- [x] Selecting a tile does not change any tile's size or position (measure bounding boxes before/after in a headless check).
- [x] One set of links visible at a time, under the selected tile.
- [x] Screenshots at 380 and 1280 px, light and dark, EN + one other language, in `docs/test-reports/2026-11-25-tile-links/`.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Append `## Result` with files changed, screenshot paths and how it was checked.

## Result
- **Files changed:**
  - `components/intake/IntakeForm.tsx`: Moved the `"What's included"` / `"See the demos"` link bar (`.cfg-bar`) and the expandable `"What's included"` details panel (`.cfg-details`) outside `.cfg-tile` into dedicated `.cfg-bar-slot` and `.cfg-details-slot` containers directly beneath each tile inside `.cfg-cell`; added `.cfg-grid-plans` on the Step 1 plan grid. Kept the same link targets (`/demos#website`, `/demos#booking`, `/demos#ai` in a new tab) and existing EN/FR/ES copy. Inactive bars stay hidden, `aria-hidden`, and `inert` so only the selected tile's links are visible and interactive at a time.
  - `app/globals.css`: Added `.cfg-grid-plans` 3-row CSS subgrid at `>= 1000px` (equal-height tiles in row 1, reserved `.cfg-bar-slot` in row 2, `.cfg-details-slot` in row 3) and vertical flex stacking with reserved `.cfg-bar-slot` on mobile (`< 1000px`). Added 180 ms ease-out fade/slide (`cubic-bezier(0.22, 1, 0.36, 1)`) on `.cfg-bar` / `.cfg-bar.is-on`, instant (`transition: none !important; transform: none !important`) under `prefers-reduced-motion: reduce`, and tuned desktop link padding/size so EN/FR/ES stay single-line in both closed and open states.
  - `lib/intake-tiles.test.ts`: Added unit test verifying `.cfg-bar-slot` and `.cfg-details-slot` render outside `.cfg-tile` and preserve all three `/demos#*` targets.
  - `docs/BOARD.md`, `docs/STATUS.md`, `docs/requests/2026-11-25-r28-order-tile-links-antigravity.md`.
- **Checks run:**
  - `npm run lint`: 0 errors, 0 warnings.
  - `npm run typecheck`: clean (`next typegen && tsc --noEmit`).
  - `npm test`: 34 test files, 372/372 tests passed.
  - `npm run build`: green (50 static/dynamic routes).
  - Headless Chrome (CDP) check against production `next start` on `/request` across 10 viewport/theme/locale combinations (`1280×1050` and `380×844` × light C & dark B × EN/FR/ES) plus `prefers-reduced-motion: reduce`:
    - Bounding boxes of all 3 tiles and `.cfg-row-foot` before vs after clicking `basic`, `booking`, `ai`, and opening `"What's included"`: **0.00 px delta** across all 10 scenarios.
    - Bar height remained constant (`41.8 px` desktop, `42.5 px` mobile) even when French toggles to `"Masquer les détails"`.
    - Exactly 1 visible `.cfg-bar` at a time, outside `.cfg-tile`, directly below and flush with the selected tile; inactive bars hidden and `inert`; 0 px horizontal overflow.
    - `prefers-reduced-motion: reduce`: `transitionDuration: 0s`, `transform: none`.
- **Screenshots (`docs/test-reports/2026-11-25-tile-links/`):**
  - `desktop-1280-light-en-booking.png`
  - `desktop-1280-light-en-booking-details.png`
  - `desktop-1280-dark-en-ai.png`
  - `desktop-1280-light-fr-basic.png`
  - `desktop-1280-dark-fr-booking-details.png`
  - `mobile-380-light-en-booking.png`
  - `mobile-380-dark-en-basic.png`
  - `mobile-380-light-fr-booking.png`
  - `mobile-380-dark-fr-ai.png`
- **What's left:** Not deployed. Ready for owner visual review and deploy with the Review queue.
