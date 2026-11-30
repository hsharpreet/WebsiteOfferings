# Scroll-animated sites (Scrolltide): how they work, can Bookfront offer one? (Claude, run 80c)

Research only. No purchases, sign-ups or downloads. I did not read the other engines' reports or `prototypes/scroll-sequence/`. (Caveat: `docs/STATUS.md` has one-line summaries of the other runs, which I saw while updating it. My facts below come from my own fetches.)

**Limits of this run (be honest):** the browser tool (Playwright) was denied in this unattended session, so I could NOT open the pages in a real browser, view the network tab, measure page weight, load time or 390 px behaviour. I read the pages as text through a fetch tool (HTTP 200, no raw script tags). Items marked *unverified* need a browser check.

## Plain-language summary (for the owner)

- **The site loads** and is a real, large library: it says "167 templates, 8 free". Price shown: **$299 one-time ("lifetime")**; the $12/mo yearly you saw is consistent with that tier list but I only saw the $299 on the page.
- **It is not Webflow.** The template pages list "React + Vite" as the stack, and the site itself looks like Next.js. Nobody needs Webflow for this.
- **Most of these are not "video that plays as you scroll".** They are small live 3D programs (WebGL / Three.js) in the browser: the water (Ripple House, a koi pond), the milk (Goldie: glossy milk letters that wobble under your cursor), the rain (Hushfall: rain particles in a 3D forest). They react to the mouse or touch as much as scroll.
- **The "character looks where you point" ones** are different and cheaper: a ready-made set of pictures (e.g. Scowlby, a grumpy puppy: 97 pictures; Marmalade: 45 pictures; Pouterby: 190) shown one at a time on a canvas, picked by where your pointer is. Those follow the **pointer**, not the scroll.
- **How people make them:** they describe the effect to an AI coding tool (Claude/Cursor), which writes the code. Scrolltide sells the *prompts* ("unlock the full prompt on any plan"), not just files. For picture sequences, AI makes the character or object, AI video makes the turn, then free software cuts it into pictures.
- **Can we offer one?** Yes, the picture-sequence kind (character turns, a pour, a product spin) is realistic with our PC and our Next.js app, and can stay light on phones (~1 to 1.5 MB). The true 3D water/rain/milk kind is heavier, riskier on phones and not worth it for barbers and salons.
- **Template library as a business?** Honest take: not now. See section 5. Make ONE showpiece demo first.

## 1. What Scrolltide is (verified by fetch, not browser)

| Item | Finding |
|---|---|
| Loads? | Yes. `/templates` HTTP 200 (~51 KB HTML). Template pages `/templates/goldie`, `hushfall`, `scowlby`, `ripple-house` also 200. |
| Size | "167 templates in the library, 8 of them free." Tiers shown per template: Premium or Free. |
| Price | Header: "Early access, Lifetime access $299 one-time". Some 3D templates "included with Yearly and Lifetime, not Monthly". "Join 19,500+ builders" (their claim). |
| What you buy | Access to the templates and the **prompt** for each ("Unlock the full prompt on any plan"). Prompts are locked for non-members. |
| Framework | Not Webflow, not Framer. Stack tags: `react`, `vite`. Image URL shape (`/_next/image`) suggests the marketing site is Next.js (inference). |

### Owner-named effects

| Owner's example | Template(s) | How it is built (from page text) |
|---|---|---|
| Water | **Ripple House** (top-down koi pond, "raw WebGL2", ripples + shader); Murk (jade pond) | Real-time **WebGL2 shader**. Not frames. |
| Milk | **Goldie** (bottled-milk hero, pouring stream, jelly-wobble letters) | **Three.js / WebGL** (tags: webgl, threejs). |
| Rain | **Hushfall** (rainfall observatory, cloud-forest gorge, weather switch) | **Three.js + GPGPU particles** (GPU-simulated drops). Heaviest kind. |
| Character turns with direction | **Scowlby** (puppy, "97-frame sequence scrubbed on a canvas by pointer position, crossfaded"), **Marmalade** (felted character, 45 WebP frames), **Pouterby** (monkey, 190-frame look-around loop), Otis (free cartoon face) | **2D `<canvas>` image sequence**, frame chosen by pointer position. |

