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
