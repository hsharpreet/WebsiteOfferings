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
