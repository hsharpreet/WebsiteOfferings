# 15. Customer onboarding flow (WEB-020)

_Written 2026-10-25. The end-to-end journey from "I want a website" to a live, billed site, what is
automated today vs done by hand, and the runbook for onboarding the first client before the admin
panel exists. Pricing per `docs/06`; payment model per ADR 0011; calendar per ADR 0010._

## The flow at a glance

```
1. Intake (4 steps)      → components/intake/IntakeForm.tsx  → POST /api/checkout
2. Pay setup ($199)      → Stripe Checkout (ADR 0011)        → /request/success
3. Onboarding details    → /onboarding (services/team/hours) → OnboardingForm
4. Harry builds the site → admin panel (WEB-009)             → site JSON in Postgres
5. Publish + go live     → tenant renders at the shop's URL
6. Subscription starts   → $50/mo, anchored to go-live (not to the setup charge)
7. Ongoing              → 2 revisions/mo (extra $25), reminders, optional add-ons
```

## Step by step

### 1. Intake — the paid sign-up (built, WEB-017)
Four phone-first steps collect only what's needed to sign up and charge: business type, contact
(name, business name, email, phone, city, Instagram), optional add-ons + delivery speed, then review
& pay with a live quote and the `CHRISTMAS` promo field. On submit it POSTs to `/api/checkout`.
The non-sensitive **business type is carried forward** to onboarding via `lib/onboarding.ts`
(`ONBOARDING_SEED_KEY`); the rest of the draft, which holds personal details, is cleared.

### 2. Payment — Stripe Checkout (partly built, WEB-016)
`/api/checkout` builds a Checkout Session (`lib/checkout.ts`) and redirects to Stripe. One-time setup
is charged now; the **monthly subscription is created later, anchored to go-live**, not here.
- **Built:** the session builder + route, unit-tested. Returns **501 until Stripe is configured**, and
  the intake UI **falls back gracefully** to a local confirmation that still links to `/onboarding`,
  so the whole flow is demoable today without Stripe keys.
- **Pending (needs Harry's Stripe keys):** Slice 3 — `POST /api/stripe/webhook` to persist the paid
  request and store IDs; Slice 4 — create the go-live subscription + Stripe-emailed invoices.
- **Coupon math (known trap):** a 60% *percentage* coupon on $499 charges $199.60. Use an **amount-off
  $300** coupon for the one-time setup, and a separate **60% percent-off** coupon for the subscription.

### 3. Onboarding details — after payment (built, WEB-017)
`/onboarding` collects **services, team and hours** in a relaxed form, pre-filled with starter services
for the business type. Saved to localStorage today; **a later slice ties it to the paid request by
token and persists to Supabase** (needs WEB-010). On submit the client sees a "we have what we need"
confirmation. No card data, no health notes — minimal personal data only (CLAUDE.md rule 8).

### 4. Harry builds the site (admin panel pending, WEB-009)
Harry takes the intake + onboarding details and produces the site JSON (hero, services, team, hours,
reviews) rendered by the shared templates — **adding a customer never needs a deploy**. First drafts
are AI-assisted (ADR 0009) and reviewed by a person before publish. Until WEB-009 exists, this is the
**manual runbook below**.

### 5. Publish + go live
The tenant's site renders at its URL (subdomain now, custom domain later via Cloudflare). Public pages
are cached at Cloudflare; **availability is never cached** (CLAUDE.md rule 6). A "your site is live"
email goes out (Resend, WEB-011).

### 6. Subscription starts at go-live
The **$50/mo subscription is anchored to the go-live date**, so the client isn't paying monthly while
their site is still being built. This is created in checkout Slice 4.

### 7. Ongoing
- **2 revision requests included per month**; extra revisions **$25 each**. Examples: a new team
  member, a price or colour change, holiday hours.
- Reminders (confirmation, day-before, morning-of) by email + SMS (WEB-011 / WEB-012).
- Optional add-ons: **AI receptionist $99/mo** (WEB-014); the free one-way **calendar feed** is
  included (ADR 0010).

## What is automated today vs by hand

| Stage | Today | Automated by |
|---|---|---|
| Intake form | ✅ built | WEB-017 |
| Business type → onboarding pre-fill | ✅ built | `lib/onboarding.ts` |
| Take payment | ⏳ 501 + graceful fallback | WEB-016 (Stripe keys) |
| Persist the paid request | ❌ by hand | WEB-016 Slice 3 + WEB-010 |
| Collect services/team/hours | ✅ built (localStorage) | WEB-017 |
| Persist onboarding details | ❌ by hand | WEB-010 |
| Build + publish the site | ❌ by hand (runbook) | WEB-009 admin |
| Start the subscription | ❌ by hand | WEB-016 Slice 4 |
| Confirmation / live emails | ❌ by hand | WEB-011 (Resend) |

## Runbook — onboarding the FIRST client by hand (before the admin panel)
Until WEB-009/WEB-016 are wired, Harry can still take a real client end-to-end:
1. **Take the request.** Client fills intake + onboarding. Until persistence exists, have them submit
   the onboarding form while you capture the details (screen-share, or they email you a summary).
2. **Charge the setup.** Send a Stripe **payment link** or invoice for **$199** (apply the $300
   amount-off coupon to the $499 setup price). Confirm it's paid in the Stripe dashboard.
3. **Build the site.** Create the tenant's site JSON from the demo templates with their services,
   team, hours and copy (AI-assisted draft, then your review).
4. **Review + publish.** Send the preview, apply up to the included revisions, then publish to their
   URL. Point Cloudflare DNS if using a custom domain.
5. **Start billing at go-live.** Create the **$50/mo** Stripe subscription dated to the publish day
   (60%-off coupon during the promo). Send the "you're live" email with how to request revisions.
6. **Hand off.** Share the calendar feed link and, if purchased, finish the AI-receptionist setup
   (`docs/12`, `docs/retell-knowledge-base.md`).

## What unblocks the automation
One free **Supabase project** (WEB-010) unblocks persistence, which unblocks the checkout webhook
(WEB-016 Slice 3–4) and the admin panel (WEB-009); **Stripe test keys** unblock live checkout; Resend
unblocks the emails. These touch billing / auth / RLS, so `security-reviewer` runs before launch.
See `docs/14-next-steps.md` for the account-signup playbook.
