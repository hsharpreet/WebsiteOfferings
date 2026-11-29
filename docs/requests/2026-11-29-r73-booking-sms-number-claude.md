# Run 73 (Claude): set the booking-texts number (+1 888-998-8266) on the site
- From: owner on Telegram 2026-11-29 (msgs 666–668): bought the toll-free **+1 888-998-8266** for booking texts (HQ's pick). `docs/19b-twilio-booking-number.md` checklist step 3: the number must be on the live site before the toll-free verification is submitted.
- Agent: lead

## Do
1. `lib/booking/sms-consent.ts`: `BOOKING_SMS_NUMBER = "(888) 998-8266"` (display form as the guide says). Everything that shows it (booking-page box EN/FR/ES, `/messaging` "Booking texts" section, sample texts if they include it) must show the same string.
2. Check the opt-in box wording on `/book/<shop>` now reads "…from Bookfront at (888) 998-8266…" in EN/FR/ES, and the 19b opt-in description matches it.
3. **Do not** set `BOOKING_TEXTS_ENABLED`; sending stays off until Twilio approves (the Twilio sender stays disabled). Don't touch the 855 or `TWILIO_FROM_NUMBER`.
4. Update tests that pinned the empty number. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.
5. In `docs/19b-twilio-booking-number.md`, fill the number where the guide says `<NUMBER>` / step 2–3 (keep the rest).

## Hard rules
- No deploy (HQ deploys test, then live with the owner's OK). No Twilio console/API calls. EN/FR/ES together.
- Update `docs/STATUS.md` and the Result below.

## Result
