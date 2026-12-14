# M1 [media] · Printable flyer / handout for Bookfront (owner hands it to shop owners)
- From: owner (terminal), 13 Dec 2026: "can you create a banner for me that shows an image or something I could potentially print at some point and give to people if I want to?"
- Agent: media-producer. Rules: docs/media/AD-RULES.md (claims must match the site, D-025). Brand colours/fonts from the site.

## Wanted
- 1 printable flyer, US Letter portrait (8.5×11 in), print-ready PDF + PNG at 300 dpi, plus a half-page version (5.5×8.5 in) and a business-card-size leave-behind (3.5×2 in).
- Content: headline for salon/barber/spa owners ("Your website and online booking, set up for you"), 3 short benefit lines, the three products with regular prices from the site (Website $400 + $40/mo, Booking $400 + $50/mo, AI Receptionist) and "extra 10% off 2+ products", the CHRISTMAS50 line only if printed before Dec 31 (make a version without it too), a QR code to https://bookfront.ca/request, phone 403-713-1007, hello@bookfront.ca. A demo-site screenshot on a phone as the image. No home address.
- Output to media/print/ and a short note in `## Result`. HQ reviews before the owner sees it.

## HQ notes (14 Dec 12:00 UTC)
- Use the same brand as the approved ad images in media/ads/2026-12-meta-lead/ (charcoal #0e1214, amber #f0a202, logo-header.png, site fonts) and reuse booking-shot.png (Royal Fades booking screen) for the phone image. Reuse that folder's render approach (HTML → Playwright PNG/PDF).
- Prices = the NEW prices on the test site (release pending): Website $400 + $40/mo; Booking $400 + $50/mo (+$10/mo per extra staff); AI Receptionist $2,000 + $450/mo; extra 10% off Website + Booking together. Christmas version: "50% off with CHRISTMAS50 until Dec 31". Do not print the 60% code.
- Verify PDF page sizes and 300 dpi PNG pixel sizes with node and list them in `## Result`.

## Result
**Done (14 Dec, unattended). In `media/print/`:** `bookfront-letter`, `bookfront-half`, `bookfront-card`, each as `.pdf` + `.png` + `.html`, each with a `-christmas` twin (has the "50% off with CHRISTMAS50 until Dec 31" pill; the plain version has no promo). The 60% code is not printed anywhere.
- Look: charcoal #0e1214 + amber #f0a202, `logo-header.png`, Unbounded + Onest, Royal Fades booking screen in a phone (reused from `media/ads/2026-12-meta-lead/`).
- Copy: headline "Your website and online booking, set up for you." · "For salons, barbershops and spas" · 3 benefit lines · Website $400 + $40/mo, Online booking $400 + $50/mo (+$10/mo per extra staff), AI Receptionist $2,000 + $450/mo · "Extra 10% off when you take Website + Booking together" · QR + bookfront.ca/request · 403-713-1007 · hello@bookfront.ca. No home address. The card has headline, QR, contact (and the Christmas pill on its twin) but no prices or phone image (too small).
- Rebuild: `node media/print/render.mjs`. Check: `node media/print/verify.mjs <folder-with-pdf-lib,pngjs,jsqr>`.

**Verified with node (verify.mjs):**
| File | PDF page | PNG px (300 dpi) |
|---|---|---|
| letter (+christmas) | 8.500 x 11.000 in, 1 page | 2550 x 3300 |
| half (+christmas) | 5.500 x 8.500 in, 1 page | 1650 x 2550 |
| card (+christmas) | 3.500 x 2.000 in, 1 page | 1050 x 600 |
All 6 PNGs: QR decodes (jsQR) to `https://bookfront.ca/request`. Letter, half and card PNGs were looked at; no text overflow.

**Choices / what's left (for HQ):**
- Prices are the NEW test-site prices; live bookfront.ca still shows old ones until the pricing release. **Do not hand out until that release is live.** After Dec 31 use only the non-christmas files.
- "Extra 10%" is worded for Website + Booking together (HQ note), not "2+ products" (AI Receptionist is never discounted per `lib/pricing.ts`).
- Benefit lines claim only: we build and publish, online booking, text confirmations and reminders, cancel anytime. AI line: "during the hours you choose" (D-025). I did not claim a "free mock-up in 48 hours" because the live site doesn't confirm it.
- Dark full-bleed design: no bleed or crop marks, so a print shop needs 0.125 in bleed added; a home printer will leave white margins and use a lot of ink. A light, ink-saving version is possible if wanted.
- QR made with the `qrcode` npm package installed in a temp folder outside the repo (no project dependency added); output is `qr-request.svg`.
- Notion sync skipped: not run this unattended session (budget).
