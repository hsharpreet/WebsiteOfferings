# Leads: "Text them the info" button (only after they say yes on the call), sent from our VoIP.ms number
- From: owner via Telegram, 2026-12-02 00:17 UTC (msg 1045), after HQ advised against cold texts (msg 1042)
- Agent: frontend-dev + backend-dev (small)

## Owner's words
"Yes, let's build the text them the info button, which would send a text message. ... we would be sending it from voip.ms rather than Twilio because that's the number we're going to call them from. And it's a great idea to ask them before we send out the text message. Let's prepare the message which would include almost all the selling high points."

## Do
1. On each lead card, in the "After the call" box: a checkbox "They said yes to a text" (EN/FR/ES) and a button "Text them the info", disabled until the box is ticked and the lead has a phone number. One send per lead per 24 h; show "Sent ✓ <time>" after.
2. Server: new `POST /api/leads/text-info` (same leads password auth as `/api/leads`). Sends with the existing VoIP.ms sender in `lib/sms.ts` (`VOIPMS_*` env). Records on the lead: `consent_text_at`, `consent_note` ("verbal yes on call by <caller>"), `info_text_sent_at`, and appends to notes. If VoIP.ms env is missing or texts are switched off, return a clear "Texting is not switched on yet" and send nothing. Respect the existing texts on/off switch: add a separate flag `LEADS_TEXT_INFO_ENABLED` (default off) so this one path can be turned on without turning on the other texts. Migration only if new columns are needed (additive, nullable).
3. If VoIP.ms says the number cannot receive SMS (landline), show "This number can't get texts. Try email." and don't mark it sent.
4. **The message** — max 3 SMS segments (~450 chars, plain GSM characters, no emoji). Use numbers from `lib/pricing.ts` only, never hard-code. Selling points, in this order: who we are (Harry at Bookfront, Calgary/Canadian); website with online booking so customers book 24/7; AI receptionist that answers calls when they're busy (optional); Christmas deal: 60% off, website from $<launch monthly>/mo when the year is paid up front + one-time setup $<launch setup>; live in days, cancel anytime with a prorated refund (check /terms wording); link to a demo (`/demos`) or a short link from `lib/short-links.ts`; reply STOP to opt out (required). Draft EN, FR and ES versions; the caller picks the language with the lead's language or a small selector. Put the 3 drafts in `## Result` for HQ to review.
5. Tests: consent required, 24 h limit, flag off → no send, landline error, message length ≤ 3 segments in all 3 languages, prices come from `lib/pricing.ts`. Lint, typecheck, full tests.

## Rules
No real texts sent during the run (mock the VoIP.ms call). No deploy. No secrets in git. Add `## Result`.

## Result

Built. Nothing was texted. The flag is off, so a deploy does not start sending. Card `WEB-110` is in Review.

### What changed
- `components/leads/LeadsView.tsx` and `app/globals.css`: in After the call, checkbox "They said yes to a text", a language selector (defaults to the page language), an optional "Your name" (remembered in this browser only), and "Text them the info". The button stays disabled until the box is ticked and the lead has a phone. After a send, or if one went out in the last 24 hours, the card shows "Sent ✓" plus the Alberta time. EN/FR/ES labels are in `lib/i18n/leads-list.ts`.
- `app/api/leads/text-info/route.ts`: `POST`, same leads password cookie as `/api/leads`. Sends with `sendSmsVoipms`. Writes `consent_text_at`, `consent_note` (`verbal yes on call by <name>`, or "the caller" if the name box is empty), `info_text_sent_at`, and appends a line to the notes. Refuses a missing yes, a second text inside 24 hours, a do-not-call lead, a number already on `sms_optouts`, and a VoIP.ms `sms_failed` (treated as a number that cannot take texts). That last one returns "This number can't get texts. Try email." and does not mark the lead sent.
- `lib/leads/text-info.ts`, `lib/leads/text-info-time.ts`: the three messages and the 24-hour check. Dollar amounts, the 60% and the 7 days are read from `lib/pricing.ts` (`basicMonthlyLaunch`, `basicSetupLaunch`, `launchOffPercent`, `CANCEL.days`). The link host comes from `appBase()` in `lib/short-links.ts`, then `/demos`. No per-lead `/b/` code, so the link does not expire and does not need a new database row.
- `supabase/migrations/0014_leads_text_consent.sql`: three nullable columns on `call_list`. The table already has RLS on and no policies. `0013` is still reserved for in-house booking. `.env.example` documents `LEADS_TEXT_INFO_ENABLED` (must be exactly `1`, and the `VOIPMS_*` keys must be set). This flag does not turn on booking texts or any other texts.
- `lib/leads/types.ts` selects the new columns. **Apply 0014 before deploying this build.** Until then, `GET /api/leads` asks for columns that are not there and the call list will not load.

