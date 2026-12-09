# r115b Home hero: Open/Closed sign flips, the dog comes alive
- From: owner, terminal, 2026-12-09:
> where we say "closed," can this flip between "open" and "closed" every few seconds? Then on the right side, there is an image where it says "dog." Maybe a dog can walk and eat or something like that. I just want some sort of animation there so it's more interactive.

## Steps
- [ ] 1. Hero shop sign: flips between "Open" and "Closed" (FR "Ouvert"/"Fermé") every ~4 s with a short 3D card-flip (rotateY, ~500 ms, ease-out). Keep its current position/size/colours (Open can use the same amber card). Respect `prefers-reduced-motion` (static "Closed", no flip). Screen readers: decorative (aria-hidden), no announcement loop.
- [ ] 2. A small flat-style dog (SVG, same palette as the shelves/bowl) walks in from the right edge of the shop illustration to the DOG bowl (~3 s), eats (head bobs, a few kibble pieces disappear, ~3 s), wags tail, then walks off left; loop every ~12–15 s. CSS/SVG transform-only animation (no layout thrash, no new libraries), paused when the hero is off-screen (IntersectionObserver) and static (dog sitting by the bowl) for reduced motion. Must look fine at 1440, 1366 and 390 px.
- [ ] 3. Tests for the sign timing helper and reduced-motion fallbacks; `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

## Rules
- Home hero illustration only. No copy changes except the sign words (EN+FR). No deploy. Budget: stop and write Result if you near the $2 cap.
