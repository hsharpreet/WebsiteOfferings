# Scroll-Sequence Canvas Prototype (Throwaway Proof)

Standalone proof of concept for Run 80 (`docs/research/2026-11-30-scroll-animated-sites.md`).
Not wired into the Next.js app, routes, or build.

## What is inside
- `index.html` — static HTML/CSS/JS page that preloads 60 WebP frames and scroll-scrubs them onto a pinned `<canvas>` with `requestAnimationFrame` damping, 3 caption beats, a live smoothness HUD, and a `prefers-reduced-motion` static fallback.
- `frames/frame_001.webp` … `frames/frame_060.webp` — 60 synthetic 960×540 WebP frames generated locally with FFmpeg (`gradients` + `geq` + `vignette`, no external or copyrighted assets).

## How to open locally
Open `prototypes/scroll-sequence/index.html` directly in a browser, or serve this folder locally:

```bash
npx serve prototypes/scroll-sequence
```
