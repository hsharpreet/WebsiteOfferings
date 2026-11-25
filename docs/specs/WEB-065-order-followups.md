# WEB-065: Team-member note after checkout, terms in order email, "What you get and when" page (Run 16)

Request: `docs/requests/2026-11-25-r16-order-followups-antigravity.md`

## Goal
Close three post-checkout clarity gaps without adding e-signatures, changing prices, or touching live Stripe/database:
1. Show paid team-member coverage on `/onboarding` (from the verified Stripe session, never a query param), warn non-blockingly when more members are added, and flag overages with `⚠️ follow up` in the owner details email.
2. Include the Terms of Service acceptance date + link, Refund policy link, and `/what-you-get` link in the plain-text customer welcome email (`buildWelcomeEmail`).
3. Add a short, plain-language `/what-you-get` ("What you get and when") page in EN/FR/ES using only promises already stated on the site and numbers from `lib/pricing.ts`, linked from the welcome email, footer (next to Terms), and Step 3 of `/request` near the Terms checkbox.

## Scope
- **A. Team members on `/onboarding` & owner email**
  - Read `team_members` (extras) from the paid Stripe Checkout Session in `app/onboarding/page.tsx` and `app/api/onboarding/route.ts` via a shared helper in `lib/signup-notify.ts` (never trust query params; no note when opened without a valid paid session).
  - Top of the team section on `/onboarding`: `"Your plan includes N team members (1 included + X extra you chose at checkout)."` (EN/FR/ES, singular/plural handled, `TEAM_MEMBERS.included` from `lib/pricing.ts`).
  - Under the team list when `M > N` (non-blocking): `"You added M team members; your plan covers N. Extra members are $50 setup and $20/month each. We'll confirm with you before we charge anything."` (EN/FR/ES, amounts from `TEAM_MEMBERS` in `lib/pricing.ts`).
  - Owner build-details email (`buildOnboardingEmail` in `lib/onboarding-details.ts`): `"Team members: paid for N, sent M"` and append `" ⚠️ follow up"` when `M > N`. Unmatched submissions stay `"Team members: M"`.
- **B. Customer welcome email (`lib/customer-emails.ts` → `buildWelcomeEmail`)**
  - Add plain-text block right before sign-off:
    - `"You accepted our Terms of Service on <date>: <appUrl>/terms"`
    - `"Refund and cancellation policy: <appUrl>/refund"`
    - `"What you get and when: <appUrl>/what-you-get"`
  - Update existing tests and add dedicated tests in `lib/customer-emails.test.ts`.
- **C. New `/what-you-get` page (EN/FR/ES)**
  - Route `app/what-you-get/page.tsx` + `components/portal/WhatYouGetView.tsx` + `lib/i18n/what-you-get.ts` using `PortalShell`, `Flow`, `FlowIntro`, `FlowBlock`.
  - Content strictly from existing site promises and `lib/pricing.ts`: what each plan includes; step-by-step timeline (payment today → details form link → first version in 5–10 business days, Priority ~2 business days, carrier approval within ~4 weeks → review & changes → go live); what is monthly and when it is charged (regular vs CHRISTMAS prepaid year + Year 2 renewal); 7-day full-refund rule; cancel anytime after 7 days; how to reach us (`hello@bookfront.ca`, `(855) 772-2650`, free 15-min call).
  - Link from welcome email, `PortalFooter` (next to Terms), and `/request` Step 3 near the Terms checkbox.
  - Keep Twilio SMS opt-in checkbox wording and unticked default on `/request` Step 2 untouched.

## Steps
- [x] 1. Inspect codebase and write `docs/specs/WEB-065-order-followups.md`
- [x] 2. Add paid team-member helper (`lib/signup-notify.ts`), wire `app/onboarding/page.tsx` & `app/api/onboarding/route.ts`, update `lib/onboarding-details.ts`, `lib/i18n/onboarding.ts`, `components/onboarding/OnboardingForm.tsx`, and `app/globals.css`
- [x] 3. Update `buildWelcomeEmail` in `lib/customer-emails.ts` with Terms acceptance date + link, Refund policy link, and `/what-you-get` link
- [x] 4. Build `/what-you-get` (`lib/i18n/what-you-get.ts`, `lib/i18n/context.tsx`, `components/portal/WhatYouGetView.tsx`, `app/what-you-get/page.tsx`) and link from `PortalFooter` and `/request` Step 3 (`IntakeForm.tsx`, `lib/i18n/pages.ts`, `lib/i18n/intake.ts`)
- [x] 5. Update and add unit tests (`lib/customer-emails.test.ts`, `lib/onboarding-details.test.ts`, `lib/signup-notify.test.ts`, `lib/i18n/prices-copy.test.ts`) and run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
- [x] 6. Capture browser screenshots in `docs/test-reports/2026-11-25-order-followups/` (`/onboarding` with paid session of 2 extras showing note and warning; `/what-you-get` at 1280 and 380 px, light and dark) and verify EN/FR/ES + 0 px overflow
- [x] 7. Tick all steps, add WEB-065 to Review on `docs/BOARD.md`, update `docs/STATUS.md`, and append `## Result` (with welcome-email text and any omitted unstated items) to `docs/requests/2026-11-25-r16-order-followups-antigravity.md`
