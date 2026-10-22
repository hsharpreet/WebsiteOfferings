# Status

_Last updated: 2026-10-22 by lead_

## Shipped recently
- **Calendar sync model decided (ADR 0010).** Portal/`appointments` table is the source of
  truth for availability — not the owner's calendar. Free one-way **iCal feed** (bookings →
  owner's Apple/Google/Outlook); two-way read sync is an on-request Cronofy/Nylas add-on.
  Website copy updated EN/FR/ES ("Calendar feed", not "Google Calendar sync").
- **Checkout-at-intake decided (ADR 0011).** Pay at the end of intake; show regular price,
  discount with public code **CHRISTMAS** (60% off, incl. add-ons); monthly starts at go-live.
- **Intake Slice 1 built & verified** (tsc clean, 7/7 pricing tests pass):
  - `lib/pricing.ts` → `computeQuote()` single source of truth (+ `lib/pricing.test.ts`).
  - Intake slimmed 6 → **4 steps** (type → contact → add-ons/delivery → review & pay) with a
    live price summary + `CHRISTMAS` promo field.
  - Services/team/hours moved to post-payment onboarding: `components/onboarding/OnboardingForm.tsx`
    + `app/onboarding/page.tsx`.
  - `.env.example` Stripe vars corrected (were stale $49/$79).

## In progress
- **Checkout build.** Slices 1 & 2 done and verified (tsc/lint/37 tests green). Slice 2 code:
  `stripe` SDK installed, `lib/stripe.ts` (lazy client), `lib/checkout.ts` (pure, unit-tested
  session builder) + `lib/checkout.test.ts`, `POST /api/checkout` (501 until configured),
  `/request/success` page, intake pay button wired (redirects to Stripe, falls back to the local
  confirmation until keys exist). **Blocked on Harry**: Stripe account + `sk_test_…`/`pk_test_…`,
  the 4 prices, and the CHRISTMAS coupon → then end-to-end verify + Slices 3–4.
- Cleaned up: deleted 8 abandoned `_backup.tsx` files; lint is now fully green.

## Known bugs / risks
- Stripe coupon rounding: a 60% *percentage* coupon on $499 charges $199.60, not the advertised
  $199. Use an **amount-off $300** coupon for the one-time setup (leaves priority untouched);
  use a separate **60% percent-off** coupon for the go-live subscription ($125→$50, $247.50→$99).
- Checkout can't be end-to-end verified until Stripe keys exist; `/api/checkout` returns 501
  meanwhile and the UI falls back gracefully.
- Payment flow touches billing → `security-reviewer` required before launch.
- Slice 3/4 also need the Supabase client wired (not yet present) to persist `site_requests`.

## Next up (suggested cards)
- **Slice 2**: `stripe` SDK + `POST /api/checkout` (one-time setup now + subscription anchored
  to go-live, `allow_promotion_codes`) + success/cancel pages.
- **Slice 3**: `POST /api/stripe/webhook` → flip `site_requests.payment_status`, store IDs,
  email Harry; enable Stripe-emailed invoices (business + GST/HST info).
- **Slice 4**: tie onboarding form to the paid request by token, persist to Supabase; security review.
- **Demo upgrades** (GSAP + Lottie): barber tool-assembly, auto Roadster silhouette, nail drip +
  stronger price-card contrast, Rowan Court scroll animation (ref: `inspiration/collections27towns`).
- **Onboarding/subscription setup doc** (write once payment flow is wired).
- Research done: toll-free number via **Twilio ~$2.15/mo** (cheapest; same account as SMS).

## Decisions made
- See `docs/decisions/` (through ADR 0011).
