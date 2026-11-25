# WEB-053: Shorter sign-up (`/request`: Plan → Contact → Pay)

Request: `docs/requests/2026-11-25-r10-shorter-checkout.md` · Research: `docs/research/2026-11-24-pricing-checkout-research.md` (§4) · Twilio rules: `docs/19-twilio-toll-free-resubmission.md`.

## Goal
Shorten `/request` from 5 steps (you → plan & business type → business info → website/AI options → pay) to **3 steps (Plan → Contact → Pay)**, moving non-billing build details to the post-payment `/onboarding` form without losing any information the build team needs.

## Field comparison: old 5-step `/request` vs new 3-step `/request` + `/onboarding`

| Field | Old location | New location | Required? | Notes |
|---|---|---|---|---|
| `plan` (`website_basic`, `website`, `ai_only`) | `/request` Step 2 | `/request` Step 1 (Plan) | Required | 3 vertical tiles + Run-9b select bar; `?plan=basic\|booking\|ai` pre-selects it and lands on Step 1 |
| `addons` (`ai_receptionist`, `ai_premium`) | `/request` Steps 2 & 4 | `/request` Step 1 (Plan) | Optional | Checkboxes under the 3 plan tiles |
| `teamMembers` (extra paid booking seats) | `/request` Step 2 | `/request` Step 1 (Plan) | Optional (0–20) | Paid add-on stepper on Online Booking (`+$50` setup, `+$20/mo`, `+300` texts/mo) |
| `delivery` (`standard` \| `priority` `+$249`) | `/request` Step 4 | `/request` Step 1 (Plan) | Optional (default `standard`) | Paid checkbox under website tiles (`+$249` flat, never discounted by CHRISTMAS) |
| `domain` (`subdomain` \| `managed` `+$5/mo`) | `/request` Step 4 | `/request` Step 1 (Plan) + `/onboarding` | Optional (default `subdomain`) | Paid `.ca` checkbox under website tiles (`+$5/mo`, 60% off with CHRISTMAS); preferred or existing domain name collected on `/onboarding` |
| `customRequest` ("Need something else?") | `/request` Step 2 | `/request` Step 1 (Plan) | Optional | Checkbox + textarea, merged into checkout `notes` |
| `promoCode` (`CHRISTMAS`) | `/request` Steps 2 & 5 | `/request` Step 1 (sidebar) & Step 3 (Pay) | Optional | Synced across Step 1 and Step 3 |
| `ownerName` | `/request` Step 1 | `/request` Step 2 (Contact) | Required | Sent to Stripe metadata & welcome email |
| `businessName` | `/request` Step 3 | `/request` Step 2 (Contact) | Required | Moved into Contact; pre-fills `/onboarding` via Stripe session |
| `email` | `/request` Step 1 | `/request` Step 2 (Contact) | Required | Stripe receipt + customer emails; pre-fills `/onboarding` |
| `phone` | `/request` Step 1 | `/request` Step 2 (Contact) | Required (≥10 digits) | Sent to Stripe metadata |
| `smsOptIn` | `/request` Step 1 | `/request` Step 2 (Contact) | Optional (unticked) | Exact `BOOKFRONT_SMS_OPT_IN` wording (docs/19), never pre-ticked or restored as true |
| `notes` ("Anything else?") | `/request` Step 5 | `/request` Step 3 (Pay) & `/onboarding` | Optional | Combined with `customRequest` and sent to Stripe metadata (`notes` / `notes_2`) |
| `agreed` (Terms & Privacy) | `/request` Step 5 | `/request` Step 3 (Pay) | Required | Must be ticked before Pay |
| `businessType` (6 types) | `/request` Step 2 | `/onboarding` | Optional (pre-fills starter services) | Selecting a type pre-fills starter services if the user hasn't customized them |
| `city` | `/request` Step 3 | `/onboarding` | Optional | Printed in build details email & stored in `onboarding_details.details` JSONB |
| `address` (with Google Places autocomplete) | `/request` Step 3 | `/onboarding` | Optional | Uses `/api/places/autocomplete` (`AddressField`) for Google Maps pin |
| `instagram` | `/request` Step 3 | `/onboarding` | Optional | `@yourbusiness` |
| `taxInfo` | `/request` Step 3 | `/onboarding` | Optional | Tax / GST number to display on site |
| `languages` + `otherLanguage` | `/request` Step 4 | `/onboarding` | Optional (up to 2 free) | Bilingual website bonus |
| `domainPreference` / `ownDomain` / `wantedDomain` | `/request` Step 4 | `/onboarding` | Optional | Free subdomain, connect existing domain, or desired `.ca` name (pre-selected to `managed` if ordered at checkout) |
| `referrer` | `/request` Step 4 | `/onboarding` | Optional | Referred by another business (15% off once confirmed) |
| `team` (names, per-member hours, services & prices) | `/onboarding` | `/onboarding` | Required (≥1 member, ≥1 open day, ≥1 service) | Unchanged tile editor with copy-from-another-tile |

## Steps
- [x] 1. Write `docs/specs/WEB-053-shorter-checkout.md` with full field comparison and step plan
- [x] 2. Backend & emails: allow optional `businessType` in `POST /api/checkout`, extend `lib/onboarding-details.ts` (`OnboardingDetails`, `cleanOnboarding`, `buildOnboardingEmail`) with moved fields, and update `lib/signup-notify.ts` & `lib/customer-emails.ts` wording
- [x] 3. i18n (EN/FR/ES): update `lib/i18n/intake.ts`, `lib/i18n/onboarding.ts`, and `lib/i18n/support.ts` for the 3-step `/request` and expanded `/onboarding`
- [x] 4. Refactor `components/intake/IntakeForm.tsx` to 3 steps (Plan → Contact → Pay), keeping `?plan=`, drafts (with safe step clamping), `computeQuote`, `BOOKFRONT_SMS_OPT_IN`, and Stripe checkout; extract shared `AddressField`
- [x] 5. Expand `components/onboarding/OnboardingForm.tsx` and `app/onboarding/page.tsx` with business type (smart starter-services prefill), city, street address autocomplete, Instagram, tax/GST number, website languages, web address / domain name, and referral
- [x] 6. Update & add unit tests (`checkout-route.test.ts`, `onboarding-details.test.ts`, `intake-tiles.test.ts`, `customer-emails.test.ts`, `signup-notify.test.ts`, `prices-copy.test.ts`); run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
- [x] 7. Browser check full flow (`/request` steps 1→2→3 up to `/api/checkout`, `?plan=` links, drafts, `/onboarding`) at 1280 px and 380 px in EN, FR, ES (capture screenshots in `docs/test-reports/2026-11-25-shorter-checkout/`)
- [x] 8. Tick all spec steps, update `docs/BOARD.md` & `docs/STATUS.md`, and append `## Result` to `docs/requests/2026-11-25-r10-shorter-checkout.md`
