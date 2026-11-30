# Run 84 (Antigravity): "Follows you" demo — an object that turns toward your finger/mouse
- From: HQ (owner Tg 882–884: "you can decide on the next steps"; HQ picked this as the best next website win).
- Agent: frontend-dev + media (local, $0)

## Read first
`docs/research/2026-11-30-scroll-animated-sites.md` (HQ verdict: approach B), the r82 ScrollFilm work (`components/site/ScrollFilm.tsx`, `lib/site/scroll-film.ts`, `scripts/scroll-film-frames.mjs`, `/s/northline-film`), CLAUDE.md.

## Build
1. Frames: in Blender on this laptop (as in r82), render a **turntable** of one on-brand object — the brass-and-leather barber chair from r82, or a classic straight razor / clipper — rotating smoothly from −60° to +60° around its vertical axis, 49 frames, studio light, Bookfront ink/brass palette, transparent or matching dark background. No faces, no logos. Phone set (≈540 px) and desktop set (≈1000 px), WebP; phone total ≤ 1.2 MB, desktop ≤ 2.5 MB.
2. A reusable `FollowsYou` client component: picks the frame from pointer X on desktop (smoothed with requestAnimationFrame), and from touch-drag on phones plus a gentle idle sway when untouched; also reacts to scroll position as a fallback. Poster first, preload, DPR cap 2, `prefers-reduced-motion`/saveData → single still, canvas `aria-hidden`, real text in HTML. Reuse ScrollFilm helpers where possible; no new dependency.
3. Place it as the hero object on `/s/northline-film` (below or beside the existing film) or as a small section on `/demos` card preview — pick what reads best; keep `/s/northline` untouched.
4. Unit tests for pointer→frame mapping, smoothing and reduced motion.

## Check
lint, typecheck, test, build; browser at 390 and 1280 px (drag/move works, no sideways scroll); screenshots to `docs/test-reports/follows-you/` (< 1 MB each). Card WEB-101 in Review, STATUS + Result updated. HQ deploys to TEST.

## Result
