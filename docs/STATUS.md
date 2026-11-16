# Status

_Last updated: 2026-11-16 by lead. Older entries are in Git history._

## What is live

| Thing | State |
|---|---|
| bookfront.ca | Live since 2026-11-14. Now on commit `109b77a` or later (VPS `/opt/bookfront`, container `bookfront`). Deploy: `git pull && docker compose up -d --build`. Rollback images: `bookfront:before-2026-11-15`, `bookfront:before-golive-2026-11-14` |
| Live checkout | **On, and proven with a real card on 2026-11-15** (HS's Salon, $125.58, refunded). Both customer emails, both of ours, the Stripe receipt, the sheet row and the details form all worked. Findings: `docs/14-next-steps.md` |
| Stripe | **Managed Payments is off** (Harry agreed, 2026-11-16). Every checkout now sends `managed_payments.enabled = false` (`lib/checkout.ts`), and a live check on 2026-11-16 (`/root/mp_check.py`) showed no Managed Payments and no tax on a new checkout. We are the seller, receipts carry our name, and **no GST is charged** until Harry registers. The test customer and subscription are deleted |
| Test site | https://bookfront-test.truagenticai.com (container `bookfront_test`, image `bookfront:test`, source in `/opt/bookfront-test`, Stripe test mode). Redeploy: copy the source, `docker build -t bookfront:test /opt/bookfront-test`, `/root/deploy_test_v2.sh` |
| Prices | **Two website plans since 2026-11-16 (ADR 0018):** Website $49/mo ($19.60 with the code, no booking, changes $25 each) and Website with booking $99/mo ($39.60). Same $299 setup. The Terms carry no amounts. `lib/pricing.ts` (ADR 0015 to 0018). Coupon wording is only in the top bar and on `/offer`. The Christmas offer is capped at the first 1,000 businesses (Harry confirmed 2026-11-15); nothing counts them yet |
| Emails | From hello@bookfront.ca (Resend, free plan: 3,000 a month, 100 a day). To us: "New customer: …" on payment, then again with the build details. To the customer: welcome on payment, "we have your details" after the form (only to the address that paid). A third email, "New Bookfront sign-up: …", comes from n8n through a Gmail account, so it shows that Gmail address as the sender; it duplicates ours |
| Sign-up records | Email, Google Sheet "Bookfront sign-ups" (n8n), table `signups` |
| Details form | After payment. It now says the customer can email the details or book a call instead |
| Call list | `/leads` (password `LEADS_PASSWORD`). Weekdays 14:30 UTC, 30 new Calgary businesses, never the same one twice (60 on the list). Each one has three scores out of 100 (their website, likely to want a new website, likely to want the AI receptionist), what to offer, an AI read of its home page (Claude Haiku), its own call script, and a price box beside the script. Guide: `docs/20-leads.md` |
| Analytics | Google Analytics 4 is on (`G-EPWLW6BHQG`), only for visitors who accept analytics, only on bookfront.ca |
| Privacy page | Says information is stored in the United States and names where (EN/FR/ES). The web server is Hostinger in Boston; Supabase is `us-west-2` |
| Phone line (855) 772-2650 | Version 7 is published (Christmas offer conditions). The knowledge base has the two website plans (2026-11-16). **The main prompt still describes one website plan**: a published version cannot be edited, so Harry opens the agent in Retell to start a new draft, then `/root/retell_plans_2026-11-16.py` adds the plans and he publishes |
| Home page videos | One player between the first two tiles (`components/portal/HomeVideos.tsx`): the spoken AI call and the demo sites, cut to stop before the price card (`public/videos/`, about 1 MB each). Muted autoplay when in view, sound button |
| Ads | Four vertical videos: `brag-output/`, `brag-output-demos/`, `brag-output-ai/` (silent) and `brag-output-ai-voice/` (the call, spoken, 39 s, with the name question). Each has `share-copy.txt` |
| Twilio texts | Approved for 10 texts a month. Resubmit only if texts start failing (error 30032 or 30035 in `sms_log`) |
| truagenticai.com Insights | n8n workflow `TruInsightsPub001` (Mondays 9 AM) saves a WordPress draft and emails Harry a link to it; Harry publishes. The duplicate sign-up email from n8n is removed. Backups: `/root/.secrets/n8n-backup-2026-11-16/` |

## Decisions in force

- **Customers have no login.** Stripe emails receipts; customers email hello@bookfront.ca or use `/support`.
- **Pricing and refunds:** ADR 0015, 0016, 0017. CHRISTMAS = 60% off everything, monthly fees for 12 months, first 1,000 businesses or 31 Dec 2026.
- **Price lock:** the regular website price for 5 years, the regular AI receptionist price for 2 years (Harry, 2026-11-16). It is a promise on price, not a minimum term.
- **Terms (2026-11-16):** our footer credit and the right to show a customer's site as our work (with an opt-out), content rights, failed payments, changes to the Terms. Not yet read by a lawyer.
- **Details form stays after payment**, with "email us or book a call" as the other way.
- **Lawyer review waits** until there are paying customers (Harry, 2026-11-15). Harry has read and accepted the refund policy, offer terms and 5-year price lock.
- **Time zone:** `America/Edmonton` in our code; the Retell agent uses `America/Regina`.

## Known risks

- **GST**: nothing charges GST now. The site says "before GST". Harry asks the accountant when to register; then Stripe Tax or a tax rate goes on.
- The first ad (`brag-output/`) shows "English · French · Spanish" and the first three ads end on a price card. Only cut versions are on the website. New versions are a later task (Harry, 2026-11-16).
- Open question from Harry: replace "first month free, then a 30-day refund on the first paid month" with one plain money-back guarantee. Lead's advice is in the 2026-11-16 summary; nothing changed yet.
- Three websites on the call list cannot be read from our server (robot protection, or the site refuses our server's address). They show "could not be checked".
- Traefik keeps an access log on the server (visitor address, page, time) for every site it serves. Nothing reads it; it has no clean-up schedule.
- Rate limits are in memory (fine for one container). They trust Traefik's forwarded address; revisit when DNS moves to Cloudflare.
- The call list downloads websites that Google lists. It refuses private addresses but follows redirects; the result is only shown to us.
- The code CHRISTMAS has no end date or counter in code (WEB-030).
- Google's terms: listing details in `call_list` should be refreshed or removed after 30 days if unused (first rows: 2026-12-14).
- French and Spanish are missing for the demo shop, `/support`, onboarding and `/leads`.
- The voiced ad says "a confirmation text is on its way". Texts for a shop's own clients are not built.

## Where to look

Harry's to-do list: `../YOUR_STEPS.md` · Next session: `docs/14-next-steps.md` · Board: `docs/BOARD.md`
· Product pages in Notion (Bookfront, Leads dashboard, Yield Scanner, Tru Agentic AI) · Server secrets backups: `/root/.secrets/` on the VPS
