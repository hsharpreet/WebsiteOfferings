# Scroll-Animated Sites Like Scrolltide: How They Work, What Bookfront Needs, and Whether to Sell Templates (2026-11-30)

Research + throwaway prototype only (Run 80). No sign-ups, no purchases, no downloads of paid templates, and nothing copied from Scrolltide. Checked live in headless Chrome on 2026-11-30.

---

## Plain-language summary (for the owner)

1. **It is NOT Webflow — it is React code plus four clever graphics tricks.**
   Scrolltide (`scrolltide.co/templates`) is built on **Next.js**, and every template they sell is **React + Vite** code packaged with a long AI prompt (for Claude, Cursor, or v0) plus the source files. When you browse their site, you are actually watching **looping MP4 screen-recordings** of desktop demos — not live pages running in your browser.
2. **The 6 examples you spotted are NOT all the same trick — and most follow a mouse cursor, not just scrolling.**
   - **1) Lake/water ripples (`saanjh`)**: A flat dusk painting with a small graphics-card ripple filter (WebGL shader) that bends the reflection where your mouse moves.
   - **2) Milk bottle (`goldie`)**: A 3D milk bottle and splash in **Three.js** that wobble like jelly under your mouse.
   - **3) Rain (`Hushfall`)**: A full **Three.js 3D** forest scene with GPU rain droplets.
   - **4–5) Two turning heads (`Heliotrope` marble bust and `Valente` dotted portrait)**: Real 3D models / 100,000-dot depth maps rendered on the graphics card (**WebGL2**). They rotate toward your mouse cursor in real time.
   - **6) Cartoon girl turning her head (`either.`)**: This one **is** the "flipbook" trick — a short set of filmed/AI-generated frames drawn onto an HTML `<canvas>`. Moving the mouse left or right (or scrolling on a phone) flips to the frame looking that way. (Scrolltide's free jewellery template, **`NAÏADE`**, uses the exact same flipbook trick tied purely to scrolling.)
3. **Why phones matter here:** Mouse-following effects (`saanjh`, `goldie`, `Heliotrope`, `Valente`) feel magical on a laptop, but phones do not have a mouse cursor. For local salons, barbers, and clinics (where 70%+ of visitors are on phones), the **scroll-scrubbed flipbook (`<canvas>` image sequence)** is the sweet spot: it works with a thumb, scrubs forward and backward smoothly, and falls back to one crisp photo if someone prefers reduced motion.
4. **Can Bookfront offer one without buying Scrolltide?** Yes — we already have everything we need. Our Next.js stack already ships `motion` (and can add GSAP/Lenis or plain `requestAnimationFrame` with zero extra weight), and our **RTX 5090 PC** already has **FLUX.2 [klein] 4B** (Apache 2.0) and **Wan 2.2** to generate clean 3–5 second studio loops locally at $0 per clip, then slice them into 60–90 compressed WebP frames with FFmpeg. One showcase demo (for example, a barber clipper/chair or salon hair-gloss reveal) would take ~1–2 days to build once and stay under a ~2–3 MB budget on phones.
5. **Throwaway proof built and tested:** `prototypes/scroll-sequence/index.html` scroll-scrubs 60 locally generated WebP frames (248 KB total) on a `<canvas>`. In headless Chrome it preloaded in **~95 ms**, ran at **~103 FPS** (`0.05–0.12 ms` per draw) at both desktop (`1280×800`) and phone (`390×844`) with **0 px overflow**, and collapsed cleanly to one static frame under reduced motion. It is **not** wired into Bookfront.
6. **Honest take on selling a template library ourselves:** **Do not split focus right now.** Scrolltide already has **167 templates** (plus shaders, UI screens, and an MCP server) priced at **$12/mo yearly ($144/yr)** or **$299 lifetime**, competing against huge rivals like Aceternity UI ($199), Magic UI ($199), React Bits ($129–$349), 21st.dev, and Framer/Webflow marketplaces ($29–$169 per template). A credible library needs 40–60 polished templates up front plus weekly drops forever — a full-time product for developers/agencies, completely separate from selling $500–$2,000 done-for-you websites and AI receptionists to Alberta shops. Build **1 or 2 killer scroll-animated demos** to help close Bookfront clients first; only revisit a separate template-library business once Bookfront is generating steady client revenue.

---

## 1. Live browser inspection of Scrolltide (`scrolltide.co/templates`)

Inspected live in headless Chrome (Playwright) on **2026-11-30** at both **1440×900 desktop** and **390×844 mobile**.

### Does it load, and what is Scrolltide built on?
- **`https://www.scrolltide.co/templates` loaded cleanly (`HTTP 200`)** in **2.72 s** on desktop (`1.79 s` at 390 px, `0 px` horizontal overflow).
- **Platform:** **Next.js** (`/_next/` bundles — **NOT Webflow** and **NOT Framer**).
- **Library size & pricing (verified on `/templates` and `/pricing`):**
  - **167 templates** total (**8 free**), plus Components, Shaders, Sections, UI screens, an eBook, and an MCP server for Claude/Cursor/Codex.
  - **Pricing:** Monthly **$39/mo** (fair use: 10 premium templates/week, *excludes* 3D collection); Yearly **$12/mo** billed **$144/year** (unlimited + 3D collection); Lifetime **$299 one-time** (early-access countdown banner; regular $449). All sales final (no refunds).
- **How previews work on Scrolltide's own pages:**
  - The `/templates` grid renders **167 `<video>` cards** (MP4/WebM screen recordings hosted on Cloudflare R2 `pub-1e5b4001b36b47e28e6a2fb775966a79.r2.dev/previews/` with `.w828.webp` / `.w1920.webp` posters) and **0 `<canvas>` / 0 `<iframe>` elements**.
  - Opening any premium template detail page plays the hero **MP4 screen recording** plus 3 "More templates" preview MP4s below it, pops up a dismissable "$12/mo Yearly" modal, and gates the prompt + source code behind a paid account. (No live interactive iframe is exposed publicly; free pages like `/templates/naiade` and `/templates/otis` show "Copy the prompt" and "Download source" buttons.)
  - Scrolltide's public `/faq` confirms: *"Each one is engineered to paste straight into Claude, Cursor or v0 and produce production-ready React code — most build on Vite with Tailwind and Framer Motion, and several target the Next.js App Router... Every plan also includes the raw source code."*

### Detailed breakdown of the 6 templates the owner named

All six sit in the top two rows of `https://www.scrolltide.co/templates` (left to right).

| # | Template (URL) | What you see | Actual build stack (from template spec & page inspection) | Preview MP4 size & duration (1280×750ish) | Detail page weight (Desktop / 390 px) & load time | 390 px mobile behaviour |
|---|---|---|---|---|---|---|
| 1 | **`saanjh`** ([link](https://www.scrolltide.co/templates/saanjh)) — *"graphics then water droplets in the water"* | Dusk painting of Udaipur's Lake Pichola: `UDAIPUR` serif wordmark rises behind a marble palace, water ripples under the cursor and mirrors the palace + passing boat, petals drift, clicking floats a diya lantern or sends pigeons round the domes. | **React + Vite + custom WebGL fragment shader** (`webgl`, `shader`, `water`, `ripple`, `parallax`, `painting`). *Not Webflow, not an image sequence.* | `saanjh.mp4`: **743 KB** (9.5 s, 1280×747) + 49 KB poster | **19.94 MB** desktop (`1.83 s`, eagerly loads 3 neighbouring MP4s incl. Valente/Heliotrope) · **1.09 MB** at 390 px (`1.50 s`) | `0 px` overflow; plays 16:9 desktop video inside a rounded box. Real live version is cursor-driven (needs touch/scroll fallback on phones). |
| 2 | **`goldie`** ([link](https://www.scrolltide.co/templates/goldie)) — *"very good milk animation"* | Bright yellow bottled-milk hero: puffy glossy white milk letters (`WHOLE / LIGHT / FROTH MILK`), glass bottle, pouring stream, splash crown, and swirls that wobble like jelly under the cursor; switching milk type replays the pour with animated bottle size, price odometer, and add-to-crate drop. | **React + Vite + Three.js / WebGL** (`webgl`, `threejs`, `jelly`, `wobble`, `cursor`). Spring/jelly vertex/UV deformation on 3D/textured meshes + UI state animations. | `goldie.mp4`: **669 KB** (9.4 s, 1280×756) + 44 KB poster | **19.94 MB** desktop (`1.80 s`, includes 3 related MP4s) · **1.02 MB** at 390 px (`1.50 s`) | `0 px` overflow; crisp 16:9 preview video. Live version relies on mouse hover for jelly wobble + button taps for pour replay. |
| 3 | **`Hushfall`** ([link](https://www.scrolltide.co/templates/hushfall)) — *"rain"* | Cloud-forest rainfall observatory: five procedural 3D shapes sit on a mossy stump in mirror water and burst into dripping GPU particles on hover; a weather toggle drives live 3D rain across every section below (rotatable instruments, rain-on-glass quote, contour watershed). | **React + Vite + Three.js + WebGL GPGPU particles** (`3d`, `threejs`, `webgl`, `particles`, `gpgpu`, `dissolve`). Gated to **Yearly/Lifetime** 3D tier. | `hushfall.mp4`: **3.20 MB** (26.4 s, 1280×754) + 55 KB poster | **12.14 MB** desktop (`2.03 s`) · **3.52 MB** at 390 px (`1.65 s`) | `0 px` overflow; preview video is heavier (3.2 MB) due to falling rain particle noise. Live GPGPU rain can warm up budget phones. |
| 4 | **`Heliotrope`** ([link](https://www.scrolltide.co/templates/heliotrope)) — *character #1 turns head* | Solar-grid forecasting hero: a real 3D marble-bust scan printed live as a green/cream two-tone halftone dither. The bust turns its head toward your cursor (or tracks the sun on its own), leaving fizzing grain + lime sparks with specimen labels pinned to 3D points. | **React + Vite + raw WebGL2 + GLSL** (`3d`, `webgl2`, `glsl`, `dither`, `sculpture`, `bust`, `cursor`). Real-time 3D mesh + custom dither fragment shader. Gated to **Yearly/Lifetime** 3D tier. | `heliotrope.mp4`: **7.83 MB** (9.3 s, 1280×763) + 94 KB poster | **19.98 MB** desktop (`2.08 s`) · **8.06 MB** at 390 px (`1.78 s`) | `0 px` overflow; huge preview MP4 because fine ordered-dither noise resists H.264 compression. Real live GLSL shader is much lighter than the video preview (1 small `.glb` mesh + shader code). |
| 5 | **`Valente`** ([link](https://www.scrolltide.co/templates/valente)) — *character #2 turns head* | Designer portfolio hero: a bearded man made of **100,000+ depth-mapped light points** assembles in front of a giant `VALENTE` serif wordmark. His head turns in 3D to follow your cursor; cursor relights the relief and punches a hole that heals with a wobble; clicking sends a ripple. | **React + Vite + raw WebGL2 + GLSL point cloud** (`particles`, `point-cloud`, `webgl2`, `glsl`, `portrait`, `cursor`). Built from a portrait + depth map projected into 3D particles. Gated to **Yearly/Lifetime** 3D tier. | `valente.mp4`: **9.60 MB** (11.3 s, 1281×762) + 92 KB poster | **19.98 MB** desktop (`2.01 s`) · **9.78 MB** at 390 px (`1.60 s`) | `0 px` overflow; heaviest preview MP4 (9.6 MB) due to 100k moving white dots. Live WebGL2 version only needs 1 portrait image + 1 depth map (~200–400 KB), though 100k particles require capping on older phones. |
| 6 | **`either.`** ([link](https://www.scrolltide.co/templates/either)) — *character #3 turns head* | Weekend-plans app landing page: a Pixar-style cartoon girl in a red puffer jacket turns her head smoothly left or right to follow your cursor between *"Stay in."* and *"Go out."* (typography weight swaps as she looks each way); clicking lets her pick for you, and mini versions watch you down the page. | **React + Vite + 2D `<canvas>` image frame sequence** (`mascot`, `character`, `cursor`, `frame-sequence`, `canvas`). Explicitly described as *"built from real filmed frames."* | `either.mp4`: **704 KB** (11.1 s, 1280×754) + 34 KB poster | **11.25 MB** desktop (`1.86 s`) · **1.06 MB** at 390 px (`1.58 s`) | `0 px` overflow; light 704 KB preview. Note: because the live template uses pre-rendered frames on `<canvas>`, the exact same frame array can be scrubbed by **scroll** on mobile or **cursor X** on desktop. |

> **Notable free benchmark on Scrolltide:** **`NAÏADE`** ([link](https://www.scrolltide.co/templates/naiade), Free) is Scrolltide's textbook **scroll-scrubbed `<canvas>` frame-sequence** landing page (`scroll`, `frame-sequence`, `react`, `vite`): one continuous camera move tied to the scrollbar from a woman by a night pool into jewellery macro shots, with product cards landing at specific scroll stops.

**Key takeaway on page weight & frame counts:** Because Scrolltide does not expose live interactive URLs for premium templates without paying, we could not measure exact live frame counts inside `either.`'s private zip. Industry-standard frame counts for `<canvas>` head-turns (`either.`) are **24–60 frames** (spanning full-left → centre → full-right, ~400 KB–1.5 MB total in WebP), while full-page scroll films (`NAÏADE`) typically use **80–150 WebP frames** (~2–6 MB desktop, trimmed to 50–70 smaller frames on mobile). None of the 6 templates use Webflow, Lottie, Rive, or Spline.

---

## 2. How people actually build these (production pipelines & tools)

Across current 2025–2026 "cinematic web" and "scrollytelling" workflows, there are **three distinct pipelines** behind what you saw on Scrolltide:

### Pipeline A — Scroll-scrubbed or pointer-scrubbed `<canvas>` image sequence (like `either.` and `NAÏADE`)
This is the most versatile and AI-friendly method (popularized by Apple's AirPods Pro page):

1. **Generate the base hero still (AI Image):** Midjourney, FLUX, Nano Banana / Gemini Image, or Ideogram — locked lighting, clean dark/neutral background, intentional negative space for headlines and buttons.
2. **Animate controlled motion (AI Video):** Feed that start frame (and optionally an end frame) into an AI video generator with strict camera/motion control:
   - **Cloud options:** [Kling](https://klingai.com/) (start+end keyframe interpolation, motion control), [Runway Gen-4 / Gen-4.5](https://runwayml.com/), [Google Veo 3 / 3.1](https://deepmind.google/models/veo/), or [Higgsfield](https://higgsfield.ai/) (multi-model director + MCP workflow into Claude Code).
   - **Local RTX 5090 option ($0/clip):** **FLUX.2 [klein] 4B** → **Wan 2.2** image-to-video in ComfyUI (already installed on our PC).
3. **Character "turns head toward scroll/cursor" trick:**
   - **Single continuous sweep (most common, e.g. `either.`):** Generate ONE 2–3 second turntable clip where the character smoothly turns from full-left → straight ahead → full-right (with locked torso & background). Map pointer X (`0..1`) or scroll progress (`0..1`) directly to `frameIndex = Math.round(progress * (N - 1))`. Scrolling down turns the head right; scrolling up turns it left; idle/centre rests at frame `N/2`.
   - **Two-clip directional blend:** For scroll-direction reactions (walk/look down when scrolling down, turn back when scrolling up), export two short clips (or one forward + reverse) and cross-index based on scroll velocity sign (`deltaY > 0` vs `deltaY < 0`).
4. **Extract & compress frames with FFmpeg:**
   ```bash
   ffmpeg -i clip.mp4 -vf "fps=24,scale=1280:-1:flags=lanczos" -c:v libwebp -quality 78 frame_%03d.webp
   ```
   *Why frames on `<canvas>` instead of scrubbing `<video>`?* Scrubbing `<video>.currentTime` on scroll stutters badly on Safari and mobile because browsers must seek backward to keyframes and decode GOP chunks. Preloaded WebP frames drawn via `ctx.drawImage()` give instant 60–120 fps frame-accurate scrubbing in both directions.
5. **Wire scroll physics + pinned `<canvas>`:**
   - Pin the canvas with `position: sticky; top: 0; height: 100svh` inside a tall runway (`300vh–500vh`).
   - Drive frame index via **GSAP ScrollTrigger** (`scrub: 0.5`), **Motion** (`useScroll` + `useTransform` — already in our repo!), or a ~40-line `requestAnimationFrame` lerp loop (as in our prototype).
   - Optionally smooth wheel notches with **Lenis** (`lenis.on('scroll', ScrollTrigger.update)`).

### Pipeline B — Real-time WebGL2 / GLSL shader over a photo + depth map (like `saanjh` and `Valente`)
- **Water/ripple hero (`saanjh`):** Start with 1 high-res painted/AI hero image + foreground cutout layers (palace/boat/petals), then run a lightweight **GLSL fragment shader** that samples the inverted texture below the waterline with animated sine/ripple UV offsets driven by pointer coordinates. Page weight: **< 600 KB**!
- **Depth-mapped point cloud (`Valente`):** Take 1 portrait photo → run a free depth-estimation model (e.g., **Depth Anything V2**) to get a greyscale depth map → upload both textures to a **WebGL2** vertex shader that displaces a grid of 50k–100k `gl_Points` along the Z-axis and rotates the camera slightly with pointer X/Y. Page weight: **~300–500 KB**!

### Pipeline C — Real-time 3D scene in Three.js / WebGL2 (like `goldie`, `Hushfall`, `Heliotrope`)
- Generate or scan a 3D mesh (Blender, Polycam/Luma scan, or AI image-to-3D like Tripo3D / Meshy), compress to **Draco-encoded `.glb`** (< 1–3 MB), and load it in **Three.js** (`three` / `@react-three/fiber`) or raw WebGL2 with custom GLSL shaders (dither, jelly spring deformation, GPGPU rain particles).

### Core libraries, tools, and current reference links (checked 2026-11-30)
- **Scroll & motion libraries:**
  - [GSAP + ScrollTrigger](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) — industry standard for scrubbed timelines and pinned sections (free for standard commercial use under Webflow's GSAP acquisition; check licence for SaaS resale tools).
  - [Lenis](https://lenis.darkroom.engineering/) (MIT) — lightweight smooth-scroll inertia that pairs with GSAP or vanilla `requestAnimationFrame`.
  - [Motion (`motion/react`)](https://motion.dev/) (MIT) — **already installed in Bookfront (`motion@^14.3.0`)**; handles `useScroll`, `useTransform`, `useSpring`, and `useReducedMotion` cleanly in React/Next.js.
  - [Three.js](https://threejs.org/) (MIT) and [React Three Fiber](https://r3f.docs.pmnd.rs/) (MIT) — for 3D product/shader scenes (`goldie`, `Hushfall`).
- **Well-known tutorials & walkthroughs:**
  - [GSAP ScrollTrigger Image Sequence demos & docs](https://gsap.com/docs/v3/Plugins/ScrollTrigger/) and [GSAP Vault: Scroll-Driven Image Sequence Canvas guide](https://gsapvault.com/) — complete AirPods-style `<canvas>` + ScrollTrigger pattern.
  - [Codrops](https://tympanus.net/codrops/) — gold-standard open-source tutorials on WebGL water ripples, depth-map portrait parallax, Three.js particle dissolve, and scroll-linked canvas sequences.
  - [Three.js Journey (Bruno Simon)](https://threejs-journey.com/) — the canonical course for Three.js, custom GLSL shaders, and GPGPU particles (the exact techniques behind `saanjh`, `goldie`, `Hushfall`, `Heliotrope`, `Valente`).
  - [FFmpeg](https://ffmpeg.org/) — free CLI tool (already installed here, v9.0.2) to extract and WebP-compress video frames.

---

## 3. Comparison with Bookfront's existing animated demos & blueprint for a Scrolltide-style demo

### Audit of our 5 existing animated demos in this repo
All five live under `/s/<slug>` via `components/site/TenantSitePage.tsx` → `components/site/SignatureReveal.tsx` and use **`motion/react`** (`useScroll` + `useTransform` + `useReducedMotion`), Tailwind, and self-hosted fonts:

| Demo (`/s/<slug>`) | Scene component (size) | How it is built | Local media weight | Visual feel vs Scrolltide |
|---|---|---|---|---|
| **Northline Barber** (`/s/northline`) | `BarberAssemblyScene.tsx` (224 lines, 8.3 KB) | Hand-coded **inline SVGs** (chair, shears, comb, clippers, razor) flying in via `useScroll` + `useTransform` over a `210vh` sticky stage. | 0 KB local scene media (+ 2 external Unsplash 1920px hero/divider URLs) | Clean, fast, zero bloat, but looks like flat vector shapes rather than photographic/3D cinema. |
| **Apex Auto Detailing** (`/s/apex-auto`) | `CarScrollScene.tsx` (118 lines, 4.4 KB) | **Timed slideshow** (not scroll-scrubbed!): 4 JPG stills (`apex-white-1..4.jpg`) cross-fading every 4.8 s with CSS opacity. | **1,035.5 KB** (4 JPGs: 242–270 KB each) | Heaviest local asset of our demos, yet feels like a slow slideshow rather than responsive scroll control. |
| **Velvet Nail Studio** (`/s/velvet-nails`) | `NailDripScene.tsx` (138 lines, 4.7 KB) | 1 static photo (`nail-gloss.jpg`) with 2 looping CSS radial-gradient drips + 3 scroll-spreading colour beads. | **157.5 KB** (1 JPG) + 2 Unsplash URLs | Very lightweight, but the "drip" is a simple CSS oval rather than real fluid gloss. |
| **Brentwood Dental** (`/s/brentwood-dental`) | `DentalSparkleScene.tsx` (139 lines, 5.0 KB) | 1 static photo (`smile.jpg`) with a scroll-linked CSS white light-wipe gradient and 2 twinkling SVG stars. | **216.4 KB** (1 JPG) + 2 Unsplash URLs | Calm and reliable, minimal effort, subtle rather than "wow". |
| **Rowan Court** (`/s/rowan-court`) | `TownhomeTiles.tsx` (180 lines, 7.3 KB) | Hand-coded **inline SVG townhomes** rising staggered on scroll (`210vh`) with glowing brass windows + sample price pill. | 0 KB local scene media | Crisp editorial vibe, rebuilt cleanly in WEB-019, still vector-only. |

**Why our existing demos felt "heavy to build" yet less cinematic than Scrolltide:**
- Hand-coding SVG geometry and choreography per trade (`BarberAssemblyScene`, `TownhomeTiles`) takes **hours of custom TypeScript per niche** and still reads as flat vector graphics.
- Meanwhile, `CarScrollScene` already shipped **1.04 MB** just for 4 static JPEGs on a timer — roughly **4× heavier** than our 60-frame WebP canvas prototype (248 KB) while feeling much less interactive!

### What we need to build ONE Scrolltide-style demo for Bookfront
We do **not** need Webflow, paid Scrolltide templates, or heavy 3D frameworks to add a showstopping Scrolltide-style demo to `/demos`:

1. **Stack (Next.js App Router — zero or minimal new dependencies):**
   - Keep **Next.js 16 + React 19 + Tailwind v4**.
   - Drive the `<canvas>` frame index using **`motion/react`'s `useScroll`** (already installed!) or plain `requestAnimationFrame` damping (zero extra JS bundle). Only add `lenis` (~3 KB gzip) if we want extra wheel smoothness on desktop; GSAP is optional and not required unless we want complex multi-beat pinned timelines.
   - Optionally add a single **WebGL water/sheen fragment shader** (~120 lines of vanilla WebGL2, zero Three.js dependency!) for a salon/spa hero if we want a `saanjh`-style rippling mirror surface at < 400 KB.
2. **Where the frames come from (our local RTX 5090 PC — $0 per render):**
   - Per `docs/research/2026-11-29-pc-uses.md`, our HP Omen 45L (RTX 5090 32 GB) already runs ComfyUI with **FLUX.2 [klein] 4B** (Apache 2.0, commercial-safe) and **Wan 2.2** (check exact Wan 2.2 licence file on the PC — Wan 2.2 open weights are Apache 2.0). Keep FLUX.2 [klein] 9B and non-commercial models off client workflows.
   - **Best first Bookfront demo concept (salons/barbers):** A **barbershop / salon signature reveal** — e.g., a dramatic studio close-up of classic steel barber shears & brass clipper on dark stone as warm spotlight sweeps across and opens into the shop chair (3 seconds, locked camera, dark moody studio matching Bookfront's ink/brass/wine aesthetic), rendered via FLUX.2 [klein] 4B → Wan 2.2 → FFmpeg WebP sequence.
   - **Honesty rule (from `docs/research/2026-11-29-pc-uses.md`):** Never pass an AI-generated room off as a paying client's real shop. Use AI-generated sequences for **Bookfront's own showcase demos** (labelled as demos/illustrations) or abstract/object sequences (tools, scissors, glossy nail bottle, coffee/steam), or shoot a real 3-second 4K smartphone video on a tripod inside the client's real shop and slice *that* into WebP frames! (A real 3-second tripod clip of a barber's chair or espresso pour is 100% authentic, legally bulletproof, and takes 5 minutes to film.)
3. **Page-weight budget & responsive tiers:**
   - **Desktop (`>= 768 px`):** **60–90 WebP frames** at `1280×720`, quality 75–80 → target **2.0–3.5 MB total** (for real photographic video; synthetic/dark-background scenes are even smaller, 0.5–1.5 MB).
   - **Phone (`< 768 px`, tested at `380–390 px`):** Serve a separate mobile frame folder: **48–60 WebP frames** at `640×800` (or `720×405`), quality 72 → target **<= 1.2–1.8 MB total**, capped at `devicePixelRatio <= 2` so decoded bitmap RAM stays ~50–80 MB (safe on older iPhones/Androids).
   - **Progressive loading:** Paint **Frame 1** (`< 40 KB`) immediately as the hero poster (instant LCP, no blank spinner), then fetch every 4th frame first (coarse scrub works within ~300 ms) and backfill remaining frames in the background. Serve frames behind Cloudflare CDN with `Cache-Control: public, max-age=31536000, immutable`.
4. **Phone performance, fallbacks & accessibility (`prefers-reduced-motion`):**
   - **Never rely on mouse hover** for the main effect — bind animation to **vertical scroll** so thumbs drive it naturally at 380–390 px.
   - **`prefers-reduced-motion: reduce`:** Collapse the `300vh` scroll runway to a normal `100svh` section and render **one crisp static hero image** (never download all 60–90 frames when reduced motion is enabled!).
   - **`navigator.connection?.saveData` or `2g`/`slow-2g`:** Automatically fall back to the single hero poster image so visitors on weak Alberta rural data never stall.
   - **SEO & screen readers:** Put real `<h1>`, copy, and the sticky **"Book now"** CTA in normal semantic HTML above the `<canvas>` (`aria-hidden="true"`), never baked into the video frames.

---

## 4. Throwaway prototype proof (`prototypes/scroll-sequence/`)

Built as a completely standalone static proof — **not** imported by `app/`, `components/`, `next.config.ts`, or `npm run build`.

- **Files:**
  - `prototypes/scroll-sequence/index.html` — self-contained static HTML/CSS/JS page (sticky `<canvas>`, `requestAnimationFrame` damped scroll-scrubbing, 3 editorial caption beats, Retina `dpr` cap at 2, live FPS/draw telemetry HUD, and `prefers-reduced-motion` fallback + toggle).
  - `prototypes/scroll-sequence/frames/frame_001.webp` … `frame_060.webp` — **60 synthetic 960×540 WebP frames** generated locally with FFmpeg (`gradients` + `geq` orbiting brass/wine studio lights + `vignette`), **248.3 KB total** (**4.1 KB avg/frame**). Zero external or copyrighted assets.
  - `prototypes/scroll-sequence/README.md` — how to open locally.

### Measured smoothness (headless Chrome via Playwright, 2026-11-30)

| Test case | Frames loaded | Preload time | Canvas draws (down + up scrub) | Avg `drawImage()` time | p95 RAF delta | Measured FPS | Horizontal overflow | Console errors |
|---|---|---|---|---|---|---|---|---|
| **Desktop `1280×800`** | 60 / 60 | **95 ms** | 111 | **0.144 ms** | **10.4 ms** | **103.1 fps** | **0 px** | 0 |
| **Phone `390×844`** | 60 / 60 | **98 ms** | 110 | **0.052 ms** | **10.3 ms** | **103.8 fps** | **0 px** | 0 |
| **Reduced motion `390×844`** | 60 / 60 (static frame 30) | **88 ms** | **1** | 0.70 ms | 10.2 ms | 103.4 fps | **0 px** | 0 |

*Note on real photography vs synthetic test frames:* Real photographic AI/camera frames at `960×540` WebP will weigh ~25–45 KB each (~1.5–2.7 MB for 60 frames) instead of 4.1 KB, so network preload will take ~0.5–1.5 s on 4G (mitigated by painting Frame 1 immediately). Once decoded in memory, `ctx.drawImage()` cost stays under **< 0.5 ms per frame**, meaning the scroll-scrubbing itself remains locked at 60–120 FPS on both desktop and phones.

---

## 5. Selling a template library ourselves — honest take (½ page)

### Who already sells this, and at what prices?
The animated-template and "AI design prompt" space is crowded and priced aggressively low for volume:

| Competitor | What they sell | Current pricing (checked 2026-11-30) | Library scale |
|---|---|---|---|
| **Scrolltide** (`scrolltide.co`) | React/Vite/Next.js scroll & WebGL templates + AI prompts + source + MCP | **$39/mo** (no 3D), **$12/mo yearly ($144/yr)**, **$299 lifetime** | **167 templates** + shaders, UI, weekly Friday drops |
| **Aceternity UI** (`ui.aceternity.com`) | Animated React/Tailwind/Motion blocks & landing templates + MCP | Free (100+ blocks); **$169/yr**; **$199 lifetime** | 200+ premium blocks, 15+ templates |
| **Magic UI** (`magicui.design`) | Open-source animated shadcn/ui components + Pro templates + MCP | Free core (MIT); **$49/template** or **$199 Pro lifetime** | Dozens of animated blocks & startup templates |
| **React Bits Pro** (`reactbits.dev`) | High-impact React text/shader/WebGL components + Agent Kit + templates | **$129 Starter**, **$249 Pro**, **$349 Ultimate** (one-time) | Hundreds of animated components & page blocks |
| **21st.dev** | Community marketplace ("npm for design engineers") + MCP | Free tier + subscription plans | Thousands of community components |
| **Framer & Webflow Marketplaces** | Finished no-code animated templates (remix/clone) | **$29–$149** (Framer), **$39–$169** (Webflow, median ~$79) one-time | Thousands of templates |

### What it actually takes to launch and maintain one
- **Minimum catalogue to feel worth $12/mo or $149–$299:** At least **30–50 genuinely distinct, jaw-dropping templates** at launch (people judge a library in 10 seconds by scrolling the grid — 5 templates looks thin next to Scrolltide's 167), plus **2–4 new drops every month forever** to justify renewals and social reach.
- **Real effort per template (even with our RTX 5090 + AI coding):** Plan **1–3 focused days per template** — concept, art direction, generating/fixing visual artifacts in FLUX/Wan 2.2 or writing custom WebGL/Three.js shaders, responsive mobile tuning (390 px), reduced-motion fallback, recording clean preview MP4s, writing the tested AI prompt/MCP metadata, and supporting buyers when their build breaks. That is **2–4 months of full-time work** just to reach v1, *before* marketing (Twitter/X, YouTube, Product Hunt, affiliates — which is how Scrolltide built its audience).

### Licensing & legal pitfalls (especially for a paid template library)
1. **AI-generated assets lack copyright protection:** Both the [U.S. Copyright Office](https://www.copyright.gov/ai/) and Canadian copyright law require human authorship; purely prompt-generated images/video frames generally cannot be copyrighted, so competitors can legally scrape and reuse raw AI assets from your templates. You can only protect your human-authored code, layout, and heavy human edits.
2. **Model weights & generator licences:** Every local model used to generate frames sold in templates must have a clean commercial licence (e.g., **Apache 2.0** like FLUX.2 [klein] 4B and Wan 2.2 — never non-commercial weights like FLUX.2 [klein] 9B or BRIA RMBG). Cloud video generators require paid commercial tiers and carry no copyright indemnity if an output accidentally resembles a trademarked brand or person.
3. **Fonts & third-party libraries:** Never bundle paid commercial fonts in downloadable templates — stick strictly to **OFL / open-source fonts** (Google Fonts, Fontsource). Watch **GSAP's licence** if you ever sell a library/builder product where multiple end-users pay for access to GSAP-powered templates (check Webflow/GSAP's current commercial terms; **Motion** and **Lenis** are plain **MIT** with zero resale friction).
4. **Resale vs client-use licence clarity:** Notice Scrolltide's FAQ explicitly forbids buyers from reselling templates or using Scrolltide's preview videos for promotion, and offers zero refunds on digital downloads. You need clear commercial terms plus payment/VAT/GST handling for global digital goods.

### Verdict: Does this fit Bookfront, or is it a separate product?
- **It is a completely different business.** Bookfront's customers are **local Calgary/Alberta salons, barbers, clinics, and detailers** who do not want React code, prompts, or Framer templates — they want a phone that gets answered, a booking calendar that fills chairs, and someone to handle everything for **$500–$2,000 setup + $50–$450/mo**. One single Bookfront "Website + Booking" client pays **$1,000 + $1,560/yr = $2,560** (equivalent to **18 yearly Scrolltide subscribers**), and one AI Receptionist client equals **50+ Scrolltide subscribers** — with local word-of-mouth instead of fighting 500 global design engineers on X/Twitter.
- **Recommended play for Bookfront right now:**
  1. **Do NOT build a template-library marketplace** until Bookfront has steady paying shops (protect our `CLAUDE.md` scope guard).
  2. **DO steal the best technique for Bookfront's sales pitch:** Build **1 showcase scroll-sequence demo** (e.g., a luxury barbershop or hair salon using our RTX 5090 + FFmpeg + Next.js `<canvas>` pipeline, or a real 3-second tripod video clip) and put it on `/demos` under "Animated / Custom on request". That gives us a Scrolltide-level "wow" moment on sales calls and ads, justifies a premium custom-animation upsell ($1,500–$3,000+ quoted on request), and costs us **$0 in subscriptions**.
  3. **If you ever want to test a template library later:** treat it as a separate brand/product only after Bookfront is profitable — and differentiate by niching into **"local-business scroll kits with working booking flows"** rather than fighting Scrolltide head-on in generic dark SaaS/3D heroes.

---

## HQ verdict — three independent reports judged (2026-11-30, owner Tg 807)

Reports: Antigravity (this file + `prototypes/scroll-sequence/`), Grok (`…-grok.md`), Claude (`…-claude.md`).

**Quality:** Antigravity strongest (live browser at 1440 + 390 px, page weights, audit of our 5 demos, working prototype at ~100 fps). Grok solid (live browser, measured preview files, clearest ranking). Claude weakest (browser denied in its unattended session, so weights/phone unverified) but added useful tutorial links and frame counts for character templates (Scowlby 97, Marmalade 45, Pouterby 190 frames).

**All three agree:** not Webflow (Next.js site; templates are React + Vite code from AI prompts, prompts locked behind the plan); water/milk/rain are live WebGL/Three.js (heavy, GPU/battery-hungry on phones); the turning characters are canvas frame sequences or WebGL busts; #1 for Bookfront = scroll-driven picture sequence; do NOT start a template store now (separate business for developers, 30–50 templates + weekly drops, 2–4 months before launch).

**HQ top 3 for Bookfront:**
1. **Scroll film** — a 2–3 s clip (Flow/Veo, our PC's Wan 2.2, or a real phone clip on a tripod) cut into ~50–70 WebP frames drawn on a `<canvas>` as you scroll. ~1–1.5 MB on phones, poster first, still image for reduced motion / data saver. ½–2 days for the first one, $0. Proven by the prototype. Unanimous #1.
2. **"Turns to follow you" hero** — a character or object (barber chair, product, mascot) as 45–100 frames; follows the pointer on laptop and the scroll/drag on phones. 2–3 days. The exact effect the owner loved; needs a consistent render of one subject.
3. **One light live effect** — a single small WebGL ripple/sheen over a photo (saanjh-style water, nail-polish gloss), ~120 lines, no Three.js, < 400 KB, with a still fallback on phones. 1–2 days. Only for a spa/nail/salon hero.

**Rejected:** scroll-seeked `<video>` (iPhones jump/stall — two reports warn); full Three.js rain/milk/100k-dot portraits on client sites (too heavy for a $500 site that must load fast and take bookings).

**HQ recommendation:** build #1 first as one showcase demo on `/demos` ("Animated — custom on request", quoted $1,500–3,000), barbershop or salon subject; add #2 to the same demo if #1 lands well. Frames from a Flow clip or a real tripod clip if the PC is asleep. Template store: park until Bookfront has steady paying shops. Owner decides what to build (D-022).

**Review:** r80 PASS · r80b PASS · r80c PASS with caveat (no browser verification).
