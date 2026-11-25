# Run 10: WEB-053 shorter sign-up (plan → contact → pay)

## Context (HQ's clean brief)
The owner's wife found /request too long (5 steps: you, plan, business type, details, pay). Research (`docs/research/2026-11-24-pricing-checkout-research.md` §4) recommends **3 steps: choose a plan → contact → pay**, and the owner said yes (2026-11-24).
This is the live checkout, so it touches real payments: be careful and keep everything that works today.

## Do
1. Write the steps into `docs/specs/WEB-053-shorter-checkout.md` and tick them as you go.
2. /request becomes 3 steps:
   - **Plan:** the 3 plan tiles + add-on checkboxes + Custom box + CHRISTMAS (as today).
   - **Contact:** name, mobile, email, **business name**, plus the existing unticked SMS opt-in box (Twilio-approved wording; don't change it, see docs/19).
   - **Pay:** order summary, terms checkbox, Stripe checkout (as today).
3. Business type, services, hours, address and team move to the **after-payment onboarding form** (`/onboarding`, which already exists: check what it asks and add what's missing). Nothing the build team needs may be lost: compare the old intake fields to onboarding and list them in the spec.
4. Keep `?plan=` links, drafts, the quote from `lib/pricing.ts`, Stripe metadata and the sign-up emails working. Update the emails' wording if they mention removed steps.
5. EN, FR and ES.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**; a Playwright or browser run of the full flow up to the Stripe redirect (test mode) at 1280 and 380 px if possible. Don't deploy; no live Stripe. Append a `## Result` with files, checks and anything the owner must look at.

## Result
- **Spec:** `docs/specs/WEB-053-shorter-checkout.md` (complete field-by-field comparison of old 5-step `/request` vs new 3-step `/request` + `/onboarding`; all 8 steps ticked).
- **Files changed:**
  - `components/intake/IntakeForm.tsx` — refactored `/request` from 5 steps to 3 steps (**Step 1 Plan** → **Step 2 Contact** → **Step 3 Pay**). Step 1 keeps the 3 vertical plan tiles, Run-9b select bar, add-on checkboxes (AI receptionist, Premium AI, Booking extra team members, plus Priority build `$249` flat and Managed `.ca` domain `+$5/mo` so no paid option is lost), Custom request box, and CHRISTMAS toggle/quote sidebar. Step 2 has Your name, Business name, Email, Mobile phone, and the untouched Twilio-approved unticked SMS opt-in box (`BOOKFRONT_SMS_OPT_IN`, never restored ticked from drafts). Step 3 keeps promo code, itemized quote, timeline, optional notes, 7-day cancellation box, Terms checkbox, and Stripe checkout. Preserved `?plan=basic|booking|ai`, localStorage draft restoration (with safe step clamping for older drafts), and `computeQuote`. Fixed Next.js 16 Cache Components prerender on SSR first paint via `now={0}`.
  - `components/intake/AddressField.tsx` — extracted reusable Google Places Canadian address autocomplete input for `/onboarding`.
  - `components/onboarding/OnboardingForm.tsx`, `app/onboarding/page.tsx` — added moved build details (business type 6-tile picker with smart starter-service prefill, city, street address autocomplete, Instagram, tax/GST number, website languages up to 2 free, web address/domain choice & name, referral) and pre-fill `paidPlan`/`paidDomain` from the Stripe Checkout session when present.
  - `app/api/checkout/route.ts` — made `businessType` optional on `POST /api/checkout` (still validated if sent) so the 3-step `/request` submits cleanly while preserving backwards compatibility and all Stripe metadata fields.
  - `lib/onboarding-details.ts` — added moved fields to `OnboardingDetails`, sanitized them in `cleanOnboarding`, and included them in `buildOnboardingEmail` (omitting blank ones).
  - `lib/signup-notify.ts`, `lib/customer-emails.ts` — updated internal sign-up email and customer welcome email wording to mention business details/options collected in the follow-up form.
  - `lib/i18n/intake.ts`, `lib/i18n/onboarding.ts`, `lib/i18n/support.ts` — updated EN, FR, and ES copy for the 3-step `/request`, `/request/success`, and expanded `/onboarding`.
  - `tests/unit/checkout-route.test.ts`, `lib/onboarding-details.test.ts`, `lib/intake-tiles.test.ts`, `lib/i18n/prices-copy.test.ts` — added unit tests for the 3-step checkout payload, moved onboarding fields & build email formatting, and EN/FR/ES key parity for `onboardingCopy`.
  - `docs/BOARD.md`, `docs/STATUS.md` — moved WEB-053 build to Review and updated status/next step.
- **Checks run:**
  - `npm run lint` — 0 errors (1 pre-existing `<img>` warning in `CarScrollScene.tsx`).
  - `npm run typecheck` — clean (`next typegen && tsc --noEmit`).
  - `npm test` — 26/26 files, **283/283 tests passed**.
  - `npm run build` — green (45/45 pages; `/request` static, `/onboarding` partial prerender).
  - Headless Chrome browser run against production `next start` (with Stripe keys blanked — no live Stripe) verified at **1280 px** and **380 px** in **EN, FR, and ES**: `?plan=booking|basic|ai` pre-selection, Step 1 → 2 → 3 navigation, CHRISTMAS + flat `$249` Priority quote math (`$1,273`), unticked SMS opt-in default & non-restoration on reload, draft persistence across reload, exact `/api/checkout` JSON payload, `/onboarding` moved fields & Barbershop → Nail Studio starter-service prefill, and 0 px horizontal overflow everywhere. Screenshots saved in `docs/test-reports/2026-11-25-shorter-checkout/`.
- **What's left / owner must look at:**
  1. Visual check of the 8 screenshots in `docs/test-reports/2026-11-25-shorter-checkout/`.
  2. **Twilio `/messaging` review (`docs/19-twilio-toll-free-resubmission.md`):** `BOOKFRONT_SMS_OPT_IN` wording is untouched, and the box stays unticked right under the mobile field — now on Step 2 (Contact) instead of Step 1. `app/messaging/page.tsx` and `public/twilio/sms-opt-in-unticked.png` still say "first screen" / show the old Step 1 screenshot (left untouched on purpose per `docs/19`); decide whether to refresh the screenshot & wording on `/messaging` before deploy.
  3. Not deployed; no live Stripe changes.
