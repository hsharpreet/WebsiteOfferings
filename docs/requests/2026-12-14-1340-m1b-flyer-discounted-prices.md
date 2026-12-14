# M1b [media] · Christmas flyers: show the price after the discount
- From: owner (Telegram 14 Dec 13:12 UTC): "do you think we should be showing the pricing after the discount as well? So people would know how much they would end up paying with this offer." Agent: media-producer.

## Steps
- [x] 1. In the `-christmas` versions only (letter, half, card) of media/print/: each product card shows the regular price struck through and the CHRISTMAS50 price big in amber (Website ~~$400~~ $200 setup + ~~$40~~ $20/mo; Booking ~~$400~~ $200 + ~~$50~~ $25/mo; AI ~~$2,000~~ $1,000 + ~~$450~~ $225/mo), small line "with CHRISTMAS50, first 12 months, until Dec 31". Website + Booking line: "Both together: $360 setup + $40.50/mo with CHRISTMAS50". Non-christmas versions unchanged. Re-render, re-run verify.mjs, `## Result` with sizes + QR check.

## Result
**Done (14 Dec, unattended, Grok).** Christmas letter, half-page and card only. Source: `media/print/render.mjs`. Rebuilt PDF + 300 dpi PNG + HTML for all six (plain copy unchanged: still $400/$40, $400/$50, $2,000/$450, and "Extra 10% off").

Christmas product cards: struck regular price, CHRISTMAS50 price in amber. Website ~~$400~~ **$200** setup + ~~$40~~ **$20/mo**. Online booking ~~$400~~ **$200** + ~~$50~~ **$25/mo**. AI Receptionist ~~$2,000~~ **$1,000** + ~~$450~~ **$225/mo**. Line under the cards: "with CHRISTMAS50, first 12 months, until Dec 31". Bundle line: "Both together: $360 setup + $40.50/mo with CHRISTMAS50". The card drops the long blurb so the three prices and the QR fit; it keeps the logo, phone, email and bookfront.ca.

**verify.mjs** (pdf-lib, pngjs, jsqr):

| File | PDF page | PNG px |
|---|---|---|
| letter (+christmas) | 8.500 x 11.000 in, 1 page | 2550 x 3300 |
| half (+christmas) | 5.500 x 8.500 in, 1 page | 1650 x 2550 |
| card (+christmas) | 3.500 x 2.000 in, 1 page | 1050 x 600 |

All 6 PNGs: QR decodes to `https://bookfront.ca/request`. Christmas pages checked in a browser: dark background, no overflow, sale prices amber. Plain letter has no CHRISTMAS50 prices.

**Look at:** `media/print/bookfront-letter-christmas.png`, `bookfront-half-christmas.png`, `bookfront-card-christmas.png`. Hold until the pricing release is live. After Dec 31 use the plain files. Notion sync skipped: Notion tools were not available this run.
