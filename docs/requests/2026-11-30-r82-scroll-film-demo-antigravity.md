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
Built the reusable Scroll Film demo (`WEB-099`, D-022 = A) locally with $0 spent and zero new npm dependencies.

### What changed
- **Reusable `ScrollFilm` component & pure helpers:**
  - `components/site/ScrollFilm.tsx` — pinned `h-[300vh]` sticky runway (`sticky top-0 h-[100svh]`), `<canvas aria-hidden="true">` driven by `motion/react` `useScroll` + `requestAnimationFrame` damping (pauses cleanly when settled), responsive `<picture>` LCP poster (`frame_001.webp`) painted first, bounded coarse-then-fine preloading (frame 0, every 4th frame + last, then backfill, with nearest-loaded fallback), separate phone (`<= 767 px`) and desktop (`>= 768 px`) frame sets, `devicePixelRatio` capped at 2, `prefers-reduced-motion` + `navigator.connection.saveData` / `2g` single-still fallback with **zero sequence frame downloads**, semantic HTML headline/CTA above the canvas, and scroll-synced caption beats.
  - `lib/site/scroll-film.ts` — pure progress→frame mapping, URL formatter, coarse-then-fine preload order, nearest-loaded fallback, RAF damping step, DPR cap, still-fallback detector, and beat opacity math.
- **Showcase barbershop frames & reusable converter:**
  - `public/demo/scroll-film/desktop/frame_001.webp` … `frame_060.webp` (`1280×720`, q=75) and `public/demo/scroll-film/phone/frame_001.webp` … `frame_060.webp` (`540×720`, q=74) — 60 frames each, rendered locally in Blender 5.3 (Cycles OptiX, 100% procedural dark stone counter, brushed steel shears, machined brass clipper, warm spotlight sweep opening onto a dark espresso leather & brass barber chair in Bookfront's ink/brass palette; $0, commercial-safe, no stock footage, no faces).
  - `scripts/scroll-film-frames.mjs` — ffmpeg pipeline that converts any MP4 clip (or pre-rendered PNG sequence) into desktop + phone WebP sets and enforces the 1.5 MB / 3.0 MB / 60 KB budgets.
- **Demo page placement & why:**
  - Chose a dedicated demo shop **`/s/northline-film`** (`lib/demo/northline-film.ts`, `components/site/BarberFilmScene.tsx`, `lib/site/types.ts`, `lib/site/get-site.ts`, `components/site/SignatureReveal.tsx`, `lib/i18n/demo.ts`) cloned from Northline Barber with `ScrollFilm` as its signature section (EN/FR), PLUS featured it first on **`/demos`** under the existing **"Animated Custom Website"** section (`components/portal/DemosView.tsx`, `lib/i18n/portal.ts`, labelled *"Scroll film · Custom on request"* in EN/FR/ES, no prices).
  - **Why:** Embedding a 300vh sticky runway directly inside `/demos` would trap visitors scrolling the directory and force every trade browsing `/demos` to download ~0.7–1.1 MB of barbershop frames. Putting the film on `/s/northline-film` keeps `/demos` light (only the single 19.6 KB poster thumbnail loads on `/demos`), balances `/demos`'s 3-column animated grid to 6 cards (2×3), preserves `/s/northline` unchanged, and lets prospects experience the scroll film inside a complete working shop with live booking and French support.
- **Caching:** `next.config.ts` adds `Cache-Control: public, max-age=31536000, immutable` on `/demo/scroll-film/:path*`.
- **Tests & docs:** `lib/site/scroll-film.test.ts` (+11 unit tests), `docs/test-reports/scroll-film/` (8 screenshots, 67–267 KB each), `docs/BOARD.md` (card `WEB-099` in Review), `docs/STATUS.md`.

### Frame budget measurements
- **Phone set (`540×720`, 60 WebP frames):** **0.69 MB** (`721,688 B`) — budget `<= 1.50 MB` (**PASS**)
- **Desktop set (`1280×720`, 60 WebP frames):** **1.12 MB** (`1,178,248 B`) — budget `<= 3.00 MB` (**PASS**)
- **First frame (LCP poster):** **10.7 KB** phone / **19.6 KB** desktop — budget `<= 60 KB` (**PASS**)

### How it was checked
- `npm run lint` — **0 errors, 0 warnings**
- `npm run typecheck` — **clean** (`next typegen && tsc --noEmit`)
- `npm test` — **76 files, 775 tests passed** (+11 new tests covering progress→frame clamping/mapping, coarse-then-fine preload order, nearest-loaded fallback, RAF damping, DPR cap, reduced-motion/`saveData`/2G fallback, beat opacity, SSR reduced-motion render with zero `<canvas>`, and `/s/northline-film` registration + FR localization)
- `npm run build` — **green** (72 routes + Proxy, incl. `/s/northline-film` and `/book/northline-film`)
- `node scripts/scroll-film-frames.mjs` — verified on both the Blender PNG sequences and a locally encoded H.264 MP4 clip
- Headless Chrome (Playwright) against production `next start`:
  - `/demos` at `1280×800`: 0 px overflow, 0 console errors, card links to `/s/northline-film`, only 1 poster request (`frame_001.webp`).
  - `/s/northline-film` at `1280×800`: `animated` mode, `desktop` set only (60 desktop frames / `1.12 MB`, 0 phone frames), `<canvas aria-hidden="true">`, smooth scrub `frame 1 → 29 → 59 → 2`, 0 px overflow, 0 console errors.
  - `/s/northline-film` at `390×844` (`deviceScaleFactor: 3`): `animated` mode, `phone` set only (60 phone frames / `0.69 MB`, 0 desktop frames), canvas width `780 px` (proving `dpr` cap = 2), smooth scrub `frame 1 → 59`, 0 px overflow, 0 console errors, captions clear of `MobileBookBar`.
  - `/s/northline-film` with `prefers-reduced-motion: reduce` at `390×844` & `1280×800`: `still` mode, 0 `<canvas>` elements, **only 1** film request (`frame_001.webp` from the matching viewport set), 0 px overflow, all 3 beats + headline + CTA readable.
  - Screenshots saved in `docs/test-reports/scroll-film/` (`67.3 KB – 267.2 KB`, all well under 1 MB).

### What's left
- Not deployed: HQ reviews `WEB-099` and deploys to the TEST site (`bookfront-test.truagenticai.com`) for owner review on phone and desktop.
- If HQ wants to swap in a different filmed or Wan 2.2 clip later, run `node scripts/scroll-film-frames.mjs <clip.mp4> --out public/demo/scroll-film`.

HQ review (2026-11-30): **PASS**. Frames checked by HQ (4-frame sheet: shears + gold clipper on dark stone → leather/brass chair, on-brand, no faces) and the 390 px screenshot. Re-ran lint/typecheck/775 tests. On TEST: /s/northline-film 200, smoke 16 passed. LIVE with the r81 admin fix after owner OK.

LIVE 2026-11-30 16:24 (owner 'Approved live', Tg 892): commit a421c76, tag deploy-live-20261130-1624, backup /opt/bookfront.bak-live-20261130-1624 + image bookfront:before-20261130-1624, smoke 16 passed. Rollback: docker tag bookfront:before-20261130-1624 bookfront:latest && cd /opt/bookfront && docker compose up -d --no-build
