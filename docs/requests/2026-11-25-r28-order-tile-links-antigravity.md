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
- [ ] Selecting a tile does not change any tile's size or position (measure bounding boxes before/after in a headless check).
- [ ] One set of links visible at a time, under the selected tile.
- [ ] Screenshots at 380 and 1280 px, light and dark, EN + one other language, in `docs/test-reports/2026-11-25-tile-links/`.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Append `## Result` with files changed, screenshot paths and how it was checked.
