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
