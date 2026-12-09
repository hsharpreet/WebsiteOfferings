# r115b Home hero: Open/Closed sign flips, the dog comes alive
- From: owner, terminal, 2026-12-09:
> where we say "closed," can this flip between "open" and "closed" every few seconds? Then on the right side, there is an image where it says "dog." Maybe a dog can walk and eat or something like that. I just want some sort of animation there so it's more interactive.

## Steps
- [x] 1. Hero shop sign: flips between "Open" and "Closed" (FR "Ouvert"/"Fermé") every ~4 s with a short 3D card-flip (rotateY, ~500 ms, ease-out). Keep its current position/size/colours (Open can use the same amber card). Respect `prefers-reduced-motion` (static "Closed", no flip). Screen readers: decorative (aria-hidden), no announcement loop.
- [ ] 2. A small flat-style dog (SVG, same palette as the shelves/bowl) walks in from the right edge of the shop illustration to the DOG bowl (~3 s), eats (head bobs, a few kibble pieces disappear, ~3 s), wags tail, then walks off left; loop every ~12–15 s. CSS/SVG transform-only animation (no layout thrash, no new libraries), paused when the hero is off-screen (IntersectionObserver) and static (dog sitting by the bowl) for reduced motion. Must look fine at 1440, 1366 and 390 px.
- [x] 3. Tests for the sign timing helper and reduced-motion fallbacks; `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- Home hero illustration only. No copy changes except the sign words (EN+FR). No deploy. Budget: stop and write Result if you near the $2 cap.

## Result (2026-12-09, unattended, Claude)
Built (`WEB-140`, Review). Step 2 stays unticked only because nobody has seen it in a browser.

**Changed**
- `components/after-hours/HeroSign.tsx`, `lib/motion/shop-sign.ts`: sign flips Closed/Open every 4 s (500 ms rotateY); still "Closed" with reduced motion; aria-hidden.
- `components/after-hours/HeroDog.tsx`: SVG dog over the shop art. 14 s loop: walk in, eat (3 kibble pieces go), wag, walk off left. Pauses off-screen; sits by the bowl with reduced motion.
- `app/styles/after-hours/home.css`, `components/portal/HomeView.tsx`, `lib/i18n/pages.ts` (`signOpen`: Open / Ouvert; the ES block says "Open", like its "Closed").
- `tests/unit/hero-life.test.ts` (+6 tests).

**Choices made**
- On phones the shop picture is now aligned to its right edge, so the bowl and dog are not cut off.
- No subagents or qa-tester run, to stay under the $2 cap.

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1115 passed), `npm run build`: all pass.

**Not checked:** the look and motion at 1440, 1366 and 390 px. Browser tools need approval, which this session can't give. (A local server start on port 3115 also failed: the port was already in use.)

**Left:** check by eye at those three widths, then deploy to TEST. No deploy done.

## Result: second run (2026-12-09, unattended, Claude)
- No code changes; the work above was already in place.
- Re-checked: `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1115 passed). Build not re-run.
- Tried a Playwright screenshot script at 1440, 1366 and 390 px; it was auto-denied (needs approval). The local server started for it was stopped.
- Left: look at the hero at those three widths (`npm run dev`), then deploy to TEST. `WEB-140` stays in Review.
