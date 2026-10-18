# 3. Architecture

One multi-tenant Next.js app serves every shop; a site is a row of JSON rendered by shared templates, so adding a customer never needs a deploy.

```mermaid
flowchart LR
  V[Visitor or owner] --> CF[Cloudflare: DNS, CDN, SSL for SaaS]
  CF --> APP[Next.js app on Hostinger VPS, Docker]
  APP --> DB[(Supabase: Postgres, Auth, Storage)]
  APP --> ST[Stripe Billing]
  APP --> MSG[Resend email / Twilio SMS]
  APP --> AI[Claude API: copy generation]
  RT[Retell voice agent, phase 2] --> APP
```

## Request flow
1. Request hits Cloudflare (cache for public pages).
2. Next.js middleware reads the hostname:
   - `app.ROOT_DOMAIN` -> owner dashboard + wizard
   - `www.ROOT_DOMAIN` / apex -> marketing site
   - `<slug>.ROOT_DOMAIN` -> tenant by `tenants.slug`
   - anything else -> lookup in `domains.hostname` (must be `active`)
   - no match -> 404 (never a default tenant)
3. Tenant site renders server-side from `sites.content` + theme tokens.
4. Booking widget calls `/api/slots` and `/api/bookings` (never cached).

## Layers

| Layer | Choice | Reason |
|---|---|---|
| Web app | Next.js App Router + TypeScript + Tailwind | Fast SSR pages, good SEO |
| Data/auth/files | Supabase: Postgres + RLS, magic-link auth, Storage | Known pattern; managed backups |
| App hosting | Hostinger VPS, Docker + Coolify, behind Cloudflare | Spare capacity; edge cache absorbs traffic |
| Custom domains | Cloudflare for SaaS custom hostnames | Auto SSL per customer domain; 100 included, US$0.10/mo each after |
| Subdomains | Wildcard DNS + wildcard cert on ROOT_DOMAIN | Instant go-live in the wizard |
| Billing | Stripe Billing + customer portal | Trials, coupons, metered usage later |
| Email / SMS | Resend / Twilio (one Canadian number to start) | Confirmations, reminders, magic links |
| AI copy | Claude API, one call per wizard run, small model | Cents per site |
| Monitoring | Sentry + uptime check + nightly off-VPS backup | The VPS is a single point of failure |

## Key decisions (each has an ADR in `docs/decisions/`)
1. Database of record is Supabase, not the VPS. VPS is rebuildable from Git in under an hour.
2. Tenant isolation enforced in Postgres (RLS on `tenant_id`), not only app code.
3. Public pages cached at Cloudflare, purged on owner save. Availability is never cached.
4. Booking engine built in-house (about six tables; avoids open-source licence limits on embedding).
5. Exit path: same Docker image runs anywhere; moving hosts is a DNS change. Plan the move at ~100 shops.

## Suggested repo layout
```
app/(marketing)/        marketing site
app/(dashboard)/        owner dashboard + wizard   (app.ROOT_DOMAIN)
app/(tenant)/           tenant site renderer       (slug.ROOT_DOMAIN / custom)
app/api/                slots, bookings, webhooks (stripe), cron (reminders)
components/site/        section components (Hero, Services, Team, Gallery, Hours, Map, Reviews, FAQ)
components/booking/     client booking flow
lib/tenancy/            hostname -> tenant resolution
lib/booking/            pure slot engine + API helpers
lib/notify/             email + SMS
lib/ai/                 copy generation (prompt, zod schema)
lib/themes/             theme tokens
supabase/migrations/    SQL
tests/                  unit, rls, e2e
```
