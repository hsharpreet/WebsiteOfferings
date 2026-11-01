# 14. Next steps to the first paying shop

_Updated 2026-11-01. Launch target: first paying shop by **Nov 27, 2026**. `docs/BOARD.md` is the live
status and `docs/06-pricing.md` holds the prices and costs._

## Where we are

- **Live:** bookfront.ca, with the multi-page site, pricing and sign-up form.
- **Not built:** saved sign-ups, email alerts, admin panel, real bookings for customer sites,
  automatic monthly billing, sending texts.
- **Biggest risk:** sign-up details reach Harry only through Stripe, and are lost while Stripe isn't
  set up. Fix this before any ads (WEB-011).

## Harry's list

| When | Item | Unblocks |
|---|---|---|
| Waiting | Twilio toll-free verification: resubmitted, pending, about 3 to 5 business days | Texts |
| Today | Redeploy: `cd /opt/bookfront && git pull && docker compose up -d --build` | Latest site |
| Today | Run one Cal.com test booking (`docs/17` part 1) | Website link, agent |
| Today | Make sure the number doesn't ring your phone (`docs/17`, first section) | Work hours |
| In progress | Retell identity check, then the agent and test calls (`docs/17` part 2) | Live agent |
| After tests | Connect the number to Retell (`docs/17` part 3) | Agent on the real number |
| Soon | Resend account, the address that receives alerts, OK for DNS at whc.ca | WEB-011 |
| Soon | Supabase keys | WEB-010 |
| Soon | Stripe live activation under Tru Agentic AI Inc., prices, keys on the server | Payments |
| Before first sale | Lawyer: Terms, guarantee, price lock, crossed-out prices, Privacy | Launch |
| Before tenants | Move DNS to Cloudflare | `*.bookfront.ca` sites |

Stripe prices to create: Setup $499, Monthly $125, AI receptionist $250/mo, AI setup $99, Premium
$50/mo, Managed domain $10/mo, Priority $99, and the CHRISTMAS coupons. Use a $300 amount-off coupon
on setup so it comes to exactly $199.

## Build order

1. **WEB-011 Email + customer list:** alerts to Harry, a saved list with status, an unticked offers
   box. Needs Resend and Supabase.
2. **WEB-010 Supabase:** clients, migrations and RLS tests. Unblocks items 3 to 6.
3. **WEB-016 slices 3-4:** Stripe webhook, go-live subscription, invoices. Until this is built,
   monthly subscriptions are started by hand in Stripe. Needs a security review.
4. **WEB-009 Admin panel:** how a paid request becomes a live site.
5. **WEB-018 feed route:** token-signed calendar feed. Needs a security review.
6. **WEB-012 Twilio texts:** needs Twilio approval.
7. **WEB-014 Customer AI receptionists:** per-shop agents, how each one books, messages emailed to the
   owner, and the 80% usage email.

## Promises on the site that aren't built yet

Build these or soften the wording before the first AI customer:

- The AI "takes a message and sends it to you right away".
- "We email you at 80% of your minutes."
- Booking appointments into a customer's calendar (ADR 0013).
- Reminder texts, until WEB-012 is done and Twilio approves.

## Open decisions

- Cloned voice fee: suggested $49 once, with the speaker's written consent. Not on the site yet.
- `public/bookfront-intro.mp4` (6.8 MB, untracked): keep with Git LFS, move out of the repo, or
  delete.
- Design direction: Harry to send one or two websites with a look to follow.
