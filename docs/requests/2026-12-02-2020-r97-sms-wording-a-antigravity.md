# Info text: owner picked wording A (from Kimmi, no price list)
- From: owner via Telegram, 2026-12-02 20:17 UTC (msg 1178: "Text pick A"). Wording from HQ msg 1164, based on owner + wife's notes (msg 1162).
- Agent: backend-dev (small). Run AFTER r96 (same files).

## Owner's wording notes (msg 1162)
"It's not Harry from Bookfront; it's going to be Kimmi ... not to send the pricing, like the 1, 2, 3 option. Rather than options, just say: custom website booking system with text confirmations and AI receptionist that would answer and book calls on your behalf 24-7 ... '24-7' could be numbers with the X in it. No pricing in here. For pricing ... bookfront.ca/pricing ... call this number, reply STOP to opt out ... our exclusive coupons ... website pricing starts from $20 per month ... prepaid yearly ... first 100 customers, it's 60% off ... 50% off and 60% off, 7-day full refund."

## Approved text A (EN, 435 chars, 3 segments)
Hi, it's Kimmi from Bookfront. We build a custom website, online booking with text confirmations, and an AI receptionist that answers and books calls for you 24x7. Christmas deal for the first 100 businesses: CHRISTMAS60 = 60% off, websites from $20/mo (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime. 7-day full refund. Pricing: bookfront.ca/pricing Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.

## Do
1. `lib/leads/text-info.ts`: the `all` text = text A above. "Kimmi" comes from the caller name field (default Kimmi), not hard-coded; "$20/mo" from `lib/pricing.ts` (CHRISTMAS60 basic monthly); phone, links, end-of-offer from constants. FR and ES translations in the same style, plain GSM-7 (no accented letters), ≤ 4 segments.
2. Single-interest texts (`website`, `booking`, `ai`) in the same A style, no price list: name, that service in one line, the two codes in one line ("from $20/mo" only for website/booking), 7-day full refund, pricing link, phone, STOP. ≤ 2 segments EN, ≤ 2 FR/ES. Keep the 4 interest buttons.
3. Update tests (caller name used, prices from constants, segment caps). Put all 12 texts with counts in `## Result`.

## Rules
No deploy, no real texts. Lint, typecheck, full tests. Update `docs/STATUS.md`, add `## Result` here.
