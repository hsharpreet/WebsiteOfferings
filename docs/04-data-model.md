# 4. Data model

Ten tables cover the MVP; every tenant-owned table carries `tenant_id` and an RLS policy, and Postgres itself blocks double-bookings. Draft SQL: `supabase/migrations/0001_init.sql` (review before applying).

| Table | Holds | Key columns |
|---|---|---|
| `tenants` | One row per shop | `slug`, `name`, `timezone`, `plan`, `stripe_customer_id`, `status` |
| `tenant_members` | Who may manage a shop | `tenant_id`, `user_id`, `role` (owner, staff) |
| `domains` | Custom hostnames | `tenant_id`, `hostname`, `cf_hostname_id`, `ssl_status` |
| `sites` | The website as data | `tenant_id`, `theme`, `content` (JSONB), `seo`, `published_at` |
| `media` | Logo and photos | `tenant_id`, `storage_path`, `alt`, `sort` |
| `staff` | Barbers / stylists | `tenant_id`, `name`, `photo_path`, `bio`, `active` |
| `services` | Menu | `tenant_id`, `name`, `duration_min`, `price_cents`, `buffer_min` |
| `staff_services` | Who does what | `staff_id`, `service_id`, optional overrides |
| `availability_rules` | Weekly hours + exceptions | `staff_id`, `weekday`, `start_time`, `end_time`; or `on_date` + `closed` |
| `appointments` | Bookings | `tenant_id`, `staff_id`, `service_id`, client name/phone/email, `during` (tstzrange), `status`, `source`, `manage_token` |

## Double-booking guard
```sql
ALTER TABLE appointments ADD CONSTRAINT no_overlap
  EXCLUDE USING gist (staff_id WITH =, during WITH &&)
  WHERE (status IN ('confirmed','pending'));
```

## RLS approach
- Owners/staff: policies check membership in `tenant_members` for the row's `tenant_id`.
- Public visitors: no direct table access. Two server-side functions return only safe fields: published site content, open slots.
- Booking creation: server route validates the slot, inserts with the service role, returns a `manage_token` link.
- Client data minimal: name, phone, email, appointment history. No health notes. No card data (Stripe holds cards).

## Allowed service-role call sites (adding one needs an ADR)
1. `POST /api/bookings` (create) and manage-token reschedule/cancel
2. Stripe webhook handler
3. Reminder cron route
4. Tenant resolution lookup for public site rendering (read-only, published data)
5. Cloudflare hostname status sync

## Time handling
Store UTC. Keep each tenant's IANA zone (`America/Edmonton`). Compute slots in the tenant zone so DST does not shift hours.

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
