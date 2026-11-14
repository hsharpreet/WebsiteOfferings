# 14. Next steps to the first paying shop

_Updated 2026-11-14. Only open items. Launch target: first paying shop by **Nov 27, 2026**.
Harry's own steps are in `../YOUR_STEPS.md`; current state is in `docs/STATUS.md`._

## Build order

1. **Go live on bookfront.ca** once Harry says so: live Stripe bundle price, `CHRISTMAS-60` coupon,
   webhook endpoint and price IDs; `EMAIL_FROM`, `TWILIO_FROM_NUMBER`, `CRON_SECRET` in
   `/opt/bookfront/.env`; a second crontab line for bookfront.ca; `docker compose up -d --build`.
2. **Security review** of the new public routes (`/api/onboarding`, `/api/demo-shop/*`,
   `/api/cron/reminders`) before ads send traffic to them.
3. **WEB-011** welcome email to the customer. **WEB-010 Supabase:** migrations 0001 and 0002 (the
   tenant schema; review the anon insert policy on `site_requests` first), clients, RLS tests.
4. **WEB-016 slices 3-4:** go-live subscription created from the sign-up's metadata, with the
   12-month CHRISTMAS coupon (`plan_coupon`).
5. **WEB-012 Twilio texts:** Bookfront's four approved sign-up texts and an inbound STOP/HELP webhook.
6. **WEB-009 Admin panel**, **WEB-018 calendar feed route**, **WEB-014 per-shop AI receptionists**
   (including minute tracking, the 80% email and the Extra minutes pack).

## Promises on the site that are not built yet

Build these or soften the wording before the first AI customer:

- The AI "takes a message and sends it to you right away".
- "We email you at 80% of your minutes", and adding the Extra minutes pack.
- Booking appointments into a customer's own calendar (ADR 0013).
- Reminder texts for a shop's clients (each shop needs its own toll-free number and verification).

## Open decisions

- Cloned voice fee: suggested $49 once, with the speaker's written consent. Not on the site.
- `public/bookfront-intro.mp4` (6.8 MB, untracked): keep with Git LFS, move out of the repo, or delete.
- Move bookfront.ca DNS to Cloudflare before the first customer site on its own domain.
