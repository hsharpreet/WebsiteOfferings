# E1 · WEB-146 Leads page: send an info email (with an HQ switch)
- From: owner Tg 1937 + 1939 (2026-12-10): "emails are good to go … add a switch to the HQ dashboard … keep it on by default". When we call a shop, staff often give an email instead of the owner. Card WEB-146.

## Steps
- [x] 1. On `/leads`, per lead: an email box, two ticks ("Website or booking system", "Custom AI receptionist"; both may be ticked), a Send button with a preview. Send with `lib/email.ts` from `hello@bookfront.ca` (EMAIL_FROM / a lead-email from-address setting; Reply-To hello@bookfront.ca; BCC hello@bookfront.ca so a copy is in its mailbox). Body: short, plain, EN, built from the ticked parts (reuse the wording ideas of the existing info texts), our name and mailing address (`appendEmailFooter`) and a one-line unsubscribe ("reply STOP or unsubscribe and we won't email again"). Keep the template in one file so the owner can edit it.
- [x] 2. Tracking: save on the lead the email, the ticked interests, sent time and result; the lead row shows "Emailed 10 Dec · Website + AI". Write the migration if a column/table is needed (`supabase/migrations/0016_lead_emails.sql`, RLS on, service role only) plus `docs/runbooks/apply-0016.md`; do NOT apply it. Block a second send to the same address within 7 days unless confirmed.
- [x] 3. Switch: add `leadEmails` (default ON) to `app_settings` and to `GET/POST /api/hq/settings` like `textInfo`. When off, the Send button is disabled with a short note. Tests for all of this; `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result` with the email preview text pasted in.

## Rules
- No deploy, no database connection, no real email sent. Stop and write Result if near the $2 cap.

## Result
Built; all three steps done. Not deployed, migration not applied, no email sent.

**Files**
- `lib/leads/info-email.ts` (the template; edit wording here)
- `lib/leads/lead-email-switch.ts`, `app/api/leads/email/route.ts` (new)
- `components/leads/LeadEmail.tsx` (new), `components/leads/LeadsView.tsx`
- `app/api/hq/settings/route.ts` (`leadEmails`), `lib/email.ts` (`from`, `bcc`), `.env.example` (`LEAD_EMAIL_FROM`)
- `supabase/migrations/0016_lead_emails.sql`, `docs/runbooks/apply-0016.md`, `docs/04-data-model.md`
- `tests/unit/lead-email.test.ts` (new), `tests/unit/hq-settings-route.test.ts`

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1204 passed), `npm run build` all pass. Database and Resend are mocked. Not seen in a browser (including 380 px). No separate qa-tester pass: built in the main session to stay under the $2 cap.

**Choices made**
- Separate `lead_emails` table, so `/leads` keeps working before 0016 is applied. Until then nothing sends.
- No prices in the email, only the `/pricing` link.
- Sender is `LEAD_EMAIL_FROM`, else `Bookfront <hello@bookfront.ca>` (`EMAIL_FROM` is not used for this email).
- Leads marked "do not call" cannot be emailed. Unsubscribe replies are handled by hand: mark the lead "do not call". This blocks that lead only; there is no address-wide block list.
- New labels on the send box are English only.

**Left**
1. Apply 0016, deploy, send one test to yourself (runbook).
2. Add the `leadEmails` toggle in the HQ dashboard itself (this repo only provides the API).
3. Security review (new endpoint that sends email).

**Email preview** (both boxes ticked, example shop "Joe's Barbers")

```
Subject: A website and AI receptionist for Joe's Barbers

Hi,

We called Joe's Barbers and were given this email address, so here is the information. Could you pass it on to the owner?

Bookfront helps small businesses in Alberta get found and booked.

Website or booking system
We build your website for you, with online booking if you take appointments. You fill in one short form and we do the rest.
See examples: https://bookfront.ca/demos

Custom AI receptionist
It answers your phone when you can't, answers common questions and books appointments, day or night.

Prices: https://bookfront.ca/pricing
Full refund within 7 days (conditions on that page).

Questions? Reply to this email or call 403-713-1007.

Thank you,
The Bookfront team

Not interested? Reply STOP or unsubscribe and we won't email again.

--
Bookfront (Tru Agentic AI Inc.)
10 Rue D'Edimbourg, Laval, QC H7M 1M9
```
