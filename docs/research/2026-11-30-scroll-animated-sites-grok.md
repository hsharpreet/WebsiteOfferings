# How sites like Scrolltide move, and whether Bookfront should offer that

Checked 2026-11-30 by Grok. Independent look. No purchase, no sign-up, no template download, no code copied.

## In plain words

Scrolltide is not Webflow, and it is not a website we can hand to a barber. It is a shop of recipes. A developer copies a long prompt into Claude, Cursor or v0, and the tool writes a React page. They charge **$39 a month**, **$144 a year ($12 a month)**, or **$299 once**. The page said 167 templates, 8 of them free, and "19,500+ builders". I opened the library and the six examples you named. They loaded.

What you liked is real, and it is harder than our current demos. Our demos slide photos and simple shapes as you scroll. Theirs are mostly **drawn live by the graphics chip**: water that ripples under the pointer, milk that wobbles like jelly, rain made of particles, a stone head and a man made of dots that turn toward the pointer. Only the cartoon woman (`either.`) is a film cut into frames. The pages on scrolltide.co do not run that graphics live. Each card is a **screen recording** (an MP4). The recipe itself is locked until you pay. I did not pay, so I did not run the live water, milk or rain. I watched the recordings and read the public labels on each template.

**Do not start a template store.** That is a different business, for developers, and their terms say you cannot resell their recipes. One showpiece on our own demos page, later, is the part that helps Bookfront. The way to make that one is a short clip turned into about 50 pictures and played by the scrollbar. The 5090 can make the clip. A salon site should stay as light as the pages we already ship.

## Ranked top 3 for Bookfront

| Rank | Approach | Effort | Cost | Page weight | Phone | Risk |
|---|---|---|---|---|---|---|
| 1 | One scrollbar film: about 48–72 WebP frames drawn on a canvas. A chair, shears or a pour. Not a person's face. | About half a day to wire once the frames exist. A few hours on the 5090, or one real phone clip. | $0. Wan 2.2 and FLUX.2 klein 4B are already on the PC and are Apache 2.0. No new library. | Phone set under about 1.5 MB. Desktop set under about 3 MB. A still shows first. | Good, if we keep the frame count low and skip it when the phone asks for less data. | Low. Looks like a film, not like their water shader. AI hands can look wrong, so prefer a real clip of an object. |
| 2 | One short video whose playhead follows the scrollbar. | An afternoon. | $0. | One file, often 2–8 MB. Their own recordings of the heavy 3D pieces were 7.6 MB and 9.4 MB. | Weaker. Phones, especially iPhones, often jump or stall when a page seeks around inside a video. Tutorials use frames for this reason. | Medium. Faster to make, easier to regret on a phone in a shop. |
| 3 | Live 3D, the way their water, milk, rain and turning heads actually work (Three.js or raw WebGL). | Several days to a week **per scene**, and a new skill we do not use anywhere else. | $0 in software (Three.js is free). The cost is time. Their 3D recipes are on the $144/year plan, not the $39 month, and we must not resell them. | The download can be smaller than a film (code plus one texture). The phone's graphics chip does the work instead. | The risky one. Particle rain and a 100,000-dot portrait are exactly what makes a mid-range phone hot and stuttery. Needs a still picture fallback. | High. Beautiful, and a poor fit for a $500 site that must open fast and take a booking. |

Recommendation: **rank 1, once, on our demos page, after we have paying shops.** Rank 3 is what you were looking at. It is the wrong default for every client site. Rank 2 is the trap that feels easy and then fails on a phone.

## Did the site load?

Yes.

