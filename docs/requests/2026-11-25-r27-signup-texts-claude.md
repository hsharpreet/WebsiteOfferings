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
