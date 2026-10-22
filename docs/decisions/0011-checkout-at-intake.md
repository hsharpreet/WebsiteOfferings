# 0011 — Take payment at intake, with a public discount code

Status: accepted (2026-10-22)

**Context.** The intake form collected everything up front and charged nothing; Harry then
emailed a contract + Stripe link by hand. That chases people for payment and delays go-live.
Harry wants a professional, self-serve checkout that collects payment at the end, applies a
coupon, and shows the first charge and the recurring amount.

**Decision.**
1. **Collect payment at the end of intake** via Stripe Checkout. One-time charge now; the
   monthly subscription is created with billing anchored to the **go-live date**, not signup.
2. **Show the regular price, discount with a code.** Base prices shown are regular
   ($499 setup / $125 mo). The front page advertises "60% off with code **CHRISTMAS**"; the
   code (a Stripe Promotion Code on a 60% coupon) brings it to $199 / $50 at checkout. This is
   honest (ADR 0008: struck prices were never charged) and converts better than a pre-discounted
   number. Stripe's `allow_promotion_codes` handles entry and validation.
3. **The code applies to the core package only** (setup + monthly). Add-ons are charged at
   their stated rates and are **not** further discounted by the code: AI receptionist
   +$99/mo (recurring, starts at go-live), priority build +$99 once (one-time). Calendar feed
   is free. Other add-ons are "soon" and not chargeable yet.
4. **Referral pricing stays manual.** Referral needs confirmation ("we confirm before we
   bill"), so it is applied by Harry after the fact, not stacked in self-serve checkout.
5. **Slim the paid form to ~4 steps** (business type → contact → add-ons + live price → pay).
   Services, team and hours move to a **post-payment onboarding form** — the intake's job is to
   sign up and charge, not to fully spec the site. See the build plan for the split.
6. **Invoices/receipts are Stripe-generated and emailed.** Harry configures business name,
   address and GST/HST number in Stripe; Stripe Tax computes GST (Alberta = 5% GST, no PST).

**Consequences.** New money-handling surface: a `POST /api/checkout` route (service role),
a Stripe webhook that flips `site_requests.payment_status` and creates the tenant trigger,
new price/promo env vars (see `.env.example`). Requires `security-reviewer` before launch
(billing is a mandatory-review trigger). Needs a Stripe account + test keys to verify end to
end — cannot be marked done without them. Supersedes the "no payment on the form" language in
`docs/05-request-form.md` and the confirmation copy in `components/intake/IntakeForm.tsx`.
