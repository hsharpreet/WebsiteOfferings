# WEB-110 Text them the info

Owner (Telegram, 2026-12-02): after a verbal yes on the call, a button on the lead card sends one sales text from the VoIP.ms number. No cold texts. The flag stays off until HQ turns it on.

## Steps

- [x] 1. Message in EN, FR and ES from `lib/pricing.ts` (GSM-7, at most 3 segments) — `lib/leads/text-info.ts`
- [x] 2. Nullable columns on `call_list` — `supabase/migrations/0014_leads_text_consent.sql`
- [x] 3. `POST /api/leads/text-info` (password cookie, flag, 24 h, landline, no send when off)
- [x] 4. Checkbox and button in the After the call box (EN/FR/ES), disabled until yes + a phone number
- [x] 5. Tests, lint, typecheck. No live text. No deploy.
- [x] 6. (Run 92) Fuller EN/FR/ES text: who we are, all three plans at today's CHRISTMAS prices from `lib/pricing.ts`, promotion and end date, live in days, cancel anytime, demo link, 403-713-1007, Reply STOP. At most 4 GSM-7 segments (612). Flag still off.
- [x] 7. (Run 94) Tailored per-interest text (`website | booking | ai | all`, default `all`): 4-way choice next to the consent checkbox on `/leads` with live text preview + segment count (EN/FR/ES); single-plan texts fit 1 GSM-7 segment in EN (152–159 chars) and 2 segments in plain GSM-7 FR/ES (210–224 chars); `POST /api/leads/text-info` validates `interest` (400 on invalid, default `all`) and logs `Info text sent: <interest>` in lead notes (no new migration). Flag still off.
