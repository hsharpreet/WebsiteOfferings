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

## Result
**Changed:** `lib/booking/sms-consent.ts` (`BOOKING_SMS_NUMBER = "(888) 998-8266"`); tests `sms-consent.test.ts`, `texts.test.ts`, `inbound.test.ts`; `docs/19b-twilio-booking-number.md` (steps 2–3 marked done, `<NUMBER>` filled, opt-in description now reads "…from Bookfront at (888) 998-8266…").
**Shows the number automatically:** `/book/<shop>` box (EN/FR/ES, built by `bookingSmsConsentText`) and the `/messaging` "Booking texts" section. Sample texts don't include the number.
**Checked:** lint clean, typecheck clean, 729/729 tests, `npm run build` OK.
**Choices:** `BOOKING_TEXTS_ENABLED` NOT set, sender still off. 855 / `TWILIO_FROM_NUMBER` untouched. Two tests had assumed the empty number: the sender test now passes an empty number explicitly, and the inbound-route test now checks the flag only (flag "" or "0" → 503).
**Left:** HQ deploys test then live, screenshot `/book/<shop>` at 380 px, then submit verification. Note: when turning texts on, the sender normalises the display string "(888) 998-8266" to +1888… (via `normalisePhone`); worth one test send check first.

**HQ review (2026-11-29): PASS.** HQ re-ran: 729/729 tests, lint ok, typecheck ok. Number on box + /messaging; sender still off; 855 untouched. Next: deploy test → live (owner approval), screenshot, submit.