*Unverified (needs a real browser):* actual network weight, frame file sizes/format for Scowlby etc., whether GSAP/Lenis are used, the 390 px behaviour, and load time. Their listing previews may be recordings rather than live demos (I could not confirm).

## 2. The production pipeline people use

**A. Picture-sequence (the cheap, reliable kind)**
1. Make a key image (AI image model: FLUX, Midjourney, GPT image, Nano Banana, etc.).
2. Animate with AI video (Veo, Kling, Runway, Higgsfield, or local Wan 2.2) using a start frame and an end frame; for "turns its head" make a 360 turntable or a left to centre to right clip.
3. Cut the video into frames with **ffmpeg**, convert to **WebP** (cwebp / libwebp), about 45 to 200 frames, resized to about 1280 px wide or less.
4. A small script preloads the frames and draws frame N on a `<canvas>`, N coming from scroll progress or pointer X. For "faces the direction you move", pointer X (or scroll direction) maps to the head-turn frames.
5. Smooth scrolling: **Lenis**; scroll timing: **GSAP ScrollTrigger**.

Current sources (found by search this run):
- GSAP official helper, scrub a canvas image sequence: https://gsap.com/docs/v3/HelperFunctions/helpers/imageSequenceScrub
- Codrops, video to frame sequences with preloading (OPTIKKA): https://tympanus.net/codrops/2025/10/16/creating-smooth-scroll-synchronized-animation-for-optikka-from-html5-video-to-frame-sequences/
- Next.js 15 + GSAP + canvas, ffmpeg 12 fps to ~61 WebP frames: https://dev.to/pratham7711/how-i-made-a-scroll-scrubbed-video-portfolio-fast-nextjs-15-gsap-canvas-1mj6
- Codrops, cinematic 3D scroll with GSAP: https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/
- Frontend Masters lesson on animating an image sequence: https://frontendmasters.com/courses/winning-websites/animate-an-image-sequence
- Webflow's own AirPods-style GSAP sequence example: https://webflow.com/made-in-webflow/website/gsap-video-animation-on-scroll
- Ready-made components: Framer "Image Scroll Scrub" https://www.framer.com/marketplace/components/image-scroll-scrub ; ReactBits Frame Scrub https://pro.reactbits.dev/docs/components/frame-scrub
- An agent "scroll-sequence" skill (ffmpeg probe, 150 to 300 WebP frames at ~80%, scaffold page; suggests keeping total ≤ ~40 MB, which is far too big for our budget): https://skillsmp.com/creators/cyranob/site-craft-skills/skills-scroll-sequence
- I found no good source on the Veo/Kling start/end-frame step itself; check each tool's docs.

**B. Real-time 3D (water, rain, milk)**: Three.js or raw WebGL2 with shaders and GPU particles; written by an AI coding tool from a long prompt. No frames, but heavier JS, GPU-hungry, battery-hungry on phones, and hard to debug. This is what Scrolltide sells prompts for.

## 3. Compare with our demos and what one would take

Our demos (`lib/demo/*.ts`, 9 data files; `app/demos`, `app/demo-shop`): site JSON rendered by shared templates, animation via the Motion library (`components/portal/Stars.tsx`, `HomeVideos.tsx` use it), plus about 14 MB total in `public/` (mostly videos like `bookfront-intro.mp4`; the demo photos themselves are small). Low effort per demo (data, not code), light weight. No canvas or scroll-scrub exists today. I did not measure demo page weight in a browser.

