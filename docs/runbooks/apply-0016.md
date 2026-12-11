# Apply 0016: lead info emails (WEB-146)

Until this is applied, `/leads` shows "Email is not set up yet" and sends nothing.

1. Supabase dashboard (TEST first) → SQL Editor → paste `supabase/migrations/0016_lead_emails.sql` → Run.
2. Check: `select relrowsecurity from pg_class where relname = 'lead_emails';` returns `true`.
3. Check the server has `RESEND_API_KEY`. The sender is `Bookfront <hello@bookfront.ca>` (override with `LEAD_EMAIL_FROM`); bookfront.ca must be verified in Resend.
4. Deploy, open `/leads`, and send one to your own address. Confirm it arrives and a copy reaches hello@bookfront.ca.
5. Repeat on production.

Switch: HQ settings `leadEmails` (default On).

Unsubscribes are handled by hand: when someone replies STOP or unsubscribe, set that lead to "do not call" on `/leads` (this blocks further emails to that lead).

Undo: `drop table lead_emails;` (loses the send history).
