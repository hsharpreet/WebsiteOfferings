# 7. Build plan

Ten weeks from Sep 21 reach a first paying shop by Nov 27, with three pilot shops using the product free from week 7.

| Week | Dates (2026) | Phase | Deliverable | Exit test |
|---|---|---|---|---|
| 1 | Sep 21-27 | Foundations | Repo, tooling, Supabase project, schema + RLS, CI, VPS deploy pipeline | RLS test suite passes; hello-world deploys from Git |
| 2 | Sep 28-Oct 4 | Tenancy | Hostname routing, wildcard subdomains, auth, tenant creation | Two test shops render on two subdomains, isolated |
| 3-4 | Oct 5-18 | Template | One-page template, 4 themes, motion, images, SEO tags | Lighthouse mobile >= 90; right at 380 px |
| 5 | Oct 19-25 | Booking engine | Slot calc, booking API, exclusion constraint, manage links | 200 slot tests incl. DST and race cases |
| 6 | Oct 26-Nov 1 | Client booking + messages | Booking UI, email + SMS confirmations and reminders | Book/reschedule/cancel end to end on a phone |
| 7 | Nov 2-8 | Owner dashboard | Calendar, block time, walk-ins, edit site | 3 pilot shops onboarded by hand, free |
| 8 | Nov 9-15 | Wizard + AI copy | 7-step wizard, Claude copy call, preview | A stranger goes email -> live site in < 15 min |
| 9 | Nov 16-22 | Billing + domains | Stripe trial/subscription, custom hostname flow, marketing site | Test card -> paid; own domain gets SSL with no manual steps |
| 10 | Nov 23-27 | Launch | Pilot fixes, demo video, founding offer opens | First paying customer |

Phase 2 (January 2027): Retell voice agent, deposits, Google Calendar sync, Google Business Profile import.

## Harry's non-code tasks this week
- Choose the name; buy the domain; put it on Cloudflare
- Open Stripe, Twilio (number approval can take days), Resend, Supabase, Sentry accounts
- Visit five barbershops with the promise from docs/01 and note objections in `docs/support.md`
