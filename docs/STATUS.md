# Status

_Last updated: 2026-11-14 by lead. Older entries are in Git history._

## What is live

| Thing | State |
|---|---|
| bookfront.ca | Live on the Hostinger VPS (`/opt/bookfront`, container `bookfront`), still on the 2026-11-13 afternoon commit (`482e0bc`). Deploy: `git pull && docker compose up -d --build` |
| Live checkout | **Off.** Waiting on Harry's go-ahead. Go-live list: `docs/14-next-steps.md` item 1 |
| Test site | https://bookfront-test.truagenticai.com (container `bookfront_test`, image `bookfront:test`, source copied to `/opt/bookfront-test`, settings `/opt/bookfront/.env.test`, Stripe test mode, not indexed). Runs everything up to ADR 0017. Redeploy: copy the source, `docker build -t bookfront:test /opt/bookfront-test`, `/root/deploy_test_v2.sh` |
| Prices | Source of truth `lib/pricing.ts` (ADR 0015, 0016, 0017). Domain $4.99/mo, Extra minutes $129 |
| Stripe | Test and live: new $4.99 domain and $129 minutes prices created 2026-11-14, old ones archived. **Live still lacks** the AI bundle price, the `CHRISTMAS-60` coupon and a webhook endpoint |
| Sign-up records | Test site: Stripe webhook → email from hello@bookfront.ca to hello@ and Harry's Gmail, Google Sheet through n8n, and table `signups` |
| Onboarding details | `/onboarding`: one tile per team member. Sent to `/api/onboarding` → one email + table `onboarding_details` |
| Demo shop | `/demo-shop` and `/d/<token>` (ADR 0017). Cal.com availability and bookings, texts from (855) 772-2650, reminders by server crontab every 5 minutes (`/root/bookfront_reminders.sh`, log `/var/log/bookfront-reminders.log`). Checked end to end on the test site without texts; a real text has not been received on a phone yet |
| Supabase | Migration 0003 applied (`signups`, `onboarding_details`, `demo_bookings`, `sms_log`; RLS on, no policies; anon read and insert checked and refused). Migrations 0001 and 0002 not applied |
| Resend | bookfront.ca verified (sending only). `EMAIL_FROM` set on the test site |
| Phone line (855) 772-2650 | Published version is 5. **Draft 6** has the clock fix (`America/Regina`, same UTC-6 clock as Alberta) and the 2026-11-14 prices; needs Harry's test and **Publish**. Knowledge base updated (applies to every version) |
| Twilio texts | Toll-free verification approved for account notifications, declared volume **10 texts a month**. Balance US$16 |
| Brand | Logo and icon in `public/brand/`; site favicon replaced |

## Decisions in force

- **Customers have no login.** Stripe emails receipts; customers email hello@bookfront.ca or use `/support`.
- **Pricing and refunds:** ADR 0015, 0016, 0017. CHRISTMAS = 60% off everything, monthly fees for 12 months.
- **Domains we register** are in the customer's name; transfer free after 12 months, $50 before (ADR 0017).
- **Demo shop** is Bookfront's own; texts only in Bookfront's name, only with a ticked consent box.
- **Time zone:** `America/Edmonton` in our code (Node's data is correct: UTC-6 all year since
  2026-11-01). Retell's data is stale, so the agent uses `America/Regina`. Cal.com is correct.

## Not built yet

- Welcome email to the customer (WEB-011), Bookfront's four sign-up texts and an inbound STOP/HELP
  webhook (WEB-012), go-live subscription automation, real tenant bookings (WEB-010), admin panel
  (WEB-009), calendar feed route (WEB-018), per-shop AI receptionists (WEB-014), minute tracking.
- French and Spanish for the demo shop, `/support` and the onboarding form.

## Known risks

- **Twilio volume.** The approved verification declares 10 texts a month and "account
  notifications". A demo that texts every visitor will pass that quickly; carriers can filter or
  Twilio can suspend. Raise the declared volume (and mention appointment reminders) before ads.
- **New public routes have had no security review:** `/api/onboarding`, `/api/demo-shop/*`,
  `/api/cron/reminders`. They validate input, rate limit by address and phone, accept only
  Canadian and US numbers and cap texts at 300 a day, but the rate limit is in memory.
- The demo shop books real calls on Harry's calendar. Spam bookings are possible; the limits are
  2 active calls and 3 new calls a day per phone number, 5 an hour per address.
- Lawyer review still open: Terms, refund policy, 5-year price lock, crossed-out prices, Privacy,
  and the new domain term.
- The code CHRISTMAS has no end date in code (WEB-030).
- The n8n "Google Sheets account" sign-in has expired; the tracker uses the service account instead.

## Where to look

Harry's to-do list: `../YOUR_STEPS.md` (one folder up) · Roadmap: `docs/14-next-steps.md` ·
Board: `docs/BOARD.md` · Server secrets backups: `/root/.secrets/` on the VPS
