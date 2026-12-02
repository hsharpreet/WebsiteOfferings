# 0028 Two Christmas codes: CHRISTMAS50 (monthly) and CHRISTMAS60 (prepaid year)

Date: 2026-12-02 · Decided by: Harpreet (D-024, Tg 1142 & 1145) · Supersedes the prepaid-only rule in ADR 0021.

- **CHRISTMAS50:** 50% off setup and monthly for the first 12 months, **billed monthly, cancel anytime** (paid today = 50% setup + 50% month 1). Month 13+ returns to regular monthly (or 30% off year-2 prepaid renewal).
- **CHRISTMAS60** (and legacy **CHRISTMAS** alias, which resolves to `CHRISTMAS60`): 60% off setup and 12 prepaid months paid up front; cancel anytime with unused prepaid time refunded.
- **Unchanged:** ends 31 Dec 2026 23:59:59 `America/Edmonton`, shared cap of 100 businesses across all codes (`CHRISTMAS50`, `CHRISTMAS60`, `CHRISTMAS`), +100 bonus AI minutes (300/mo) on both codes, packs / priority build / `.ca` domain never discounted, 7-day full refund, year-2 30% prepaid renewal.
- **Checkout & Stripe:** `/request` Pay step shows plain regular prices first with an empty coupon box and tap-to-apply "Available codes" underneath. `CHRISTMAS50` sends inline 50% setups + `STRIPE_COUPON_CHRISTMAS50` (50% off, repeating 12 months, restricted via `applies_to.products` to discounted recurring plan products only — NOT `.ca` domain) and verifies `session.amount_total === built.todayCents`.
- **Site & ops:** Home teaser is "Websites from $25/mo, cancel anytime" with a visible two-code offer block. All prices derived from `lib/pricing.ts`; EN/FR/ES copy, `/leads`, `/admin`, refund calculator, call guides, and Retell docs updated together (`WEB-114`).
