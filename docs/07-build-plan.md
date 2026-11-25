# 7. Build plan

_This week-by-week plan is from Oct 2026. It is not the current price list or the current build state. See `docs/STATUS.md` and `lib/pricing.ts`._

Revised Oct 18, 2026. Six weeks to first paying customer by Nov 27.
Foundations are partially done; weeks are now numbered from current state, not from Sep 21.

| Week | Dates | Phase | Deliverable | Exit test |
|---|---|---|---|---|
| 1 | Oct 18–25 | Foundations | Prettier + Playwright, Supabase + migration 0001, RLS tests, double-booking test, CI, Docker + VPS deploy, Sentry | RLS suite green; hello-world live on VPS; `/api/health` 200 |
| 2 | Oct 26–Nov 1 | Portal + intake | Marketing portal homepage, 6-step intake form, Stripe $199 onboarding payment, "request received" email | Form submits → `site_requests` row → Stripe payment → confirmation email |
| 3 | Nov 2–8 | Admin panel v1 | Harry's admin: view requests, create tenant, edit site content via admin form, publish, "site live" email | Harry can take a request from `pending` to `live` in < 10 min |
| 4 | Nov 9–15 | Real booking + hostname routing | Hostname routing via proxy.ts, real tenant reads, real booking API replacing demo | Two test tenants on two subdomains, fully isolated; bookings stored in DB |
| 5 | Nov 16–22 | Owner dashboard + revisions | Client revision request form (2/month), Harry's revision queue in admin panel, owner dashboard (calendar view) | Client submits revision → Harry sees it in admin → marks done → client email |
| 6 | Nov 23–27 | Add-ons + launch | AI receptionist (Retell) add-on, Google Calendar sync, pilot shops onboarded (3 free), founding offer page | First paying customer (real card, real site, real booking) |

## Phase 2 (January 2027)
- 4 more themes (Classic, Modern, Luxe, Street)
- Gallery section
- Deposits + no-show fees (Stripe)
- Live chat widget
- Voice agent outbound (Bland/Retell)
- Google Business Profile import
- Multi-location

## Harry's non-code tasks (ongoing)
- Choose the product name + buy the domain; point it to Cloudflare
- Open Stripe, Twilio (number approval takes days), Resend, Supabase, Sentry accounts
- Sign up for Retell and get a test phone number
- Visit 5 barbershops with the pitch from `docs/01` and note objections in `docs/support.md`
- Confirm VPS OS, RAM, what else runs there, SSH or Coolify access (needed for T-1.6)
- Provide Notion build-log page ID for doc-syncer
