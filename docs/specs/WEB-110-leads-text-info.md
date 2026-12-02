# WEB-110 Text them the info

Owner (Telegram, 2026-12-02): after a verbal yes on the call, a button on the lead card sends one sales text from the VoIP.ms number. No cold texts. The flag stays off until HQ turns it on.

## Steps

- [x] 1. Message in EN, FR and ES from `lib/pricing.ts` (GSM-7, at most 3 segments) — `lib/leads/text-info.ts`
- [x] 2. Nullable columns on `call_list` — `supabase/migrations/0014_leads_text_consent.sql`
- [x] 3. `POST /api/leads/text-info` (password cookie, flag, 24 h, landline, no send when off)
- [x] 4. Checkbox and button in the After the call box (EN/FR/ES), disabled until yes + a phone number
- [x] 5. Tests, lint, typecheck. No live text. No deploy.
