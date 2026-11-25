# 23. VoIP.ms setup for the owner (free options only)

Plain steps in the VoIP.ms portal (voip.ms). Do them once. Menu names can shift a little; the
words in quotes are what to look for. Never paste passwords into chat or Git.

Your three values already live in `/opt/bookfront/.env`: `VOIPMS_API_USER`, `VOIPMS_API_PASSWORD`,
`VOIPMS_DID`. `VOIPMS_DID` was commented out earlier on 2026-11-25 and has been on again since that day's deploy. The 15-minute demo texts stay on Twilio. The 30-minute demo texts use VoIP.ms. One new value is needed, see step d: `VOIPMS_CALLBACK_SECRET`.

## a) Calls to your number: softphone first, voicemail if you don't pick up

1. Main Menu → "Sub Accounts" → "Create Sub Account". Pick a username and password; this is what the softphone signs in with (the softphone is the Mac app "Telephone"). Choose the server closest to Calgary.
2. Main Menu → "Voicemail" → "Create Voicemail". Set a PIN, a greeting, and your email. Turn on "Send Voicemail Message Attachment" so the recording arrives by email, then choose whether to keep a copy on the server.
3. Main Menu → "DID Numbers" → "Manage DID(s)" → edit your 403 number. Set:
   - **Routing**: the sub account from step 1.
   - **Failover Busy / Unreachable / No Answer**: the voicemail from step 2.
   - "No Answer" timer: about 20 seconds.
4. In Telephone (Mac): add an account with the sub account's username, password and the VoIP.ms server name. Check that "Registered" shows.

## b) Texts that come to you: email forward and the SMS message centre

1. "DID Numbers" → "Manage DID(s)" → edit the number → "Message Service (SMS/MMS)". Tick "Enable SMS/MMS".
2. Tick "Send SMS/MMS message to email" and enter your email. Every text sent to the number now arrives in your inbox.
3. Read and reply in the portal: Main Menu → "SMS" (the message centre). Replies there come from the same number.

## c) Your number as the caller ID on outgoing calls

1. "Sub Accounts" → "Manage Sub Accounts" → edit the sub account from (a).
2. "CallerID Number": pick your 403 number (or type its 10 digits).
3. Save. Make one test call to your own cell; it should show the 403 number.

## d) The text callback (so STOP and START work)

1. Make a long random secret (30+ letters and numbers). Put it in `/opt/bookfront/.env` as `VOIPMS_CALLBACK_SECRET=<secret>`. Restart is needed: `docker compose up -d` in `/opt/bookfront` (HQ can do this).
2. "DID Numbers" → edit the number → "Message Service (SMS/MMS)" → "URL Callback". Paste, with your real secret in place:

   `https://bookfront.ca/api/sms/voipms?secret=YOUR_SECRET&from={FROM}&to={TO}&message={MESSAGE}&id={ID}`

3. Tick "Enable URL callback" (a GET request). Save.
4. Test: text STOP from your cell to the number. You should get "You're unsubscribed…" back. Then text START.
   (Check the placeholder names `{FROM}`, `{TO}`, `{MESSAGE}`, `{ID}` match the list shown next to the box. If VoIP.ms shows different names, use those.)

## e) Allow the server to use the API

1. Main Menu → "SOAP and REST/JSON API". Tick "Enable API". Set the API password (this is `VOIPMS_API_PASSWORD`, not your login).
2. "Enable IP Address": add **72.61.11.37** (the VPS) and click "Save IP Addresses". Optionally add your home IP for tests.
3. Under "Account Settings" → "Low Balance" turn on the email alert, and put a few dollars on the account; texts and calls are pre-paid.

## Check list when finished

- [ ] Calling your 403 number rings the Mac softphone; no answer goes to voicemail and an email arrives.
- [ ] A text to the number arrives by email.
- [ ] An outgoing call shows the 403 number.
- [ ] STOP test worked.
- [ ] Tell HQ, and they run the live test (see the Result in `docs/requests/2026-11-24-0031-voipms-texts-calls.md`).
