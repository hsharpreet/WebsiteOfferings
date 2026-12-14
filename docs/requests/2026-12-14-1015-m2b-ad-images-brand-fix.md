# M2b [media] · Ad images: returned by HQ, match the Bookfront brand
- From: HQ review of M2 (media/ads/2026-12-meta-lead/), 14 Dec 2026 10:15 UTC. Agent: media-producer. Brief: docs/requests/2026-12-13-2320-m2-meta-ad-images.md ("Brand colours/fonts from bookfront.ca").

## What passes
Headline, "Nothing to learn.", the red-pill offer wording, price line, bookfront.ca · Alberta, little text, safe zones. Keep the wording and layout.

## Fix
1. Colours/logo: use the site brand (dark charcoal background like bookfront.ca's header/hero, amber #f0a500-family accent for the offer pill and highlights, the square Bookfront logo mark + "Bookfront" wordmark exactly as in the site header; site fonts). Drop the navy background, the red, and the barber-pole stripe.
2. Phone: replace the old dark/blurry screenshot with a fresh, sharp capture of the Royal Fades booking page on the test site (https://bookfront-test.truagenticai.com/s/royal-fades, booking sheet open on "Choose a service"), captured at 2x device scale with Playwright (`npx playwright` is available; write the capture script inside media/ads/2026-12-meta-lead/).
3. Re-render all 6 (a- and b-, 3 sizes) with render.mjs. Verify pixel sizes (node: read the PNG header width/height) and note them in `## Result`.
