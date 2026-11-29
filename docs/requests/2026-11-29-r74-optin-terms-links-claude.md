# Run 74 (Claude): booking opt-in box — add Terms + Privacy links and "consent not required" (Twilio checklist)
- From: owner on Telegram 2026-11-29 (msgs 679, 682), mid-way through the Twilio toll-free verification for (888) 998-8266. Twilio's web-form checklist (owner read it out): phone field; unticked checkbox; what messages; frequency; msg & data rates; HELP and STOP; **links to Terms of Service and Privacy Policy**; a submit button with clear language. Our box has everything except the **Terms / Privacy links**. The owner is waiting to submit, so keep this small and fast.
- Agent: lead

## Do
1. On the shop booking page opt-in (`/book/<shop>`, the component that renders `bookingSmsConsentText`), directly under the checkbox text add one short line, EN/FR/ES:
   - EN: "Consent is not required to book. See our [Terms](https://bookfront.ca/terms) and [Privacy Policy](https://bookfront.ca/privacy)."
   - FR / ES: the same meaning, natural wording (the site's existing FR/ES legal link labels if they exist).
   Links open in a new tab, are real `<a>` links (not buttons), ≥ 44 px tap height or inline text links readable at 380 px. Do not change the checkbox sentence itself (it must match `/messaging` and `docs/19b`).
2. Mirror the same line in the `/messaging` "Booking texts" section where the box wording is shown, so the proof page matches the form.
3. Tests for the new strings (EN/FR/ES) and that the links point to /terms and /privacy. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Hard rules
- No deploy (HQ deploys test then live with the owner's OK). Don't touch sending, the 855, or the checkbox default (stays unticked). EN/FR/ES together.
- Update `docs/STATUS.md` and the Result below. Be quick: owner is waiting.

## Result

Done 2026-11-29 (lead, solo; small change).
- New `bookingSmsLegalLine` + Terms/Privacy URLs in `lib/booking/sms-consent.ts`; new `components/booking/SmsLegalLine.tsx` (real `<a>` links, new tab, `rel=noopener`, small inline text).
- Shown directly under the checkbox in `components/booking/EmbedBooking.tsx` (outside the label, so the checkbox sentence and consent version are unchanged) and in the `/messaging` Booking texts section (`app/messaging/page.tsx`).
- FR/ES: Conditions / Politique de confidentialité; Términos / Política de privacidad.
- Tests added in `lib/booking/sms-consent.test.ts`. lint, typecheck, test (731), build all green.
- Not done: no deploy; not checked by eye at 380 px (inline links wrap). HQ deploys.

**HQ review (2026-11-29): PASS.** HQ re-ran: 731/731 tests, lint, typecheck, build OK. Deploy together with r75 (checkbox look).
