# P21 · Home hero: small Christmas tree + tiny snowflakes in the shop window; phone to the laptop's bottom-right
- From: owner (Telegram 14 Dec 17:36 UTC), word for word: "if I go to the front page where we see the dog moving around on the homepage, I love that animation ... our website could have something related to weather or a season. Right now it's the winter season, it can show snowflakes or something and a Christmas tree because it's coming, so I think that would be nice to see where we have the empty space. And we can move the mobile phone to the right bottom side of the laptop. So let's keep it there and the left side will become empty ... It just need to be minimalistic, some sort of animation but not a huge one. Christmas tree could have some lights and the snowflakes can just shine and that could be tiny ones."
- Owner 17:38 UTC: "Yes, that's great. Let's do that now" (after P19/P20, last Bookfront item).

## Steps
- [ ] 1. In the hero shop-window scene (laptop with Paws & Pantry): add a small flat-style SVG Christmas tree in the empty LEFT part of the window (same illustration style and palette as the shelves/dog), with 6–10 small lights that twinkle softly (opacity/brightness pulse, staggered, 2–4 s). Add 12–20 tiny snowflakes drifting slowly down INSIDE the window only (clipped to it), a little shimmer. CSS keyframes only, transform/opacity (no layout animation), no JS loop. prefers-reduced-motion: show tree + a few still flakes, no motion.
- [ ] 2. Season switch: shown only from Dec 1 to Jan 6 (America/Edmonton date), via a small `lib/season.ts` helper (unit-tested), so other seasons can be added later. Outside that window the scene is as today.
- [ ] 3. Move the phone (Royal Fades booking demo) to overlap the laptop's BOTTOM-RIGHT corner; the "Try the booking demo" link moves with it. Must not cover the dog. Check 1280, 1440, 1920; on phones (where the phone is hidden) the tree/snow still show inside the window.
- [ ] 4. HQ found on test (P19): at 900 px wide the header wraps: "How it works" and "Contact us" break onto 2 lines and the chevron detaches. Fix: menu items never wrap (white-space:nowrap), and switch to the Menu button below the width where all items fit on one line (likely ~1100 px). Check 900, 1024, 1100, 1280.
- [ ] 5. Tests; tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`.
