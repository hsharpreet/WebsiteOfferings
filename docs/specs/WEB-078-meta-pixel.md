# WEB-078 — Meta pixel behind marketing consent

Built 2026-11-26 (run 40). Stays off until `NEXT_PUBLIC_META_PIXEL_ID` is set and the site is rebuilt.

## Steps

- [x] Marketing is its own consent flag (version 2). Essential only and Analytics only do not load the pixel.
- [x] Pixel script loads only after marketing consent, only on bookfront.ca, only with a digit pixel id. No noscript image. Automatic config is off.
- [x] Events: PageView, ViewContent on /pricing, Lead on /request step 1, InitiateCheckout on the way to Stripe, Purchase on the thank-you and onboarding pages (CAD, session id as event id). No name, email, or phone.
- [x] Privacy copy names the Meta Pixel in EN/FR/ES.
- [x] Tests cover the load gate and the events.

## Not in this card

Server-side Conversions API is WEB-082.
