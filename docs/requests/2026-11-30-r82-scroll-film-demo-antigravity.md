# Run 82 (Antigravity): build the Scroll Film demo (D-022 = A)
- From: owner via Telegram 2026-11-30 (msg 834): "Let's go ahead with A, Scroll Film."
- Agent: frontend-dev (+ media for the frames)

## Read first
`docs/research/2026-11-30-scroll-animated-sites.md` (incl. the HQ verdict at the end — budgets, fallbacks, honesty rule), `prototypes/scroll-sequence/`, our demo system (`lib/demo/*`, `components/site/SignatureReveal.tsx`, the 5 `/s/<slug>` demos), CLAUDE.md (scope guard, dependency rule).

## Build
1. A reusable `ScrollFilm` client component: pinned section, `<canvas>` draws frame N from scroll progress (`motion/react` `useScroll`, already installed — no new dependency), damping with requestAnimationFrame, poster frame painted first (LCP), coarse-then-fine preloading (every 4th frame first), separate phone (≤ 767 px) and desktop frame sets, `devicePixelRatio` cap 2, `prefers-reduced-motion` and `saveData` → single still image and no frame downloads, canvas `aria-hidden` with the real headline/CTA in HTML above it, caption beats that fade in at set scroll points.
2. **Frames for one showcase demo — barbershop.** A 2–3 s slow camera move: dark stone counter, classic steel shears and a brass clipper under a warm spotlight that sweeps across and opens onto a leather barber chair (Bookfront ink/brass palette). Make it locally, $0, commercial-safe: preferred = Blender on this laptop if installed (procedural/simple models, studio light) rendered as an image sequence; else HQ will supply a clip later — in that case ship the component with clearly labelled placeholder frames generated with ffmpeg and a `scripts/scroll-film-frames.mjs` that turns any MP4 into the phone/desktop WebP sets (ffmpeg, ~60 frames, q≈72–78). No stock or third-party footage; no faces.
3. Put it on a demo page: either a new demo shop `/s/northline-film` cloned from Northline Barber with the ScrollFilm as its signature section, or a section on `/demos` labelled "Animated — custom on request". Pick the one that fits the current demo system best; say why.
4. Budgets: phone set ≤ 1.5 MB, desktop ≤ 3 MB, first frame ≤ 60 KB. Measure and report.

## Check
`npm run lint`, `npm run typecheck`, `npm test` (add a small unit test for the progress→frame mapping and the reduced-motion path), then the page at 390 and 1280 px in the browser (scrub smooth, no sideways scroll, reduced-motion shows the still). Screenshots to `docs/test-reports/scroll-film/` (under 1 MB each). Don't commit tool scratch files.

## Done means
Card WEB-099 "Scroll Film demo (D-022 A)" in Review, `docs/STATUS.md` + Result updated. HQ deploys to the TEST site after review.

## Result
