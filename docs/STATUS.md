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
- **Checkout build.** Slice 1 done. Slices 2–4 (Stripe wiring, webhook, onboarding persistence)
  blocked on Harry creating the Stripe account + sharing `sk_test_…`/`pk_test_…` and the 4
  prices + CHRISTMAS coupon.

## Known bugs / risks
- 2 pre-existing lint errors in abandoned `components/site/SignatureReveal_*_backup.tsx` files
  (not from this work). Cleanup pending Harry's OK to delete the `_backup.tsx` clutter.
- Stripe coupon rounding: a 60% *percentage* coupon on $499 charges $199.60, not the advertised
  $199. Use an **amount-off** coupon (or a round base price) when configuring CHRISTMAS.
- Payment flow touches billing → `security-reviewer` required before launch.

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
