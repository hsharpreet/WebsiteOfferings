# Status

_Last updated: 2026-11-14 (evening) by lead. Older entries are in Git history._

## What is live

| Thing | State |
|---|---|
| bookfront.ca | **Went live 2026-11-14** on commit `2efa1fd` (VPS `/opt/bookfront`, container `bookfront`). Deploy: `git pull && docker compose up -d --build`. Previous image kept as `bookfront:before-golive-2026-11-14`; previous settings in `/root/.secrets/bookfront.env.before-golive-2026-11-14` |
| Live checkout | **On.** One Stripe checkout: one-time fees today, monthly after a 45-day trial (35 with Priority). Seven combinations created against live Stripe and compared (`/root/test_checkout_live.py`), then expired unpaid. **No real card payment has been made yet** |
| Stripe live | Bundle price, coupon `CHRISTMAS-60` (60%, 14 months, six products), webhook endpoint `https://bookfront.ca/api/stripe/webhook` (`checkout.session.completed`). IDs in `/root/.secrets/bookfront-stripe-ids-live.json` |
| Test site | https://bookfront-test.truagenticai.com (container `bookfront_test`, image `bookfront:test`, source copied to `/opt/bookfront-test`, `/opt/bookfront/.env.test`, Stripe test mode). Same code as live. Redeploy: copy the source, `docker build -t bookfront:test /opt/bookfront-test`, `/root/deploy_test_v2.sh` |
| Prices | `lib/pricing.ts` (ADR 0015 to 0017). Coupon wording is only in the top bar and on `/offer` |
| Emails | From hello@bookfront.ca (Resend). To us: one threaded subject per customer ("New customer: …"), first on payment, then with the build details (that second one repeats the order). To the customer: welcome on payment, "we have your details" after the form. Stripe sends receipts in live mode only |
| Sign-up records | Email, Google Sheet "Bookfront sign-ups" (n8n), table `signups` |
| Demo shop | `/demo-shop`: texts on the left, the AI phone line on the right, five times then "pick a date". Reminders by crontab every 5 minutes for both sites |
| Call list | `/leads` (password `LEADS_PASSWORD` in `/opt/bookfront/.env`). Table `call_list`. Cron on weekdays 14:30 UTC adds `LEADS_DAILY` (30) businesses in `LEADS_CITY` (Calgary, AB). 30 rows from the first run. Guide: `docs/20-leads.md` |
| Analytics | Google Analytics 4 code is in place behind the consent banner. **Off** until a measurement ID is put in `lib/analytics.ts` |
| Phone line (855) 772-2650 | Version 6 published by Harry (clock fixed with `America/Regina`). "Call us" wording is on (`PRICING.aiLineLive`) |
| Supabase | Project is in `us-west-2`. Tables from 0001, 0002 (older, unused `leads` and `call_log`), 0003 and 0004. RLS on |
| Twilio texts | Approved for 10 texts a month; the edit screen is gone, so a higher volume means a new submission. Harry's call: carry on and resubmit only if texts start failing (error 30032 or 30035 in `sms_log`) |
| truagenticai.com Insights | n8n workflow `TruInsightsPub001` now saves WordPress **drafts** (Harry approves and publishes) |

## Decisions in force

- **Customers have no login.** Stripe emails receipts; customers email hello@bookfront.ca or use `/support`.
- **Pricing and refunds:** ADR 0015, 0016, 0017. CHRISTMAS = 60% off everything, monthly fees for 12 months.
- **Domains we register** are in the customer's business name; three forwarding addresses free;
  mailboxes quoted; transfer free after 12 months, $50 before.
- **Details form stays after payment** (lead's recommendation after Harry asked; reasoning in `docs/14`).
- **Time zone:** `America/Edmonton` in our code; the Retell agent uses `America/Regina`.

## Known risks

- No real payment has gone through the live checkout. Make one and refund it before ads.
- New public routes have had no security review: `/api/onboarding`, `/api/demo-shop/*`,
  `/api/cron/*`, `/api/leads`. Rate limits are in memory.
- Twilio volume (above). The demo shop books real calls on Harry's calendar.
- Lawyer review open: Terms, refund policy, offer terms, price lock, crossed-out prices, Privacy, domain term.
- The code CHRISTMAS has no end date in code (WEB-030). `/offer` states the limits; nothing counts customers.
- Google's terms: listing details in `call_list` should be refreshed or removed after 30 days if unused.
- French and Spanish are missing for the demo shop, `/support`, onboarding and `/leads`.

## Where to look

Harry's to-do list: `../YOUR_STEPS.md` · Next session: `docs/14-next-steps.md` · Board: `docs/BOARD.md`
· Server secrets backups: `/root/.secrets/` on the VPS
