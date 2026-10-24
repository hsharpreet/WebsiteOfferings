# 5. Request intake form

> ⚠️ **SUPERSEDED (2026-10-22) by ADR 0011 + WEB-017.** The shipped flow is a **4-step
> checkout-at-intake** (type → contact → add-ons/delivery → review & pay), with services/team/hours
> moved to a post-payment onboarding form. Kept for history; do not build from this.

Six phone-friendly steps take an owner from "I want a website" to a submitted request + paid onboarding fee.
This is a **request form**, not a self-serve wizard — Harry builds and publishes the site after reviewing the submission.

| Step | Collected | Required | Smart default / example |
|---|---|---|---|
| 1 Business type | Category (barbershop, hair salon, nail studio, dental, auto detailer, other) | Yes | None — owner picks |
| 2 Business info | Business name, owner name, email, phone, city/province, Instagram handle | Name, email, phone, city | Province defaults to AB |
| 3 Services | Up to 10 services: name, duration (min), price (CAD) | >= 1 service | Starter menu per category (e.g. barbershop: Haircut 30 min $35, Fade 45 min $45) |
| 4 Team | Staff names (photos optional — can email later) | >= 1 person | Owner's name pre-filled from step 2 |
| 5 Hours | Weekly open/close times, closed days | At least one open day | Mon–Fri 9–5 |
| 6 Add-ons + payment | Select add-ons (AI receptionist $99/mo, Google Calendar free); pay $199 onboarding via Stripe | Payment | No add-ons pre-selected |

Form saves progress in `localStorage` between steps. On final payment success, a `site_requests` row is inserted and a confirmation email is sent.

## AI copy generation (happens when Harry builds the site)
Harry triggers one Claude API call per new site from the admin panel:
- Input: intake JSON (business name, type, services, one-line vibe from "anything else?" field)
- Output: strict JSON validated with Zod: `headline`, `subheadline`, `about`, `serviceBlurbs{}`, `faq[5]`, `seoTitle`, `seoDescription`
- Prompt rules: Canadian spelling; no invented facts; <= 8-word headline; <= 90-word about; <= 20-word blurbs; fail-safe: fallback template copy if API fails

## Emails triggered
1. **Request received** (immediate on payment): "We've received your request for [Business Name]. Your site will be live within 2 business days."
2. **Site live** (when Harry publishes): "Your website is ready! Here's your link: [URL]"
3. **Revision received** (when client submits): auto-reply confirming we got it
4. **Revision done** (when Harry marks complete): "Your changes are live."

## Revision request form (client, post-launch)
A simple authenticated form linked from the owner's dashboard or emailed link:
- Description of change (text, <= 500 chars)
- Optional screenshot or URL reference
- Counter shows revisions used this month (e.g. "1 of 2 used")
- Extra revisions: $25 each via Stripe payment link

## Not asked at intake
Business licence, tax numbers, existing domain credentials, cancellation policy.
These are collected after go-live via email if needed.
