# 0027 CHRISTMAS cap 100, prices rise Jan 1, and 1 small edit a month

Date: 2026-11-26 · Owner answers D-012 to D-015 in `docs/DECISIONS.md`.

- **Cap 100 (D-013):** `CHRISTMAS_CAP` in `lib/pricing.ts` is lowered from 1,000 to 100 (checkout enforces `>= CHRISTMAS_CAP`). All site, Terms, `/offer`, `/leads` and FAQ copy uses 100 in EN/FR/ES.
- **Launch prices end Dec 31 (D-012):** Keep 60% off setup and monthly through 31 Dec 2026 (`COUPON_ENDS_MS`). Added "Launch prices end December 31. Prices go up on January 1, 2027." (EN/FR/ES) to `OfferBar` and the `/pricing` promo box, hidden automatically via `christmasPromoVisible()` / `couponOpen()` once `COUPON_ENDS_MS` passes. No 2027 prices invented.
- **1 small edit a month (D-014):** Custom Website ($50/mo) now includes 1 small edit a month (text, hours, prices, photo swap, up to ~15 min; no rollover; larger or extra changes are `EXTRAS.extraRevision`, $25). Applies only to Custom Website — Custom Website + Booking keeps its existing 2 change requests a month, and AI plans are unchanged.
- **Year-2 renewal (D-015):** No change; 30% off prepaid renewal stays as published (ADR 0022). D-016 ($1,000 + $130 Booking) remains open and untouched.