- Library: [https://www.scrolltide.co/templates](https://www.scrolltide.co/templates). Title "Animated hero section templates for React · Scrolltide". Document finished in **696 ms**. The HTML document was about **40 KB**. Not Webflow: no Webflow markers, scripts come from `/_next/static/chunks/` (Next.js, Turbopack). **167** `<video>` tags, **0** canvases on the library page.
- A template page, `saanjh`, finished its document in **347 ms** (about 13 KB). Again Next.js, not Webflow, no canvas, no iframe of a live demo.
- Phone width **390×844**: horizontal overflow **0 px**. The preview sat at **339×197** CSS pixels. I started `saanjh` and it played. The marketing page is fine on a narrow screen. That does not tell us whether the live water shader is fine on a phone, because the live shader is not on this page.

Their own "Why Scrolltide" page says every preview is a recording of the real build, not a mockup. The files sit on Cloudflare R2 (`pub-1e5b4001b36b47e28e6a2fb775966a79.r2.dev`). I measured them with the browser's range response (`Content-Range`), not by saving the files.

## The six you named

Order on the library page, which matches what you described.

### 1. Water — `saanjh` (premium)

What the recording shows: a painted dusk over a lake palace, the word UDAIPUR in tall cream serif letters, a small boat, birds. Their text says the water ripples under the pointer, mirrors the palace and the boat, petals fall, and a click floats a lamp or sends pigeons around the domes.

How it is built: **not** a stack of droplet frames. Public labels: `webgl`, `shader`, `water`, `ripple`, `parallax`, `painting`, `react`, `vite`. A painted picture plus a live water shader. Pointer-driven, not a scrollbar film.

Recording: **760,497 bytes (743 KB)**, 9.5 s, 1280×747. Poster at 1920-wide WebP: **49,870 bytes**.

### 2. Milk — `goldie` (premium)

What the recording shows: giant glossy letters G, O, L, D, I, E, a glass bottle, a splash, on a warm yellow ground. Whole / Light / Froth chips. Their text says the letters, bottle, pour, splash and swirls wobble like jelly under the pointer, and switching flavour replays the pour.

How it is built: labels `webgl`, `threejs`, `jelly`, `wobble`, `cursor`, `react`, `vite`. A Three.js jelly sim. Not a filmed pour.

Recording: **685,339 bytes (669 KB)**, 9.4 s, 1280×756.

### 3. Rain — `Hushfall` (premium, 3D, yearly and lifetime only)

What the recording shows: a dark mossy stump in a forest, white streaks of rain, small objects, a "LIVE WEATHER" switch. Their text says five objects take turns on the stump, burst into dripping particles on hover, and a weather switch drives rain on the sections below, including rain on glass.

How it is built: labels `threejs`, `webgl`, `particles`, `gpgpu`, `rain`, `react`, `vite`. Rain is simulated on the graphics chip (many particles), not a looped rain video.

Recording: **3,274,585 bytes (3.12 MB)**, 26.4 s, 1280×754. Longest of the six because the page has several 3D sections.

### 4–6. The three that "turn to look"

You read them as a character moving with the scroll, face turning that way. The public text says the head follows the **pointer** (or, on Heliotrope, the sun). Scroll still moves the page. The face is not described as keyed to scroll direction. Two different tricks get confused here, and only one of them is what these three do.

**Heliotrope** (3D, yearly and lifetime). A marble bust in a harsh two-tone dot pattern, turning. Labels: `webgl2`, `glsl`, `dither`, `sculpture`, `cursor`. A scanned bust drawn live, not frames. Recording **8,012,744 bytes (7.64 MB)**, 9.3 s, 1280×763.

**Valente** (3D, yearly and lifetime). A bearded man made of points in front of a huge Bodoni word. Their text: **100,000+** depth-mapped light points, head follows the pointer, a click sends a ripple. Labels: `point-cloud`, `webgl2`, `glsl`, `cursor`. Recording **9,827,444 bytes (9.37 MB)**, 11.3 s. These two recordings are heavy because they are videos of a live scene. The live scene itself is code plus a depth image, which can download smaller and then work the phone's graphics chip hard.

**either.** (premium, in the core library). A flat cartoon woman with a brown bob. "Stay in." is dark and "Go out." is pale while she looks one way. Their text: built from **real filmed frames**, she turns her head to follow the pointer, and small copies of her watch you down the page. Labels: `frame-sequence`, `canvas`, `cursor`, `mascot`. This is the one that matches "export frames, draw them on a canvas". The pointer picks the frame (a turntable), rather than the scrollbar. Recording **721,324 bytes (704 KB)**, 11.1 s, 1280×754.

None of the six use Lottie, Rive or Spline in their public labels. I saw no Lenis or GSAP script on the marketing pages. Those libraries show up in their recipe stack (React, Vite, Tailwind, Framer Motion, GSAP, Three.js, Lenis), which third-party directories and their own FAQ repeat. The FAQ (read today) says most prompts build on Vite with Tailwind and Framer Motion, and several target the Next.js App Router. You get the prompt and, on a paid plan, the source. Monthly does not include the 3D collection. Hushfall, Heliotrope and Valente are marked that way on the page.

A free cousin, for the film technique only: their public skill describes **NAÏADE** as a **481-frame** film played by the scrollbar. I did not download that skill or those frames. Its preview recording was **2,551,711 bytes (2.43 MB)** and 31.5 s. 481 frames is the size trap. If each frame is a 40 KB WebP, the page is about 19 MB before anything else.

## How people make this

Two pipelines. The six you picked are mostly the first.

**Live graphics.** Draw a picture or a 3D model. A shader or a particle system moves it every frame. The pointer's position is a number the shader reads, so water ripples where the finger is, jelly wobbles, a head yaws toward the finger. Nothing is a JPG sequence. Tools: Three.js, React Three Fiber, or raw WebGL2. This is `saanjh`, `goldie`, `Hushfall`, `Heliotrope`, `Valente`.

**A film on the scrollbar (or on the pointer).** Make a 2–4 second clip. Pull the frames out. As the visitor scrolls, the page draws frame 1, then 2, then 3. Scroll up and it plays backward. Apple's product pages made this famous. `either.` uses the same frame idea, but the pointer picks the frame so the face turns. A scroll-direction turn is the simpler cousin: two clips (looking down the page, looking back up) or a short turntable, and the sign of the scroll picks which side you show. That is not what their three heads claim to do. They follow the pointer.

A practical pipeline on our PC, for rank 1 only:

1. A still from FLUX.2 [klein] 4B, or a real photo. Not the 9B weights (those are non-commercial on the card we already checked).
2. A short move from Wan 2.2, which is already in ComfyUI. The Wan 2.2 card on Hugging Face says Apache 2.0 and that they claim no rights over the output. We are still responsible for what it depicts. Do not generate a real customer's face.
3. FFmpeg exports WebP frames. Two sizes: about 720 px wide for a phone, about 1280 for a desk.
4. A small Next.js client component draws one frame on a `<canvas>` from scroll position. The words stay real HTML on top, not baked into the picture.
5. `prefers-reduced-motion`: show the still, do not download the rest, do not pin the page.

People also smooth the scroll with Lenis and drive the frames with GSAP ScrollTrigger. We already have the `motion` package. Adding GSAP would be a second animation library for the same job. A short scroll listener is enough for one film.

## Libraries and lessons (checked today, not from memory)

- GSAP ScrollTrigger, including a ready-made image-sequence helper. Free for ordinary commercial sites since 30 April 2025, plugins included. It is not open source. The licence forbids building a visual animation tool that competes with Webflow. A client site is fine. [Standard licence](https://gsap.com/community/standard-license/), [GSAP is free](https://gsap.com/pricing/), [Webflow's note](https://webflow.com/updates/gsap-becomes-free), [helper on CodePen](https://codepen.io/GreenSock/pen/VwgevYW).
- The clearest old walkthrough of Apple's frame trick: [CSS-Tricks, AirPods sequence](https://css-tricks.com/lets-make-one-of-those-fancy-scrolling-animations-used-on-apple-product-pages/). A 2026 write-up with reduced motion and a smaller phone frame set: [gsapvault](https://gsapvault.com/blog/scroll-image-sequence-tutorial). A survey of 13 ways, 1 Nov 2026: [aicssanimations](https://www.aicssanimations.com/guides/apple-style-scroll-animations).
- Lenis, smooth scroll, MIT, meant to share one clock with ScrollTrigger. Leave it off on phones. Native scrolling already feels right there, and intercepting the finger fights the browser. [Lenis](https://github.com/darkroomengineering/lenis), [Next.js wiring notes](https://www.madeforaward.com/blog/lenis-smooth-scroll-gsap-scrolltrigger-nextjs).
- Three.js (MIT) for the live 3D path. We do not depend on it today.
- Scrolltide's free skill, public readme only: [github.com/scrolltide/ai-studio-skill](https://github.com/scrolltide/ai-studio-skill). It says the instructions are MIT and the nine included builds stay © Scrolltide: use them on your own sites, do not redistribute them as templates. I did not copy any of it into this repo.
- FFmpeg for the frame export. Already the normal tool. No new account.

Weight lesson from the 2026 GSAP frame tutorial: a 1600×900 frame decodes to about 5.8 MB in memory. Ninety of those, all decoded, is hundreds of megabytes. A phone will not hold that. WebP (or AVIF) on the wire, a short frame count, and a smaller phone set are the whole performance plan. Transfer size and decoded size are different. A 30 KB WebP can still expand to about 1 MB decoded.

## What our animated demos are

Five scroll scenes, all in `components/site/`, all on the `motion` package we already ship. No GSAP, no Lottie, no Three.js, no canvas film. Each one already bails out for reduced motion.

| Scene | Shop | What it does | Pictures |
|---|---|---|---|
| `BarberAssemblyScene.tsx` (8 KB of code) | Northline Barber | Shears, comb, clippers and a razor slide in as you scroll. Shapes, not a video. | None |
| `TownhomeTiles.tsx` (7 KB) | Rowan Court | Three houses rise. CSS boxes. | None |
| `NailDripScene.tsx` (5 KB) | Velvet Nails | One photo. A drip loops even when the page is still. Scroll eases the photo and spreads three colour dots. Section is 150% of the screen tall. | `nail-gloss.jpg`, 161,286 bytes |
| `DentalSparkleScene.tsx` (5 KB) | Brentwood Dental | One smile photo scales up and a shine wipes across. 165% of the screen tall. | `smile.jpg`, 221,633 bytes |
| `CarScrollScene.tsx` (4 KB) | Apex Auto | Four photos cross-fade on a **timer** (4.8 s each), not on the scrollbar. | 276,899 + 265,998 + 269,137 + 248,302 bytes. About **1.01 MB** for four files. |

Unique pictures for all five scenes: about **1.41 MB**. That is one Heliotrope preview recording, and far less than a 481-frame film. The "heavy" feeling is full-bleed photos and tall sticky sections, plus the time it took to design each scene by hand. It is not a graphics engine.

They will never feel like `goldie`. They also will not pin a shop's phone at 10% battery. For a paying client, keep this. For one sales demo, add rank 1 beside them, do not replace them.

## What one Scrolltide-style demo would need

- Stack: the Next.js app we have. A client component. Canvas. Scroll position from `motion`'s `useScroll`, which we already use, or from the browser. No new dependency.
- Frames: Wan 2.2 on the 5090, or a 3-second tripod clip of a real chair, cape or bottle. FFmpeg to WebP. FLUX.2 klein 4B only if we need a drawn still first. Not klein 9B.
- Budget: poster under 80 KB, shown immediately. Phone frames ≤ 1.5 MB total. Desktop frames ≤ 3 MB, and only if the screen is wide. 48–72 frames. Not 200, not 481.
- Phone: one frame drawn per scroll tick. Do not animate width or height. Do not run Lenis. If `prefers-reduced-motion` or save-data, stop at the poster.
- Fallback: the poster is the page, with the headline in real text. The film is decoration.
- Access: the canvas is `aria-hidden`. The shop name and the book button are HTML. No sound.

Skip building it in this run. This note is the research only.

## A template library, honest take

Scrolltide sells recipes and source to people who already use an AI coding tool. Prices on their pricing page today: monthly **$39** (regular $59, renews at $39, 10 new premium templates a week, no 3D), yearly **$144** (**$12/month**, unlimited, 3D included), lifetime **$299** (regular $449). No refunds, including a renewal you forgot to cancel. Licence is personal and client sites. You may not resell the templates or the prompts, and you may not use their preview videos in your own ads. FAQ, same day.

Other places sell a finished site, not a prompt. A 2026 count of the Webflow marketplace put most paid templates at **$49 or $79**. Framer and ThemeForest sit in a similar one-time band, often tens of dollars, sometimes around $129 for a fancier theme. Those buyers still need a Webflow or Framer plan on top. A hosted "scroll site" builder, scrollytelling.ai, advertises plans from about $12 a month. That page is their comparison, so treat the figure as their marketing.

A library looks empty at 5 pieces. Scrolltide is at 167 templates plus a new one every Friday, and they still sell a subscription rather than a single file. Our frame pipeline can produce a decent scrollbar film in half a day once it exists. It cannot produce their water shader, their jelly milk or their rain on that schedule. Those are bespoke graphics, a few days to a week each, and they are the ones you actually pointed at.

Licences. Wan 2.2 and FLUX.2 klein 4B: Apache 2.0, commercial use, we own the duty to not depict a real person or a brand we do not have rights to. Klein 9B: non-commercial, do not use. Fonts: use the type we already ship. Do not lift their Bodoni or their grotesk. Do not copy their source. Even a "make it like goldie" prompt that pastes their recipe into our repo would break their terms.

Fit. A salon owner does not want a prompt library. They want a page that loads on the phone at the front desk and takes a booking. A cinematic hero can help **us** sell. Selling templates would be a second product, aimed at developers, with support, a licence, refunds and a weekly drop. That fights for the same hours as the first paying shops. Your own line was the right one: not until there are real clients, and even then the first step is one demo on our site, not a store.

## Sources

- [scrolltide.co/templates](https://www.scrolltide.co/templates), [/templates/saanjh](https://www.scrolltide.co/templates/saanjh), [/goldie](https://www.scrolltide.co/templates/goldie), [/hushfall](https://www.scrolltide.co/templates/hushfall), [/heliotrope](https://www.scrolltide.co/templates/heliotrope), [/valente](https://www.scrolltide.co/templates/valente), [/either](https://www.scrolltide.co/templates/either), [/pricing](https://www.scrolltide.co/pricing), [/faq](https://www.scrolltide.co/faq), [/why-scrolltide](https://www.scrolltide.co/why-scrolltide). Opened 2026-11-30.
- [Scrolltide AI Studio skill readme](https://github.com/scrolltide/ai-studio-skill). Public text only.
- [Wan2.2-T2V-A14B model card](https://huggingface.co/Wan-AI/Wan2.2-T2V-A14B) (Apache 2.0). FLUX.2 klein 4B vs 9B: our note `docs/research/2026-11-29-pc-uses.md`, from Black Forest Labs, 15 Jan 2026.
- GSAP, Lenis, CSS-Tricks and the two 2026 frame tutorials linked above.
- Webflow template prices: a Nov 2026 marketplace count summarised at [webyansh.com](https://webyansh.com/post/best-webflow-templates) (most paid templates $49 or $79). Useful as a band, not as our price list.

## Not done

No prototype. No app code. No sign-up. No decision filed. This is advice for the comparison of the three research notes, not a change to what we sell.
