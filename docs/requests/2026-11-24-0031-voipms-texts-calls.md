# WEB-044 + WEB-043 + WEB-042: short links, demo booking texts via VoIP.ms, click-to-call
- From: owner via terminal, 2026-11-23 (dictated; HQ restated below)

## What HQ understood
VoIP.ms is approved. The owner put these keys in the **live server file `/opt/bookfront/.env`** (not .env.test):
`VOIPMS_API_USER` (login email), `VOIPMS_API_PASSWORD` (API password), `VOIPMS_DID` (10 digits, a 403 Calgary number).
There is no `VOIPMS_API_KEY`; VoIP.ms's API only needs user + API password. Plan: `docs/21-voipms-sms-plan.md`.
Never print or commit secret values.

Order of work (each step: build → test → tick in the spec):
1. **WEB-044 short links** on our own domain: `bookfront.ca/b/<code>` (short random code) → full URL, with
   expiry and click count. Stored in Supabase (new migration, RLS on). Used inside texts to keep them short.
2. **WEB-043 demo booking texts:** on the demo booking site (Stillwater `/s/stillwater`, or Northline if that is
   the one with real booking; pick and note it), send real texts through VoIP.ms when a booking is
   **made, changed or cancelled**, plus the existing day-before reminder. Format, under 160 characters where possible:
   `Bookfront: Northline Barbers. Hi Marcus, your booking is confirmed for Nov 24, 9:00 AM. Confirm or change: bookfront.ca/b/x7k2p Reply STOP to opt out.`
   Always starts with "Bookfront: <business name>." Only send if the visitor ticked an unticked opt-in box. Keep the daily cap.
   The link opens a small page that clearly shows **which website/business the booking is from**, the
   booking details, buttons to **Confirm**, **Change** and **Cancel**, and our contact email (hello@bookfront.ca) for questions.
   Inbound route for STOP/START via VoIP.ms callback URL with a shared secret (plan step 4).
   Bookfront's own account texts stay on Twilio (approved use, docs/19). Don't change those.
3. **WEB-042 click-to-call on /leads:** step 1, a "Call" button per lead using a `tel:` link (opens the
   owner's Mac softphone "Telephone"), and log the call attempt like today's call log. Step 2, research only:
   options for calling inside the browser with VoIP.ms (WebRTC gateway etc.), with costs, written to
   `docs/research/2026-11-24-browser-calling.md`. Don't build step 2.
4. Write `docs/23-voipms-setup.md` for the owner: plain steps to (a) set DID routing to the softphone with
   voicemail as failover and voicemail-to-email, (b) forward incoming texts to email and use the portal's SMS
   message centre, (c) set the DID as outbound caller ID, (d) set the SMS callback URL we built, (e) add the VPS IP
   72.61.11.37 to the API allow list. Free options only.
Tests: unit tests with mocked VoIP.ms fetch; lint; typecheck. You can't reach the server unattended: don't
deploy, and list in the Result exactly what the owner or HQ must do on the server to test live.
Don't touch Stripe or AI receptionist prices (owner hold, D-006).

## Result

**Built (not deployed):** WEB-044 short links, WEB-043 demo booking texts via VoIP.ms, WEB-042 click-to-call. Cards are in Review.

**Choices made:** the real booking is `/demo-shop` (Northline and Stillwater have no booking behind them), so the business name in texts is "Bookfront Demo Shop" (D-007). Without `VOIPMS_*` keys the demo shop keeps using Twilio. Short link lives until 2 days after the booking time. Texts over 160 characters are split. START re-enables texts for upcoming bookings. Bookfront's own account texts and Stripe/AI prices were not touched.

**Files:** `supabase/migrations/0006_short_links_voipms.sql`, `lib/short-links.ts`, `lib/sms.ts`, `lib/db.ts`, `lib/demo-shop/{reminders,service,inbound}.ts`, `app/b/[code]/route.ts`, `app/api/sms/voipms/route.ts`, `app/api/leads/route.ts`, `components/leads/LeadsView.tsx`, `components/demo-shop/ManageView.tsx`, `app/messaging/page.tsx`, `.env.example`, tests (`lib/sms-voipms.test.ts`, `lib/short-links.test.ts`, `lib/demo-shop/inbound.test.ts`, `lib/demo-shop/reminders.test.ts`), docs (`23-voipms-setup.md`, research `2026-11-24-browser-calling.md`, spec, BOARD, STATUS, DECISIONS, 04-data-model).

**Checked:** `tsc --noEmit` clean, lint 0 errors (1 old warning), 253 unit tests pass (VoIP.ms fetch mocked). Not run: browser check, live VoIP.ms, Supabase migration, qa-tester/security-reviewer subagents (done inline; the public callback and redirect routes deserve a security review).

**To test live (owner / HQ on the server):**
1. Apply `supabase/migrations/0006_short_links_voipms.sql` in Supabase.
2. Add `VOIPMS_CALLBACK_SECRET=<long random>` to `/opt/bookfront/.env` (the other three VOIPMS keys are already there).
3. Owner does `docs/23-voipms-setup.md` (routing, email forward, caller ID, callback URL, API allow list for 72.61.11.37).
4. Deploy (`git pull && docker compose up -d --build`).
5. Book a call at /demo-shop with the text box ticked: expect the text from the 403 number, link opens /d/<token>. Reply STOP, then START. Press Call on a /leads card and check `call_attempts`.

**Left:** step 2 browser calling is research only. Live test and the D-007 answer.