To make ONE Scrolltide-style demo (picture-sequence kind):
- **Stack:** Next.js client component with a `<canvas>`, `requestAnimationFrame`, no new dependency needed for ~60 frames (plain scroll progress to frame index). GSAP/Lenis only if we want fancier timing (a new dependency; say why before adding, per CLAUDE.md).
- **Frames:** generate locally on the RTX 5090: FLUX for key frames (e.g. a barber chair, scissors, pouring a hot towel steam, or a character) and Wan 2.2 for the motion; ffmpeg to WebP.
- **Budget:** 40 to 60 frames, 720 px wide (phone), WebP q≈70 ≈ 15 to 30 KB each, so **~1 to 1.5 MB**. Load first frame immediately, preload the rest lazily; desktop gets a larger set or the same set.
- **Phone:** canvas draw is cheap; main risks are memory with big frame counts and iOS Safari scroll jank. Test on a real phone.
- **Fallbacks and a11y:** `prefers-reduced-motion` shows one still poster frame; no-JS shows the poster; canvas gets an `aria-label`/text alternative; content must never depend on the animation. Respect rule 6 (public pages cached): frames are static files, cacheable.
- **Effort estimate (mine):** 1 to 2 days for the first demo including generation experiments; the code is about 100 lines.

## 4. (Prototype skipped per instructions.)

## 5. Template-library business, honest take

- **Who sells:** Scrolltide (167 templates, $299 lifetime access, prompts included); Webflow marketplace (scroll-animation templates seen from free up to about $129, typically $34 to $149; a one-time license with single-use terms); Framer marketplace components (e.g. Image Scroll Scrub); Flowradar lists 237 Webflow scroll-animation templates.
- **Library size:** buyers expect depth; Scrolltide is at 167. A credible launch is about 20 to 30 plus a steady drip. At our pipeline (generate, cut, wire up, test on a phone) that is realistically 1 to 3 days per template, so roughly 1 to 3 months of full-time work before it looks like a library.
- **Licensing pitfalls:** AI-generated assets: copyright protection for purely AI output is weak/unsettled, and each AI tool's terms differ (commercial use, Wan/FLUX open-model licences: check FLUX.2 [klein] terms before selling frames); fonts need a commercial/web licence (use open-licence fonts); don't reuse anyone's character/brand lookalikes; their prompts are paid content, so don't copy them.
- **Fit:** it is a **separate product** (designers and agencies buying templates) with a different customer, support and marketing than Bookfront (shop owners who want a site done for them). Bookfront's edge is "no deploy, booking included"; a template store would split focus before the first paying shop (launch target Nov 27 has passed, so first clients matter more).
- **Verdict:** don't build a library now. Make one showpiece demo as a sales hook for salons and barbers; if it gets reactions, offer it as an optional "animated hero" add-on and revisit selling templates later. Parking-lot, not MVP (scope guard).

## 6. My ranked top 3 approaches for Bookfront

| # | Approach | Effort | Cost | Page weight | Phone | Risk |
|---|---|---|---|---|---|---|
| **1** | **Scroll-scrubbed WebP frame sequence on `<canvas>`**, ~50 frames from a local AI video (Wan 2.2/FLUX + ffmpeg), plain JS, reduced-motion poster | 1 to 2 days | $0 (own GPU) | ~1 to 1.5 MB | Good | Low. Licence check on models; memory if frame count grows |
| **2** | **Pointer/scroll-direction character sequence** (head turns left/right; 45 to 100 small frames, canvas), as a hero for a demo site | 2 to 3 days | $0 | ~1 to 2 MB | Good (touch drag instead of hover) | Medium. Needs consistent character renders; no mouse on phones, so it must map to scroll or drag |
| **3** | **Looping/scroll-scrubbed `<video>` (muted MP4/WebM)**, no canvas | ½ day | $0 | 1 to 3 MB for a short 720p clip | Fair (seeking jank on iOS) | Low to medium. Simplest, but scrub smoothness is worse than frames |

Not recommended: real-time WebGL/Three.js water, rain or milk (heavy on phones, GPU/battery cost, hard to maintain, big effort, no booking benefit).
