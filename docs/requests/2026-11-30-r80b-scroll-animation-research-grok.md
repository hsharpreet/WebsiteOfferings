# Run 80b (Grok): how do scroll-animated sites like Scrolltide work, and can Bookfront offer one? (research + tiny proof, no purchase)
- From: owner via Telegram 2026-11-30 16:09 (msg 803)
- Agent: market-researcher (research only)
- **Independent report** (owner Tg 807): Antigravity, Grok and Claude each research this separately; HQ judges the three and proposes the top 3 approaches. Do NOT read the other engines' reports (`docs/research/2026-11-30-scroll-animated-sites*.md` by others) or `prototypes/scroll-sequence/`. End with your own **ranked top 3 approaches** for Bookfront (effort, cost, page weight, phone performance, risk).

Owner's words (summary, keep the intent): "https://www.scrolltide.co/templates — these were the animations I actually wanted to build. Compared to our animated websites (which took a while, heavy graphics) I wanted something like these templates. They charge $12/month yearly; we could start once we have real clients, but I have no example like this in our demos. Please analyse it. I'm pretty sure it's Webflow; AI built it; there must be skills or libraries that achieve that. Examples: 1) graphics then water droplets in the water, 2) a very good milk animation, 3) rain, 4) the next three: a character moves as you scroll and its face turns in that direction. How do people achieve this kind of website? Could this be our business too — why can't we create a library like this and sell templates? Just thinking out loud."

## Do
1. Open https://www.scrolltide.co/templates and the template pages in the browser. Say whether it loads. For each template the owner named (water droplets, milk, rain, the 3 character-turns-on-scroll ones) record: what you see, and **how it is built** — inspect the page (network tab / page source): is it Webflow? image-sequence (hundreds of JPG/WebP frames drawn to a <canvas> as you scroll), scroll-scrubbed video, Lottie, Rive, Spline/Three.js/WebGL, GSAP ScrollTrigger, Lenis smooth scroll? Note frame counts, file sizes, page weight, how it behaves on a phone width (390 px), and load time.
2. Explain the production pipeline people use for these (likely: AI image → AI video (Veo/Kling/Runway/Higgsfield) of the object or character → export frames → scroll-scrub on canvas; character "faces the scroll direction" = two clips or a turntable sequence keyed to scroll direction). Name the libraries and any well-known tutorials/courses/tools (with links) — check current sources, not memory.
3. Compare with our existing animated demos in this repo (find them; describe effort and weight) and say what we'd need to make one Scrolltide-style demo for Bookfront: our stack (Next.js) + which library, where frames come from (our RTX 5090 PC can render image/video locally: Wan 2.2, FLUX), page-weight budget, phone performance, fallbacks, accessibility (reduced motion).
4. (Skip the prototype — Antigravity builds it.)
5. **Template-library business, honest take (½ page):** who sells these (Scrolltide, Webflow/Framer marketplaces, others) and at what prices, how many templates a library needs, effort per template with our pipeline, licensing pitfalls (AI-generated assets, fonts), and whether it fits Bookfront (salons/barbers) or is a separate product. No sign-ups, no purchases.

## Rules
- No purchases, sign-ups, or downloads of paid templates. Don't copy their code or assets.
- Plain language in the summary (the owner is not technical); technical detail below it.
- Write `docs/research/2026-11-30-scroll-animated-sites-grok.md`. Update `docs/STATUS.md` and the Result below.

## Result

Research only. The library and all six named template pages loaded. Wrote `docs/research/2026-11-30-scroll-animated-sites-grok.md`. Updated `docs/STATUS.md`, `docs/BOARD.md` (WEB-098 in Review) and `docs/research/README.md`. No app code, no prototype, no sign-up, no purchase, no decision filed.

Checked in the browser: library document 696 ms, `saanjh` document 347 ms, 0 px horizontal overflow at 390×844, preview video played. File sizes from the browser's range responses (saanjh 743 KB, goldie 669 KB, Hushfall 3.12 MB, Heliotrope 7.64 MB, Valente 9.37 MB, either 704 KB). Our demo photos measured on disk (about 1.41 MB across six JPEGs).

Checked: lint 0, typecheck clean, 743 tests passed (72 files). Docs only, so nothing new to break. Notion sync skipped: Notion was not signed in.

Left: HQ compares the three independent notes. No Scrolltide-style demo is built.

HQ review (2026-11-30): PASS — judged with the other two; verdict at the end of docs/research/2026-11-30-scroll-animated-sites.md.
