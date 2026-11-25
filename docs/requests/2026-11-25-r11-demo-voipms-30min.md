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

## Result

Built WEB-061 (Review). Not deployed.

What changed: a 30-minute sample booking on `/demo-shop`, separate from the 15-minute call. `call_15` always texts through Twilio. `appt_30` always texts through VoIP.ms, including when the VoIP.ms keys are empty (the booking is kept and the text is logged as not sent). English confirmation is `Bookfront: Bookfront Demo Shop. Hi <name>, your 30-min appointment is confirmed for <date, time>. Confirm or change: bookfront.ca/b/<code> Reply STOP to opt out.` French and Spanish use the same shape and still end with the English STOP line. The link page for a 30-minute booking shows Bookfront Demo Shop, the time, Confirm / Change / Cancel, and hello@bookfront.ca. The 15-minute page and its texts stay as they were.

Files: `supabase/migrations/0007_demo_appointment_type.sql`, `docs/decisions/0024-demo-sms-by-appointment-type.md`, `docs/specs/WEB-061-demo-appt-30.md`, `lib/sms.ts`, `lib/sms-voipms.test.ts`, `lib/demo-shop/reminders.ts`, `lib/demo-shop/reminders.test.ts`, `lib/demo-shop/service.ts`, `lib/demo-shop/slots.ts`, `lib/demo-shop/slots.test.ts`, `lib/demo-shop/calcom.ts`, `lib/i18n/demo-shop.ts`, `components/demo-shop/Appt30Form.tsx`, `components/demo-shop/DemoShopView.tsx`, `components/demo-shop/SlotPicker.tsx`, `components/demo-shop/ManageView.tsx`, `app/api/demo-shop/{book,slots,manage}/route.ts`, `app/d/[token]/page.tsx`, `app/globals.css`, `.env.example`, `docs/04-data-model.md`, `docs/specs/voipms-texts-links-calls.md`.

How it was checked: `npm run lint` (0 errors; existing `CarScrollScene.tsx` img warning), `npm run typecheck` (clean), `npm test` (289/289, including Twilio for `call_15` while every VoIP.ms key is set), `npm run build` (green, 45 pages). Desktop `/demo-shop` showed Demo 1 (15-minute call), the AI phone card, and Demo 3 with the exact heading, the 403 note, and an unticked opt-in (overflow 0 at 1600 px). Time chips stayed on “Loading open times…” because the browser checker kept waking the dev server. Slot APIs returned 200: 15-minute source `calendar`; 30-minute source `fixed-hours` (no `CAL_APPT_30_SLUG` here) with English times and French “17 h” / “17 h 30”. 380 px, the language switch, and clicking a time were not completed. No booking was submitted.

HQ still has to:

1. Run migration `0007` on the database before deploying this code if the 30-minute insert should succeed. The 15-minute insert omits the new columns, so it still books if 0007 is not applied yet.
2. On the live server, uncomment `VOIPMS_DID` in `/opt/bookfront/.env`. The 15-minute call stays on Twilio. The test site already has the keys.
3. Confirm the VoIP.ms SMS callback (docs/23): `https://bookfront.ca/api/sms/voipms?secret=YOUR_SECRET&from={FROM}&to={TO}&message={MESSAGE}&id={ID}` and `VOIPMS_CALLBACK_SECRET`.
4. Optional: create a Cal.com 30-minute event on the same hours as the 15-minute event and set `CAL_APPT_30_SLUG`. Until then, 30-minute times are our own Alberta grid and will not see bookings that exist only on the Cal.com 15-minute event.
