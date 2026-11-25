# 0024 Demo texts follow the appointment type

Date: 2026-11-25 · Decided by: Harry (D-007, run 11)

- The 15-minute call (`call_15`) always texts through Twilio. The 30-minute sample (`appt_30`) always texts through VoIP.ms.
- Why: keys-present switching moved the working 15-minute call onto VoIP.ms whenever the 403 number was turned on.
- Code: `providerForType` in `lib/sms.ts`. Column `demo_bookings.appointment_type` (migration 0007).
- Empty VoIP.ms keys do not fall back to Twilio for `appt_30`. The booking is kept; the text is logged as not sent.
