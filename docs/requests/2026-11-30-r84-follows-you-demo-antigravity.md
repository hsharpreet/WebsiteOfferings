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
Built the reusable "Follows you" turntable demo (`WEB-101`, D-022 B) locally at $0 with zero new npm dependencies.

### What changed
- **49-frame Blender 5.3 turntable (`public/demo/follows-you/{desktop,phone}/frame_001.webp` … `frame_049.webp`):**
  - Rendered locally in Blender 5.3 (Cycles OptiX, 100% procedural espresso-leather & brushed-brass vintage barber chair with hydraulic pedestal, footrest, armrests, headrest, and Bookfront ink/brass/wine studio lighting; rotates smoothly from −60° at frame 1 through 0° at frame 25 to +60° at frame 49; no faces, no logos, $0).
  - Compressed via ffmpeg `libwebp` (`preset photo`, `compression_level 6`):
    - **Phone set (`540×540`, 49 frames):** **0.59 MB** (`614,410 B`, centre poster `frame_025.webp` **9.2 KB**) — budget `<= 1.20 MB` (**PASS**).
    - **Desktop set (`1000×1000`, 49 frames):** **1.49 MB** (`1,558,820 B`, centre poster `frame_025.webp` **23.8 KB**) — budget `<= 2.50 MB` (**PASS**).
- **Reusable `FollowsYou` component & pure helpers:**
  - `lib/site/follows-you.ts` — pure pointer X→progress (`pointerClientXToProgress`), horizontal touch-drag delta (`dragDeltaToProgress`), gentle idle sway (`idleSwayProgress`), viewport scroll fallback (`scrollPositionToProgress`), angle readout (`progressToAngleDeg`), and centre-first coarse-then-fine preload order (`buildFollowsYouPreloadOrder`), reusing `lib/site/scroll-film.ts` clamping, frame indexing, nearest-loaded fallback, RAF damping, DPR cap, and reduced-motion/saveData gating.
  - `components/site/FollowsYou.tsx` — reusable client component with `<picture>` centre poster (`frame_025.webp`) painted first, desktop pointer X tracking smoothed with `requestAnimationFrame`, horizontal touch/pointer drag on phones (`touch-action: pan-y` so vertical scroll stays free) + gentle idle sway when untouched (paused off-screen via `IntersectionObserver`), scroll position fallback, DPR cap 2, `prefers-reduced-motion` / `saveData` / 2G single-still fallback with **zero** sequence downloads, and `<canvas aria-hidden="true">` paired with real semantic HTML copy and CTA.
- **Placement & caching:**
  - Placed directly below `ScrollFilm` on `/s/northline-film` (`components/site/BarberFilmScene.tsx`, EN/FR; stage first on phones right after the scroll film's closing chair shot, split 2-column on desktop). Why: keeps `/demos` fast (0 turntable frames downloaded on `/demos`), keeps `/s/northline` completely untouched, and creates a cohesive narrative payoff right after the scroll film lands on the barber chair.
  - Updated `/s/northline-film` card description on `/demos` in EN/FR/ES (`lib/i18n/portal.ts`).
  - Added `Cache-Control: public, max-age=31536000, immutable` for `/demo/follows-you/:path*` in `next.config.ts`.
- **Tests, screenshots & docs:**
  - `lib/site/follows-you.test.ts` (+9 unit tests covering pointer/drag/scroll→frame mapping, RAF smoothing, idle sway, centre-out preload order, reduced-motion/saveData gating, SSR still-mode render with zero `<canvas>`, and the 49-frame / 1.2 MB / 2.5 MB asset budgets).
  - `docs/test-reports/follows-you/` (7 screenshots, `167.9 KB – 867.6 KB`, all under 1 MB).
  - `docs/BOARD.md` (card `WEB-101` added to Review) and `docs/STATUS.md`.

### How it was checked
- `npm run lint` — **0 errors, 0 warnings**
- `npm run typecheck` — **clean** (`next typegen && tsc --noEmit`)
- `npm test` — **77 files, 794 tests passed** (+9 new tests)
- `npm run build` — **green** (72 routes + Proxy)
- Headless Chrome (Playwright) against production `next start`:
  - `/s/northline-film` at `1280×800`: `animated` mode, `desktop` set only (49 desktop / 0 phone frames), `<canvas aria-hidden="true">`, pointer X smoothly turns chair `frame 2 (-58°) → frame 25 (0°) → frame 48 (+58°)`, `0 px` overflow, `0` console errors.
  - `/s/northline-film` at `390×844` (`deviceScaleFactor: 3`, touch/mobile): `animated` mode, `phone` set only (49 phone / 0 desktop frames), `canvasWidth = 700` for `350 px` stage (proving DPR cap = 2), gentle idle sway verified (`frames 23 → 29 → 25`), horizontal drag smoothly sweeps `frame 1 (-60°) → frame 47 (+56°)`, `0 px` overflow, `0` console errors.
  - `/s/northline-film` with `prefers-reduced-motion: reduce` at `390×844`: `still` mode, `0` `<canvas>` elements, **only 1** turntable request (`phone/frame_025.webp`), `0 px` overflow.
  - `/demos` (`0` follows-you requests, `0 px` overflow) and `/s/northline` (`0` `[data-follows-you]` elements, completely untouched).

### What's left
- Not deployed: HQ reviews `WEB-101` and deploys to TEST (`bookfront-test.truagenticai.com`).

HQ review (2026-11-30): **PASS with one fix** → r84b. Frames excellent (3-angle sheet checked), budgets met, 794 tests. Fix: the section copy is developer-speak for a shop customer ("49 studio frames preloaded progressively", "-60° to +60°", "drops to a single crisp still").
