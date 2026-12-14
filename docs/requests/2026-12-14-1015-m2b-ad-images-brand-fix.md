# M2b [media] · Ad images: returned by HQ, match the Bookfront brand
- From: HQ review of M2 (media/ads/2026-12-meta-lead/), 14 Dec 2026 10:15 UTC. Agent: media-producer. Brief: docs/requests/2026-12-13-2320-m2-meta-ad-images.md ("Brand colours/fonts from bookfront.ca").

## What passes
Headline, "Nothing to learn.", the red-pill offer wording, price line, bookfront.ca · Alberta, little text, safe zones. Keep the wording and layout.

## Fix
1. Colours/logo: use the site brand (dark charcoal background like bookfront.ca's header/hero, amber #f0a500-family accent for the offer pill and highlights, the square Bookfront logo mark + "Bookfront" wordmark exactly as in the site header; site fonts). Drop the navy background, the red, and the barber-pole stripe.
2. Phone: replace the old dark/blurry screenshot with a fresh, sharp capture of the Royal Fades booking page on the test site (https://bookfront-test.truagenticai.com/s/royal-fades, booking sheet open on "Choose a service"), captured at 2x device scale with Playwright (`npx playwright` is available; write the capture script inside media/ads/2026-12-meta-lead/).
3. Re-render all 6 (a- and b-, 3 sizes) with render.mjs. Verify pixel sizes (node: read the PNG header width/height) and note them in `## Result`.

## Result
**Changed** (all in `media/ads/2026-12-meta-lead/`): `render.mjs` (new palette, no stripe, new logo and phone sources), new `capture.mjs`, new `booking-shot.png` and `logo-header.png`, 6 re-rendered PNGs and HTML (a- and b- x 1080x1080, 1080x1350, 1080x1920). Wording and layout kept.
- **Colours:** read from the live bookfront.ca: header/hero charcoal `#0e1214`, amber `#f0a202` (the `#f0a500` family) for the offer pill, "Nothing to learn." and highlights, cream text. Navy, red and the barber-pole stripe are gone. Fonts are the site's Unbounded and Onest.
- **Logo:** the square grid mark + "Bookfront" wordmark captured from the live header (6x scale, underline removed). Not the older `media/brand-kit` wine/brass logo, which no longer matches the live site.
- **Phone:** fresh capture of https://bookfront-test.truagenticai.com/s/royal-fades, "Choose a service" sheet open, 390x780 at 2x (780x1560 px), via `capture.mjs`.
- **Checked:** PNG headers read with node: a- and b- are exactly 1080x1080, 1080x1350, 1080x1920. 1920 safe zone passes (content y 290 to 1416 for A, 290 to 1474 for B; limit 250 to 1670). Eyeballed a-1080x1080, b-1080x1080, b-1080x1350, b-1080x1920.
- **Left:** the demo sheet has the site's own navy glass, so the phone panel is a little bluer than the charcoal. A faint red "Book" pill peeks above the sheet on the demo page. Not eyeballed: a-1080x1350, a-1080x1920.
