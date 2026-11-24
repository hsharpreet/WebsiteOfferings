# WEB-041: High-quality tile selection animation on Start my order (step 2)
- From: owner via terminal, 2026-11-23 (dictated; HQ restated below)

## What HQ understood
The 3 tiles built in WEB-039 work, but the expand-on-click animation looks cheap. The owner wants a polished,
high-quality interaction, researched from good design practice, not invented from scratch.
The owner's idea, a suggestion and **not a must**: when a tile is tapped, it moves to the first position, the
other two tiles collapse or tuck behind it, and its details ("What's included", demos) appear **to the right**
instead of below. Tapping another tile, say tile 2, makes it move to first place with the others tucked behind,
and its details show on the right. There must be an obvious way back to all three tiles.

## Do
1. Use the design skills before coding: `impeccable` (critique the current step 2), `choreograph` (several
   elements moving together), `emil-design-eng` / `animate` (curves, durations, interruptibility).
   Write the chosen design and why into `docs/specs/start-order-3-tiles.md` under "## WEB-041 animation".
2. Desktop: the tapped tile moves to first place, the others stack behind it, and details slide in on the right
   (shared-layout / FLIP style, about 300–450 ms, ease-out, interruptible). Phone (380 px): find the best
   equivalent (e.g. the selected tile on top, others shrink into a small row of chips, details below).
3. Respect `prefers-reduced-motion` (crossfade only). No layout jump, no horizontal scroll at 380 px.
   Keyboard and screen reader still work.
4. Keep everything WEB-039 does (prices, add-on checkboxes under the tiles, Custom box). Don't touch Stripe or
   any AI receptionist prices (owner hold, D-006).
5. Lint, typecheck and tests. If a browser is available, record a short screen capture or screenshots at 1280 px
   and 380 px into `docs/test-reports/`.
Don't deploy. In the Result, say how the owner sees it (`npm run dev` → http://localhost:3000/request, step 2).

## Result
- Built the stage layout + FLIP animation (spec: "## WEB-041 animation"). Files: `components/intake/IntakeForm.tsx`, `app/globals.css`, `lib/i18n/intake.ts`, `docs/specs/start-order-3-tiles.md`.
- Checked: `tsc --noEmit` clean, lint 0 errors (1 old img warning), 234 tests pass.
- NOT checked in a browser: the Playwright tool was denied in this unattended run, and `npm run dev` exited with an error in the background (not investigated). No screenshots in `docs/test-reports/`. The design skills were not invoked as tools; I applied their rules from the brief.
- Choices: tucked tiles show the name only; the way back is the "← All plans" button or tapping the selected tile.
- See it: `npm run dev`, then http://localhost:3000/request, step 2, at 1280 px and 380 px. Check the chips and the details height on laptop.
- Left: browser check at both widths; a Playwright test. Prices/Stripe untouched (D-006).
