# Meta lead ad images: "free homepage mock-up"

Request: `docs/requests/2026-12-13-2320-m2-meta-ad-images.md`. Rules: `docs/media/AD-RULES.md`.

## Files (PNG, with HTML source of each)
- Version A (no prices): `a-1080x1080.png`, `a-1080x1350.png`, `a-1080x1920.png`
- Version B (adds the offer line): `b-1080x1080.png`, `b-1080x1350.png`, `b-1080x1920.png`
- `render.mjs` builds the HTML (`a-*.html`, `b-*.html`) and the PNGs.

## Copy
- Headline: "Your website + online booking: set up and run for you." (colon instead of an em dash)
- Sub: "Nothing to learn."
- Badge: "Free homepage mock-up in 48 hours"
- Small line: "bookfront.ca · Alberta"
- B only: "Website from $20/mo with CHRISTMAS50 (until Dec 31)"
- Visual: the demo shop (demo-shop / demo6) booking sheet on a phone, from `media/daily/2026-12-06/screens/booking.jpg` (live site screenshot, 390 px, dark). The screenshot has its own "Demo site. Names, prices and reviews are samples." bar, cropped out of the phone; the service prices in it are sample prices of the demo barbershop, not Bookfront prices.

## Claims check
- No "24/7", "never miss a call", "always on", no AI-receptionist claim. Only: website, online booking, set up and run for you, free mock-up in 48 hours (the owner's offer in the request).
- Prices appear on B only. They are the NEW test-site prices (Website $400 + $40/mo, $20/mo with CHRISTMAS50, from bookfront-test.truagenticai.com). Live bookfront.ca still shows the old prices (Website $500 + $50/mo, CHRISTMAS60). **Run B only after that release is live and `lib/pricing.ts` shows $20/mo with CHRISTMAS50.** Use A until then. Pause B after Dec 31.
- Not checked: that the live homepage promises the 48-hour mock-up; confirm the offer is live before running either version.
- Canadian spelling, English only. Colours: night navy and pole red (stripe at left edge). Logo: `media/brand-kit/logo-dark-bg.png`, unaltered. Fonts: Unbounded + Onest.

## Safe zones
- 1080x1920: all text, logo and phone sit between y 290 and y 1474 (checked by the script against the 250 px top and bottom limits). Both 1920 files and `b-1080x1080.png` were looked at.
- Text is small: well under 20% of the image area.

## Re-render
`node media/ads/2026-12-meta-lead/render.mjs` from the repo root (needs `@playwright/test` and Chromium, already in the repo). Local only, no paid services.
