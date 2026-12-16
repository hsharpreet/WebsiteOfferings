# 4. Data model

Thirteen tables cover the MVP; every tenant-owned table carries `tenant_id` and an RLS policy,
and Postgres itself blocks double-bookings. Draft SQL: `supabase/migrations/0001_init.sql`.

## Core tables

| Table | Holds | Key columns |
|---|---|---|
| `tenants` | One row per shop (created by Harry after intake) | `slug`, `name`, `kind`, `timezone`, `plan`, `stripe_customer_id`, `status` |
| `tenant_members` | Who may manage a shop | `tenant_id`, `user_id`, `role` (owner, staff) |
| `domains` | Custom hostnames | `tenant_id`, `hostname`, `cf_hostname_id`, `ssl_status` |
| `sites` | The website as data | `tenant_id`, `theme`, `content` (JSONB), `seo`, `published_at` |
| `media` | Logo and photos | `tenant_id`, `storage_path`, `alt`, `sort` |
| `staff` | Barbers / stylists | `tenant_id`, `name`, `photo_path`, `bio`, `active` |
| `services` | Menu | `tenant_id`, `name`, `duration_min`, `price_cents`, `buffer_min` |
| `staff_services` | Who does what | `staff_id`, `service_id`, optional overrides |
| `availability_rules` | Weekly hours + exceptions | `staff_id`, `weekday`, `start_time`, `end_time`; or `on_date` + `closed` |
| `appointments` | Bookings | `tenant_id`, `staff_id`, `service_id`, client name/phone/email, `during` (tstzrange), `status`, `manage_token` |

## New tables (done-for-you model)

| Table | Holds | Key columns |
|---|---|---|
| `site_requests` | Intake form submissions before a tenant is created | `id`, `business_type`, `business_name`, `contact_email`, `contact_phone`, `intake_json` (JSONB), `stripe_payment_intent_id`, `payment_status`, `status` (pending/building/live/rejected), `tenant_id` (null until Harry creates the tenant), `created_at` |
| `revision_requests` | Revision requests from tenants | `id`, `tenant_id`, `description`, `status` (open/in_progress/done), `revision_number` (per-tenant counter), `created_at` |
| `addon_subscriptions` | Which add-ons a tenant has active | `id`, `tenant_id`, `addon_type` (ai_receptionist/google_calendar), `stripe_subscription_item_id`, `config` (JSONB), `active`, `created_at` |

## Double-booking guard
```sql
ALTER TABLE appointments ADD CONSTRAINT no_overlap
  EXCLUDE USING gist (staff_id WITH =, during WITH &&)
  WHERE (status IN ('confirmed','pending'));
```

## RLS approach
- Owners/staff: policies check membership in `tenant_members` for the row's `tenant_id`.
- Public visitors: no direct table access. Two server-side functions return only safe fields.
- Booking creation: server route validates the slot, inserts with the service role, returns a `manage_token` link.
- `site_requests`: anon INSERT allowed (intake form); SELECT/UPDATE only via service role (admin panel).
- `revision_requests`: tenant member INSERT; SELECT/UPDATE via service role (admin panel).
- `addon_subscriptions`: service role only (set by Harry or Stripe webhook).

## Allowed service-role call sites (adding one needs an ADR)

ADR 0034 (2026-12-15; `bookings` + `booking_settings`): `app/api/feed/[token]` and the calendar links on
`app/admin/booking/[shop]`.

ADR 0033 (2026-12-15; `booking_settings`, migration 0017 not applied, RLS on, no policies), through
`lib/booking/settings-store.ts`: `app/api/admin/booking/[shop]/settings`, the booking pages and routes.

ADR 0031 (2026-12-10; `booking_sms_optouts`, `booking_sms_pending`, migration 0015, RLS on, no policies),
through `lib/booking/sms-store.ts`: `app/api/sms/booking`, `app/api/book`, `app/api/m/[token]`, `app/api/cron/reminders`.

ADR 0030 (2026-12-10; `bookings`, migration 0013, RLS on, no policies), through `lib/booking/get-repo.ts`:
`app/api/book`, `app/api/m/[token]`, `app/m/[token]`, `app/book/[slug]` (busy times only) and
`app/api/cron/reminders`.

ADR 0017 (2026-11-14), all through `lib/db.ts`, on the tables of migration 0003 (`signups`,
`onboarding_details`, `demo_bookings`, `sms_log`; RLS on, no policies): `app/api/stripe/webhook`,
`app/api/onboarding`, `app/api/demo-shop/*`, `app/d/[token]` (reads one booking by its token) and
`app/api/cron/reminders`.