### Drafts for HQ (plain GSM-7, no emoji, 3 segments each)
Prices below are the live CHRISTMAS Custom Website numbers from `lib/pricing.ts` today: $20/mo and $200 setup. If those constants change, the text changes with them. French and Spanish omit ê, ç, á, í, ó and ú. Those letters would switch the text to Unicode and blow past 3 segments. The cancel line follows /terms: cancel anytime, unused prepaid time is refunded, and the setup is kept after 7 days. The first-7-days full refund (setup included) is on /terms and is not repeated in the text.

EN (386 characters, 3 segments):
Harry at Bookfront in Calgary, Canada. A website with online booking so customers book 24/7. An AI receptionist answers calls when you are busy (optional). Christmas: 60% off. Website from $20/mo when the year is paid up front, plus one-time setup $200. Live in days. Cancel anytime: unused prepaid time is refunded. Setup is kept after 7 days. bookfront.ca/demos Reply STOP to opt out.

FR (432 characters, 3 segments):
Harry de Bookfront, Calgary, Canada. Site avec reservation en ligne: vos clients reservent 24/7. Receptionniste IA en option: elle repond quand vous travaillez. Noel: 60% de rabais. Site des $20/mois si l'annee est payee d'avance, plus mise en place $200. En ligne en quelques jours. Annulez en tout temps: temps prepaye inutilise rembourse. Mise en place gardee apres 7 jours. bookfront.ca/demos Repondez STOP pour vous desabonner.

ES (440 characters, 3 segments):
Harry de Bookfront, Calgary, Canada. Sitio con reserva en linea: sus clientes reservan 24/7. Recepcionista IA opcional que contesta cuando usted trabaja. Navidad: 60% de descuento. Sitio desde $20/mes si el ano se paga por adelantado, mas puesta en marcha $200. En linea en unos dias. Cancele cuando quiera: tiempo pagado no usado se reembolsa. Puesta en marcha se conserva despues de 7 dias. bookfront.ca/demos Responda STOP para cancelar.

### How it was checked
`npm run lint` 0 errors. `npm run typecheck` clean. `npm test` 845 passed (83 files). New tests cover: yes required, flag off sends nothing, missing VoIP.ms keys send nothing, 24-hour limit, landline (`sms_failed`) not marked sent, message length in all 3 languages, and prices coming from `lib/pricing.ts` (a fake $17 / $333 is what the text shows). The button was clicked in jsdom, including the landline sentence and the FR/ES labels. VoIP.ms was mocked. No deploy.

Not checked in a live browser. `/leads` needs the password and the database, and this run was not allowed to send a real text.

### Left
HQ reads the three drafts. Apply `0014_leads_text_consent.sql` before deploy. Leave `LEADS_TEXT_INFO_ENABLED` unset until the wording is accepted. Then set it to `1` on the server (the `VOIPMS_*` keys are already the calling number). WEB-109 (result row at the top) is still in Review and was not changed.
