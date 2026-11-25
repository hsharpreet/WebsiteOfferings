# 21. VoIP.ms texts for the Stillwater demo (plan, 2026-11-17)

_Superseded for the demo by WEB-061 (ADR 0024), live 2026-11-25. The keys, including `VOIPMS_DID`, are on the live server. 15-minute demo texts use Twilio. 30-minute demo texts use VoIP.ms. Paying shops wait on VoIP.ms's reply to the 2026-11-25 email (D-008). The steps below are the original plan._

_Low priority. Nothing is built yet. Waiting on Harry's VoIP.ms account approval (requested
2026-11-17)._

## Why

Twilio approved our toll-free number only for Bookfront's own messages, so a demo business like
Stillwater cannot text "its" clients a booking confirmation. VoIP.ms sells Canadian local numbers
(DIDs) with SMS and has an HTTP API, so the Stillwater demo can send a real confirmation and reminder
from a Calgary number. It can also be the calling number for the call list (docs/20).

## How the VoIP.ms API works

- Endpoint: `https://voip.ms/api/v1/rest.php`, plain GET or POST with query parameters, JSON reply
  (`{"status":"success", ...}`).
- Auth: `api_username` = the VoIP.ms login email, `api_password` = a separate API password set in
  the portal (not the login password).
- The API must be switched on in the portal, and only listed IP addresses may call it: add the
  VPS address 72.61.11.37.
- Send a text: `method=sendSMS&did=<our DID, 10 digits>&dst=<client, 10 digits>&message=<text>`.
  160 characters per SMS; longer text needs `sendMMS` or splitting. URL-encode the message.
- Incoming texts (replies, STOP): on the DID's settings, turn on SMS and set the "SMS URL callback"
  to a URL on our server; VoIP.ms fills in placeholders such as `{FROM}`, `{TO}`, `{MESSAGE}`.
  (Check the exact placeholder names in the portal when the account is open.)
- VoIP.ms may limit accounts whose texts look like marketing or bulk sending. Ours are one-to-one
  booking messages with a daily cap, which is the allowed kind.

## What Harry does (about 15 minutes, once approved)

1. Buy one Calgary DID (403 or 587) with SMS turned on. Note the number.
2. Main menu → SOAP and REST/JSON API: enable the API, set an API password, add IP 72.61.11.37.
3. DID settings → Message Service (SMS/MMS): enable, set the callback URL we give you.
4. Put three lines in `/opt/bookfront/.env.test` (test site first), never in chat:
   `VOIPMS_API_USER=`, `VOIPMS_API_PASSWORD=`, `VOIPMS_DID=`. Tell me when done.

## What we build (about half a day)

1. `lib/sms.ts`: a second sender, `sendSmsVoipms(to, body)`, with the same `SmsResult` shape and
   the same `normalisePhone` guard (Canada/US only). Unit test with a mocked fetch.
2. A `provider` choice per use: Bookfront's own texts stay on Twilio (approved); demo-business
   texts (Stillwater confirmation, reminder, cancel) go through VoIP.ms.
3. Stillwater booking: after a booking is confirmed, text the client "Stillwater Massage Studio
   (demo): you're booked for … Reply STOP to opt out." Only if the visitor ticked an unticked
   consent box on the booking form. Same daily cap as the demo shop (`LIMITS.textsPerDay`).
4. Inbound route `/api/sms/voipms`: verifies a shared secret in the callback URL, records STOP and
   START in `sms_log`, and never texts anyone who sent STOP.
5. Reminder: the existing server crontab job (`/root/bookfront_reminders.sh`) sends the day-before
   text through the same sender.
6. Test on bookfront-test, then the owner says "go live".

## Costs

A Canadian DID is a few dollars a month plus well under a cent per text. The exact figure is on
the VoIP.ms pricing page when ordering.

## Open questions

- Whether the same number should also be the caller ID for the call list (softphone on the laptop).
- French and Spanish wording for the demo texts.
