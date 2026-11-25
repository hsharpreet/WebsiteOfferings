# WEB-061 Demo shop: 30-minute appointment on VoIP.ms

Request: docs/requests/2026-11-25-r11-demo-voipms-30min.md · Owner: D-007 (2026-11-24)

The 15-minute call on `/demo-shop` stays on Twilio. A second section books a 30-minute sample appointment whose texts go through VoIP.ms. The sender is the appointment type, not “VoIP.ms keys are set”.

## Steps

- [x] 1. Migration `0007`: `demo_bookings.appointment_type` (`call_15` | `appt_30`, default `call_15`) and `locale` (`en` | `fr` | `es`, default `en`). Additive. No new table.
- [x] 2. `providerForType`: `call_15` → Twilio always, `appt_30` → VoIP.ms. Test proves `call_15` still calls Twilio when the VoIP.ms keys are set.
- [x] 3. Texts: English 30-minute confirmation matches the owner’s sentence. French and Spanish use the same shape. `call_15` wording stays as it is.
- [x] 4. Slots: Cal.com when `CAL_APPT_30_SLUG` is set, otherwise our own 30-minute Alberta hours. The 15-minute picker still uses the `15min` event.
- [x] 5. Book, change, cancel and reminders pass the type through. Same daily cap and STOP list.
- [x] 6. `/demo-shop` section “Try a real booking: 30-minute appointment”, own picker, unticked opt-in, note that texts come from our 403 number. EN, FR, ES.
- [x] 7. Link page for a 30-minute booking shows the business, the details, Confirm / Change / Cancel, and hello@bookfront.ca.
- [x] 8. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Not deployed.

Browser (2026-11-25): the 30-minute section, unticked opt-in and 403 note were on `/demo-shop` at desktop width (overflow 0 at 1600 px). Time chips stayed on “Loading open times…” because the checker retriggered the dev server. Slot APIs returned 200 (15-minute from Cal.com, 30-minute from our own hours, French clock “17 h”). 380 px and a time click were not completed. No booking was submitted.

## Acceptance

- A `call_15` text is sent with Twilio even when `VOIPMS_API_USER`, `VOIPMS_API_PASSWORD` and `VOIPMS_DID` are all set.
- An `appt_30` text is sent with VoIP.ms. No VoIP.ms keys: the booking is kept and the text is logged as not sent.
- The 30-minute opt-in box is empty until the visitor ticks it.
- Confirmation text (English): `Bookfront: Bookfront Demo Shop. Hi <name>, your 30-min appointment is confirmed for <date, time>. Confirm or change: bookfront.ca/b/<code> Reply STOP to opt out.`
