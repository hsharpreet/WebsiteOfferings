# Status

_Last updated: 2026-11-15 (evening) by lead. Older entries are in Git history._

## What is live

| Thing | State |
|---|---|
| bookfront.ca | Live since 2026-11-14. Now on commit `109b77a` or later (VPS `/opt/bookfront`, container `bookfront`). Deploy: `git pull && docker compose up -d --build`. Rollback images: `bookfront:before-2026-11-15`, `bookfront:before-golive-2026-11-14` |
| Live checkout | **On, and proven with a real card on 2026-11-15** (HS's Salon, $125.58, refunded). Both customer emails, both of ours, the Stripe receipt, the sheet row and the details form all worked. Findings: `docs/14-next-steps.md` |
| Stripe | **Managed Payments is on for our checkouts** (Stripe, through Link, is the merchant of record). It charges GST and remits it, sends receipts as "Link", and the card statement reads `LINK.COM* BOOKFRONT`. Our code does not ask for it, so it is switched on in the Stripe account. Harry decides whether to keep it. Account time zone is Eastern; branding has colours but no icon or logo saved |
| Test site | https://bookfront-test.truagenticai.com (container `bookfront_test`, image `bookfront:test`, source in `/opt/bookfront-test`, Stripe test mode). Redeploy: copy the source, `docker build -t bookfront:test /opt/bookfront-test`, `/root/deploy_test_v2.sh` |
| Prices | `lib/pricing.ts` (ADR 0015 to 0017). Coupon wording is only in the top bar and on `/offer`. The Christmas offer is capped at the first 1,000 businesses (Harry confirmed 2026-11-15); nothing counts them yet |
| Emails | From hello@bookfront.ca (Resend, free plan: 3,000 a month, 100 a day). To us: "New customer: …" on payment, then again with the build details. To the customer: welcome on payment, "we have your details" after the form (only to the address that paid). A third email, "New Bookfront sign-up: …", comes from n8n through a Gmail account, so it shows that Gmail address as the sender; it duplicates ours |
| Sign-up records | Email, Google Sheet "Bookfront sign-ups" (n8n), table `signups` |
| Details form | After payment. It now says the customer can email the details or book a call instead |
| Call list | `/leads` (password `LEADS_PASSWORD`). Weekdays 14:30 UTC, 30 new Calgary businesses, never the same one twice. Each one has what to offer, an AI read of its home page (Claude Haiku, `LEADS_AI_MODEL`), and its own call script. Guide: `docs/20-leads.md` |
| Analytics | Google Analytics 4 is on (`G-EPWLW6BHQG`), only for visitors who accept analytics, only on bookfront.ca |
| Privacy page | Says information is stored in the United States and names where (EN/FR/ES). The web server is Hostinger in Boston; Supabase is `us-west-2` |
| Phone line (855) 772-2650 | Version 6 is published. **Draft version 7** adds the Christmas offer conditions; Harry publishes it in Retell. Backup: `/root/.secrets/retell-flow-before-2026-11-15-offer.json` |
| Ads | Four vertical videos: `brag-output/`, `brag-output-demos/`, `brag-output-ai/` (silent) and `brag-output-ai-voice/` (the call, spoken). Each has `share-copy.txt` |
| Twilio texts | Approved for 10 texts a month. Resubmit only if texts start failing (error 30032 or 30035 in `sms_log`) |
| truagenticai.com Insights | n8n workflow `TruInsightsPub001` saves WordPress drafts; Harry publishes. It does not email him |

## Decisions in force

- **Customers have no login.** Stripe emails receipts; customers email hello@bookfront.ca or use `/support`.
- **Pricing and refunds:** ADR 0015, 0016, 0017. CHRISTMAS = 60% off everything, monthly fees for 12 months, first 1,000 businesses or 31 Dec 2026.
- **Details form stays after payment**, with "email us or book a call" as the other way.
- **Lawyer review waits** until there are paying customers (Harry, 2026-11-15). Harry has read and accepted the refund policy, offer terms and 5-year price lock.
- **Time zone:** `America/Edmonton` in our code; the Retell agent uses `America/Regina`.

## Known risks

- **Managed Payments**: an extra 3.5% per payment on top of card fees, customers are told to contact Link for support, and it may not suit a done-for-you service. Our pages say "Stripe emails your receipt" and "before GST", which holds either way. Decide before ads.
- The test subscription `sub_1Uc8okGWsxNM1ILCmEZyoP37` was refunded but is still running (trial ends 2026-12-30). Cancel it in Stripe.
- Rate limits are in memory (fine for one container). They trust Traefik's forwarded address; revisit when DNS moves to Cloudflare.
- The call list downloads websites that Google lists. It refuses private addresses but follows redirects; the result is only shown to us.
- The code CHRISTMAS has no end date or counter in code (WEB-030).
- Google's terms: listing details in `call_list` should be refreshed or removed after 30 days if unused (first rows: 2026-12-14).
- French and Spanish are missing for the demo shop, `/support`, onboarding and `/leads`.
- The voiced ad says "a confirmation text is on its way". Texts for a shop's own clients are not built.

## Where to look

Harry's to-do list: `../YOUR_STEPS.md` · Next session: `docs/14-next-steps.md` · Board: `docs/BOARD.md`
· Product pages in Notion (Bookfront, Leads dashboard, Yield Scanner, Tru Agentic AI) · Server secrets backups: `/root/.secrets/` on the VPS
