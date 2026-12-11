# E1 · WEB-146 Leads page: send an info email (with an HQ switch)
- From: owner Tg 1937 + 1939 (2026-12-10): "emails are good to go … add a switch to the HQ dashboard … keep it on by default". When we call a shop, staff often give an email instead of the owner. Card WEB-146.

## Steps
- [ ] 1. On `/leads`, per lead: an email box, two ticks ("Website or booking system", "Custom AI receptionist"; both may be ticked), a Send button with a preview. Send with `lib/email.ts` from `hello@bookfront.ca` (EMAIL_FROM / a lead-email from-address setting; Reply-To hello@bookfront.ca; BCC hello@bookfront.ca so a copy is in its mailbox). Body: short, plain, EN, built from the ticked parts (reuse the wording ideas of the existing info texts), our name and mailing address (`appendEmailFooter`) and a one-line unsubscribe ("reply STOP or unsubscribe and we won't email again"). Keep the template in one file so the owner can edit it.
- [ ] 2. Tracking: save on the lead the email, the ticked interests, sent time and result; the lead row shows "Emailed 10 Dec · Website + AI". Write the migration if a column/table is needed (`supabase/migrations/0016_lead_emails.sql`, RLS on, service role only) plus `docs/runbooks/apply-0016.md`; do NOT apply it. Block a second send to the same address within 7 days unless confirmed.
- [ ] 3. Switch: add `leadEmails` (default ON) to `app_settings` and to `GET/POST /api/hq/settings` like `textInfo`. When off, the Send button is disabled with a short note. Tests for all of this; `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result` with the email preview text pasted in.

## Rules
- No deploy, no database connection, no real email sent. Stop and write Result if near the $2 cap.
