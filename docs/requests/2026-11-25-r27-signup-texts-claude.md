# Run 27 (Claude): thank-you text to new sign-ups, replies forwarded to the owner (WEB-012)

- From: owner, 2026-11-25. Priority 3.

## Owner's words (for the record)
> Let's have customers get the sign-up texts saying thank you for signing up on the website. We have received your request. Your request number is this. Someone will be in touch with you pretty soon. Let us know if you have any special instructions for us. Let them respond back to the text. We are getting emails anyways because I have tested that: I have received email for that text message.

## What HQ understood
When someone completes sign-up/checkout on bookfront.ca and agreed to texts, send one text right away, roughly:
"Bookfront: Thanks for signing up! We got your request (#<number>). Someone will be in touch soon. Reply here with any special instructions. Reply STOP to opt out."
They can reply by text; every reply must reach the owner by email. STOP/HELP/START handled properly.

## Facts
- Send from the **Twilio toll-free (855) 772-2650**. Its verification (doc 19) is approved for exactly this: Bookfront's own texts to people who sign up. Do **not** use VoIP.ms (D-008).
- Sending is built (`lib/sms.ts` `sendSms`, ADR 0017). Templates: `lib/sms-templates.ts`. Sign-up record and email: `lib/signup-notify.ts`, opt-in field `sms_opt_in`. The Stripe webhook saves the sign-up (`signups` table).
- Request number: use an existing short id on the sign-up row if there is one, otherwise a short human number (e.g. BF-1042). Show the same number in the owner email and the customer welcome email.

## Do
1. Send the text from the webhook after the sign-up is saved: only if `sms_opt_in` is yes, never twice for one sign-up, and never slowing or failing the webhook.
2. Inbound Twilio webhook (signature-checked): STOP/START/HELP get the standard replies (check whether Twilio Advanced Opt-Out already answers; don't double-reply). Any other reply is emailed to the owner ("Text reply from <name> (#number): <message>"), reply-to the customer's email when known.
3. In the Result, write exactly what the owner sets in the Twilio console (incoming-message webhook URL on the 855 number).
4. Text in the customer's language (EN/FR/ES) when known.
5. Tests: opt-in yes/no, duplicate webhook, Twilio failure doesn't break sign-up, inbound STOP/HELP/other, bad signature rejected.

## Hard rules
- Don't touch demo-shop texting or VoIP.ms code. Don't change checkout opt-in wording. Don't deploy. Never print secrets.
- EN/FR/ES for all customer text.
- Card WEB-012 to Review in `docs/BOARD.md`, noting what is left (the other 3 sign-up texts stay for later).

## Done means
- [ ] Thank-you text with request number, sent once, opt-in only.
- [ ] Replies reach the owner's email; STOP/HELP handled.
- [ ] Twilio console step written for the owner.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Append `## Result`.

## Result

**Built (WEB-012, in Review, not deployed).**
- `lib/signup-sms.ts`: request number `BF-` + last 6 characters of the Stripe session id (no new column, same every time), EN/FR/ES thank-you text, `sendSignupThankYou` (opt-in `yes` only, never throws), run after the webhook answers via Next `after()`.
- `app/api/stripe/webhook/route.ts`: texts only when this delivery created the `signups` row (`saved === "new"`), so a redelivery never texts twice. If the database is down (`unsaved`) no text is sent, to avoid a second text.
- `lib/twilio-inbound.ts` + `app/api/sms/twilio/route.ts`: checks `X-Twilio-Signature` (403 on a bad one). Any reply is emailed to the owner: "Text reply from <name> (#number): <message>", reply-to the customer's email, matched by phone against recent sign-ups (unknown numbers still emailed). HELP is also emailed. STOP/START: no email.
- Request number now also in the owner email (`Request number: ...`) and the customer welcome email.
- `.env.example`: `TWILIO_INBOUND_URL`, `TWILIO_REPLY_KEYWORDS` (both optional).
- Tests: `tests/unit/signup-sms.test.ts` (new) and additions in `tests/unit/stripe-webhook.test.ts`: opt-in yes/no, duplicate webhook, Twilio failure, STOP/START/HELP/other, bad signature, EN/FR/ES.

**Choices made (nobody to ask).**
- STOP/START/HELP: Twilio's built-in opt-out handling already answers these on a toll-free number, so our webhook sends an empty reply (no double reply). If you ever turn Twilio's handling off, set `TWILIO_REPLY_KEYWORDS=1` and we answer instead. I could not check the console from here.
- Language: the customer's UI language is not saved at checkout, so the text uses the first of English/French/Spanish among the website languages they picked, else English. Checkout was not changed.
- Text wording follows the owner's, plus "Msg & data rates may apply".

**What you set in the Twilio console.**
1. Phone Numbers, Active numbers, (855) 772-2650, Messaging configuration.
2. "A message comes in": Webhook, `https://bookfront.ca/api/sms/twilio`, HTTP POST. Save.
3. Make sure the live server has `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER=+18557722650` (already used by the demo shop) and `RESEND_API_KEY`. The signature check uses the auth token. If Twilio's webhook ever shows 403, set `TWILIO_INBOUND_URL` to the exact URL you typed.
4. Test after deploy: text anything to the 855 number and check the email.

**Checks.** `npm run lint` clean, `npm run typecheck` clean, `npm test` 371/371, `npm run build` green. Not deployed. Demo-shop texting, VoIP.ms code and checkout wording untouched.

**Left.** The other 3 sign-up texts (details needed, go-live, change done) stay in WEB-012's note for later. Notion synced (Live Status and Build Updates Log).
