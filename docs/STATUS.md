# Status

_Last updated: 2026-10-22 by lead_

## Shipped recently
- **Journey horizontal + readability + add-on spin:**
  - "Everything in every site" checklist now sits inside a **solid-backed glass panel**
    (`.portal-included-wrap`) so the copy reads over the colourful photo background.
  - Customer journey rebuilt **horizontal**: scattered zig-zag blocks (odd ones dropped lower)
    on a horizontal scroll track, joined by **animated dashed arrows** that swing down then up
    (an S) and drift/brighten on a loop. Collapses to a vertical column with plain down arrows at
    ≤640px (mobile-first rule kept). Old vertical `.portal-path` markup/CSS removed.
  - Add-on cards now do a **single 360° spin together** the first time the row scrolls into focus
    (`SettleRow` → `is-spinning`, `portal-spin-once`); the old shuffle is gone. Click-to-flip +
    5s auto-close still work. Reduced-motion disables the spin and arrow loops.
  - Verified: `tsc` clean, 47/47 tests, full `pnpm build` (all pages, CSS data-URIs parse fine).
- **Pricing + layout pass:** included checklist moved **above** the "how fast / worked example"
  blocks. New readable **price-lock notice** under Simple Pricing — "Price locked for 5 years*"
  with a backing panel for legibility over the colourful bg; Christmas mention removed from the
  hero price line (now only in Simple Pricing). 5-year lock clause added to Terms (EN/FR/ES) —
  **needs lawyer review (ADR 0009)**. Add-ons now sorted (featured → available → soon → contact).
  Official **Google** and **Instagram** logos on their add-on tiles (nominative use — keep
  unmodified). All verified with `pnpm build`.
- **Homepage IA refinement:** "what's included" is now a scannable ✓ **checklist** (not tiles)
  with Google reviews (free: stars + fixed testimonials) and calendar feed moved *into* it.
  "Additional services" renamed **Add-ons** and now holds only paid/optional items. New paid
  **Live Google reviews** add-on ($10/mo launch, $25 reg — refreshes nightly; free tier is static).
  Customer journey rebuilt as a **casual connected path** with curved dashed S-arrows (EN/FR/ES).
  Verified with a full `pnpm build` (16 pages, CSS clean).
- **Tools & recommendations doc** `docs/13-tools-and-recommendations.md` (Stripe setup, Twilio
  SMS + toll-free numbers, Retell, ad-creative direction for camera-shy 30s ads, calendar).
- **Hero polish:** stronger animated shimmer on the headline (darker base, vivid red/white sweep,
  glow) and the "BOOKFRONT" wordmark now uppercase, bold and shimmering.
- **Intake Step 3 reworked:** clear "Included with every plan" section vs priced "Optional
  add-ons" (AI receptionist selectable + chat/instagram/SMS shown as after-launch), and Priority
  (+$99, 2-day) reframed as a selectable option that lands in the total. AI copy now says "a local
  number in your province" (not Alberta) across intake + marketing (EN/FR/ES).
- **Revision copy** now gives examples (new team member, price/colour change, holiday hours) EN/FR/ES.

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

## Board reconciled (2026-10-22)
- `docs/BOARD.md` is now accurate (it was stale): moved **WEB-004** (lead scraper),
  **WEB-005** (CRM schema), **WEB-007** (i18n) to Done — they were built but still in Backlog.
  Reframed **WEB-015** to the deferred two-way sync add-on. Added **WEB-016** (checkout),
  **WEB-017** (intake slim, done), **WEB-018** (calendar feed), **WEB-019** (demo animations),
  **WEB-020** (onboarding doc). Added a header there explaining where each kind of info lives.
- Most `docs/specs/*.md` referenced by cards do **not** exist yet; ADRs + CLAUDE.md hold the
  acceptance expectations until written. `docs/specs/WEB-018-calendar-feed.md` written as a model.

## In progress
- **WEB-018 Calendar feed (ADR 0010).** Slice A done & verified: `lib/calendar/ical.ts`
  (RFC 5545 generator, UTC, escaping, 75-octet folding) + 10 tests. Slice B (token-signed
  `/api/feed/[token].ics` serving real `appointments`) is next — needs WEB-010 (Supabase) +
  a security review + DST-aware local→UTC conversion.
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
