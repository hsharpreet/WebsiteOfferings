# 3. Architecture

One multi-tenant Next.js app serves every shop; a site is a row of JSON rendered by shared templates,
so adding a customer never needs a deploy. Harry uses an admin panel to build and publish sites.

```mermaid
flowchart LR
  V[Visitor / prospect] --> CF[Cloudflare: DNS, CDN, SSL]
  CF --> APP[Next.js on Hostinger VPS, Docker]
  APP --> DB[(Supabase: Postgres, Auth, Storage)]
  APP --> ST[Stripe Billing]
  APP --> MSG[Resend email / Twilio SMS]
  APP --> AI[Claude API: copy generation]
  RT[Retell voice agent, add-on] --> APP
  GCal[Google Calendar, add-on] --> APP
```

## Request flow
1. Request hits Cloudflare (cache for public pages).
2. Next.js middleware reads the hostname:
   - `app.ROOT_DOMAIN` → Harry's admin panel
   - `www.ROOT_DOMAIN` / apex → marketing portal (request intake form)
   - `<slug>.ROOT_DOMAIN` → tenant by `tenants.slug`
   - anything else → lookup in `domains.hostname` (must be `active`)
   - no match → 404 (never a default tenant)
3. Tenant site renders server-side from `sites.content` + theme tokens.
4. Booking widget calls `/api/slots` and `/api/bookings` (never cached).

## Customer journey (done-for-you)
1. Owner fills intake form on portal → `site_requests` row created + $199 Stripe payment.
2. Harry receives email → reviews request in admin panel.
3. Harry creates the tenant, edits site content, publishes → owner gets "your site is live" email.
4. Owner submits revision requests via portal (`revision_requests` table); Harry sees them in admin panel.
5. Add-ons (AI receptionist, Google Calendar) enabled per tenant in admin panel.

## Layers

| Layer | Choice | Reason |
|---|---|---|
| Web app | Next.js App Router + TypeScript + Tailwind | Fast SSR pages, good SEO |
| Data/auth/files | Supabase: Postgres + RLS, magic-link auth, Storage | Known pattern; managed backups |
| App hosting | Hostinger VPS, Docker + Coolify, behind Cloudflare | Spare capacity; edge cache absorbs traffic |
| Custom domains | Cloudflare for SaaS custom hostnames | Auto SSL per customer domain |
| Billing | Stripe Billing + customer portal | Onboarding payment intent + subscription + per-item charges |
| Email / SMS | Resend / Twilio | Confirmations, reminders, magic links, admin alerts |
| AI copy | Claude API, one call per new site, small model | Cents per site |
| Monitoring | Sentry + uptime check + nightly off-VPS backup | Single point of failure |

## Key decisions (each has an ADR in `docs/decisions/`)
1. Database of record is Supabase, not the VPS. VPS is rebuildable from Git in under an hour.
2. Tenant isolation enforced in Postgres (RLS on `tenant_id`), not only app code.
3. Public pages cached at Cloudflare, purged on owner save. Availability is never cached.
4. Booking engine built in-house (avoids open-source licence limits on embedding).
5. Exit path: same Docker image runs anywhere; moving hosts is a DNS change.

## Repo layout
```
app/(marketing)/        portal homepage + intake form   (www.ROOT_DOMAIN)
app/(admin)/            Harry's admin panel             (app.ROOT_DOMAIN)
app/(tenant)/           tenant site renderer            (slug.ROOT_DOMAIN / custom)
app/api/                slots, bookings, webhooks (stripe, retell), cron
components/site/        section components (Hero, Services, Team, etc.)
components/booking/     client booking flow
components/intake/      request intake form steps
components/admin/       admin panel components
lib/tenancy/            hostname -> tenant resolution
lib/booking/            pure slot engine + API helpers
lib/notify/             email + SMS
lib/ai/                 copy generation (prompt, zod schema)
lib/themes/             theme tokens
supabase/migrations/    SQL
tests/                  unit, rls, e2e
```