Migration 0007 (2026-11-25; `demo_bookings.appointment_type` `call_15`|`appt_30`, `demo_bookings.locale` `en`|`fr`|`es`; defaults keep old rows as a 15-minute call). The sender follows the type (ADR 0024): `call_15` Twilio, `appt_30` VoIP.ms.

Migration 0006 (2026-11-24; `short_links`, `sms_optouts`, `call_attempts`, same rules): `app/b/[code]`
(short-link redirect), `app/api/sms/voipms` (VoIP.ms STOP/START callback, shared secret) and
`app/api/leads` (the "call" action, behind the /leads password).

Migration 0014 (2026-12-02; `call_list.consent_text_at`, `consent_note`, `info_text_sent_at`, all nullable):
`POST /api/leads/text-info` (same `/leads` password cookie). Apply 0014 before deploying that route.
The list read in `GET /api/leads` selects the new columns. No new table, so the existing RLS
(on, no policies) still limits the table to the service role.

Migration 0016 (2026-12-10, not applied; `lead_emails`, RLS on, no policies): `app/api/leads/email`
(same `/leads` password cookie; also reads `call_list` and `app_settings.lead_emails_on`).
`app/api/hq/settings` reads and writes that switch.

Migration 0008 (2026-11-25; `ai_lines`, `ai_live_calls`; RLS on, no policies; functions
`claim_ai_inbound` and `release_ai_call` granted to `service_role` only): `app/api/retell/inbound`
and `app/api/retell/events` (ADR 0025). One line per business. Unknown numbers are not capped.
The inbound route also reads `ai_lines` by `retell_phone_e164` (same service-role route, columns from
0008/0010) to name the shop on a known call or text. An unknown number, including Bookfront's own line,
stays the empty passthrough body. No new table.
Migration 0018 (WEB-132, draft, not applied; `callback_attempts`, RLS on, no policies, `service_role`
only, 7-day rows): `app/api/retell/events`, only when `CALLBACK_DEMO_ENABLED=1`.
Migration 0010 (2026-11-25; not applied in the run that wrote it) sets `ai_lines.max_concurrent`
default to 2 and does not update existing rows (ADR 0026). See `docs/25-ai-concurrency.md`.

Migration 0009 (2026-11-25; `app_settings` key/value, RLS on, no policies): `app/api/cron/leads`
(reads `leads_daily_paused` before any Google or Claude call), `app/api/leads/daily` (the
`bf_leads` cookie switch on `/leads`), and `app/api/admin/daily` (the `bf_admin` cookie switch on
`/admin`). A missing table means the job is not paused.

WEB-081 (2026-11-26; updated 2026-11-30 Run 81: read-only admin portal behind its own `ADMIN_PASSWORD`
and `bf_admin` cookie, never falling back to `LEADS_PASSWORD` / `bf_leads`): `app/api/admin`,
`app/api/admin/customers/[id]`, and `app/api/admin/daily` (reads `signups`, `onboarding_details`,
`sms_log`, `sms_optouts`, `demo_bookings`, `call_list`, `call_attempts`, `app_settings`, plus read-only
Stripe API lookups). Also best-effort writes
to `sms_log` from `lib/signup-sms.ts` and `lib/twilio-inbound.ts` (`provider = 'twilio'`).

1. `POST /api/bookings` (create) and manage-token reschedule/cancel
2. Stripe webhook handler
3. Reminder cron route
4. Tenant resolution lookup for public site rendering (read-only)
5. Cloudflare hostname status sync
6. `POST /api/intake` (create site_request after Stripe payment confirmed)
7. Admin panel routes (create tenant, publish site, manage revisions)

## Time handling
Store UTC. Keep each tenant's IANA zone (`America/Edmonton`). Compute slots in the tenant zone.

## `sites.content` shape (v1)
```json
{
  "version": 1,
  "hero": {"headline": "", "subheadline": "", "imageId": null, "ctaLabel": "Book now"},
  "about": {"body": ""},
  "services": {"showPrices": true, "blurbs": {"<service_id>": ""}},
  "team": {"show": true},
  "gallery": {"mediaIds": []},
  "reviews": {"items": [{"name": "", "text": "", "rating": 5}]},
  "faq": {"items": [{"q": "", "a": ""}]},
  "contact": {"address": "", "phone": "", "instagram": "", "mapQuery": ""}
}
```
Hours, services and staff render live from their tables, not from this JSON.
