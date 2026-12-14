# M1b [media] · Christmas flyers: show the price after the discount
- From: owner (Telegram 14 Dec 13:12 UTC): "do you think we should be showing the pricing after the discount as well? So people would know how much they would end up paying with this offer." Agent: media-producer.

## Steps
- [ ] 1. In the `-christmas` versions only (letter, half, card) of media/print/: each product card shows the regular price struck through and the CHRISTMAS50 price big in amber (Website ~~$400~~ $200 setup + ~~$40~~ $20/mo; Booking ~~$400~~ $200 + ~~$50~~ $25/mo; AI ~~$2,000~~ $1,000 + ~~$450~~ $225/mo), small line "with CHRISTMAS50, first 12 months, until Dec 31". Website + Booking line: "Both together: $360 setup + $40.50/mo with CHRISTMAS50". Non-christmas versions unchanged. Re-render, re-run verify.mjs, `## Result` with sizes + QR check.
