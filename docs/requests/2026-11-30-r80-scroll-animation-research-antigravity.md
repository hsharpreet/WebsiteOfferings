# Run 80 (Antigravity): how do scroll-animated sites like Scrolltide work, and can Bookfront offer one? (research + tiny proof, no purchase)
- From: owner via Telegram 2026-11-30 16:09 (msg 803)
- Agent: market-researcher + frontend (research and a throwaway prototype only)

Owner's words (summary, keep the intent): "https://www.scrolltide.co/templates — these were the animations I actually wanted to build. Compared to our animated websites (which took a while, heavy graphics) I wanted something like these templates. They charge $12/month yearly; we could start once we have real clients, but I have no example like this in our demos. Please analyse it. I'm pretty sure it's Webflow; AI built it; there must be skills or libraries that achieve that. Examples: 1) graphics then water droplets in the water, 2) a very good milk animation, 3) rain, 4) the next three: a character moves as you scroll and its face turns in that direction. How do people achieve this kind of website? Could this be our business too — why can't we create a library like this and sell templates? Just thinking out loud."

## Do
1. Open https://www.scrolltide.co/templates and the template pages in the browser. Say whether it loads. For each template the owner named (water droplets, milk, rain, the 3 character-turns-on-scroll ones) record: what you see, and **how it is built** — inspect the page (network tab / page source): is it Webflow? image-sequence (hundreds of JPG/WebP frames drawn to a <canvas> as you scroll), scroll-scrubbed video, Lottie, Rive, Spline/Three.js/WebGL, GSAP ScrollTrigger, Lenis smooth scroll? Note frame counts, file sizes, page weight, how it behaves on a phone width (390 px), and load time.
2. Explain the production pipeline people use for these (likely: AI image → AI video (Veo/Kling/Runway/Higgsfield) of the object or character → export frames → scroll-scrub on canvas; character "faces the scroll direction" = two clips or a turntable sequence keyed to scroll direction). Name the libraries and any well-known tutorials/courses/tools (with links) — check current sources, not memory.
3. Compare with our existing animated demos in this repo (find them; describe effort and weight) and say what we'd need to make one Scrolltide-style demo for Bookfront: our stack (Next.js) + which library, where frames come from (our RTX 5090 PC can render image/video locally: Wan 2.2, FLUX), page-weight budget, phone performance, fallbacks, accessibility (reduced motion).
4. **Tiny proof (throwaway, not wired into the site):** in `prototypes/scroll-sequence/` build one static HTML page that scroll-scrubs a short frame sequence on a <canvas> (generate ~60 simple frames yourself with ffmpeg from any test pattern or a CSS-rendered shape — no copyrighted assets, nothing copied from Scrolltide). Proves the technique and measures smoothness. Do not add it to the app, routes, or build.
5. **Template-library business, honest take (½ page):** who sells these (Scrolltide, Webflow/Framer marketplaces, others) and at what prices, how many templates a library needs, effort per template with our pipeline, licensing pitfalls (AI-generated assets, fonts), and whether it fits Bookfront (salons/barbers) or is a separate product. No sign-ups, no purchases.

**Independent report** (owner Tg 807): Grok and Claude research this separately; don't read their files (`*-grok.md`, `*-claude.md`). End your doc with your own **ranked top 3 approaches** for Bookfront (effort, cost, page weight, phone performance, risk).

## Rules
- No purchases, sign-ups, or downloads of paid templates. Don't copy their code or assets.
- Plain language in the summary (the owner is not technical); technical detail below it.
- Write `docs/research/2026-11-30-scroll-animated-sites.md`. Update `docs/STATUS.md` and the Result below.

## Result

### What changed
- Added research report: `docs/research/2026-11-30-scroll-animated-sites.md` (plain-language owner summary, live browser + network inspection of `scrolltide.co/templates` and all 6 named templates `saanjh`, `goldie`, `Hushfall`, `Heliotrope`, `Valente`, `either.` + free benchmark `NAÏADE`, production pipelines & current links, audit of Bookfront's 5 existing animated demos, Next.js + RTX 5090 blueprint, throwaway prototype benchmarks, and honest ½-page template-library business assessment).
- Added throwaway standalone prototype (NOT wired into the Next.js app, routes, or build):
  - `prototypes/scroll-sequence/index.html` (pinned `<canvas>` scroll scrubber with `requestAnimationFrame` damping, 3 caption beats, telemetry HUD, and `prefers-reduced-motion` static fallback)
  - `prototypes/scroll-sequence/frames/frame_001.webp` … `frame_060.webp` (60 synthetic 960×540 WebP frames generated locally with FFmpeg, 248.3 KB total; zero copyrighted or Scrolltide assets)
  - `prototypes/scroll-sequence/README.md`
- Updated `docs/STATUS.md` (Run 80 entry) and `docs/BOARD.md` (added `WEB-097` under Review).
- No app code, routes, dependencies, or build config touched. No purchases, no sign-ups, no paid downloads.

### How it was checked
- Headless Chrome (Playwright) inspection of `https://www.scrolltide.co/templates`, `/pricing`, `/faq`, `/why-scrolltide`, `/templates/{saanjh,goldie,hushfall,heliotrope,valente,either}`, and free pages `/templates/{naiade,otis}` at 1440×900 desktop and 390×844 phone viewports.
- Headless Chrome benchmark of `prototypes/scroll-sequence/index.html` across `1280×800` desktop (95 ms preload, 111 draws, 0.144 ms avg draw, 103.1 FPS, 0 px overflow, 0 console errors), `390×844` phone (98 ms preload, 110 draws, 0.052 ms avg draw, 103.8 FPS, 0 px overflow, 0 errors), and `390×844` reduced-motion mode (1 static draw on mid-frame, collapsed runway, 0 px overflow, 0 errors).
- `npm run lint`: 0 errors, 0 warnings.
- `npm run typecheck`: clean.
- `npm test`: 72 files, 743 tests passed.

### What's left
- Owner reads `docs/research/2026-11-30-scroll-animated-sites.md` and optionally opens `prototypes/scroll-sequence/index.html` locally to feel the scroll-scrubbing.
- If the owner wants one Scrolltide-style scroll-sequence demo on `/demos`, queue a separate build card (1–2 days using Next.js + either RTX 5090 FLUX.2 [klein] 4B / Wan 2.2 or a real 3-second shop tripod clip).

HQ note (2026-11-30): report 1 of 3 received (lint/typecheck/743 tests pass; prototype isolated in prototypes/, not in the app). No explicit ranked top 3 (instruction added after start) — pipelines A/B/C serve instead. Final PASS/FAIL and the judged top 3 come after Grok (r80b) and Claude (r80c) report.

HQ review (2026-11-30): PASS — judged with the other two; verdict at the end of docs/research/2026-11-30-scroll-animated-sites.md.
