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
