# Run 11: demo shop gets a second appointment type whose texts go through VoIP.ms

## Context (HQ's clean brief; owner decision D-007, 2026-11-24)
`/demo-shop` books a free 15-minute call with Bookfront and texts through **Twilio**. That works and **must not change**.
The owner wants a **second section on the same page**: book a **30-minute appointment** (a sample service), whose confirmation, reminder, change and cancel texts go through **VoIP.ms** from our 403 number. This shows prospects the "Bookfront: <shop>." texts, with the short link page to confirm or change.
The VoIP.ms code (sender, short links, STOP/START callback) already exists from WEB-042/043/044 (`lib/sms.ts`, `lib/short-links.ts`, `app/api/sms/voipms`, `app/b/[code]`, `app/d/[token]`). VoIP.ms login works (tested 2026-11-24). Keys: `VOIPMS_API_USER`, `VOIPMS_API_PASSWORD`, `VOIPMS_DID`, `VOIPMS_CALLBACK_SECRET`.

## Do
1. Add an appointment type field (e.g. `call_15` vs `appt_30`) to demo bookings (new migration; additive only). The provider is chosen by type: `call_15` → Twilio (unchanged), `appt_30` → VoIP.ms.
2. On /demo-shop, add a clearly separate section: "Try a real booking: 30-minute appointment", with its own time picker (Cal.com event type if needed; otherwise our own slots), the unticked text opt-in box, and a note that texts come from our 403 number.
3. Texts use the format: `Bookfront: Bookfront Demo Shop. Hi <name>, your 30-min appointment is confirmed for <date, time>. Confirm or change: bookfront.ca/b/<code> Reply STOP to opt out.` The link page shows the business, the details, Confirm / Change / Cancel and hello@bookfront.ca.
4. Same daily cap and STOP handling as today. EN, FR and ES.
5. List in the Result anything HQ must set up (Cal.com event type, VoIP.ms callback URL, migration).

## Checks
`npm run lint`, `npm run typecheck`, `npm test` (mock VoIP.ms and Twilio; add a test proving `call_15` still uses Twilio), **`npm run build`**. Don't deploy. Append a `## Result`.

## Note from HQ (go-live 2026-11-25)
On the **live** server, `VOIPMS_DID` is commented out in `/opt/bookfront/.env`. Today's code switches the whole demo shop to VoIP.ms whenever all three VoIP.ms keys exist, and the owner wants the 15-min call to stay on Twilio. **Make the provider an explicit choice per appointment type** (`call_15` → Twilio always, `appt_30` → VoIP.ms), not "keys present". Then HQ can switch the DID back on. The test site has all keys.
