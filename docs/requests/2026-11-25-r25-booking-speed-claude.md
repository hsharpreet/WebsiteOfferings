# Run 25 (Claude): the demo-shop booking takes 30+ seconds to confirm. Find why and make it fast

- From: owner, 2026-11-25. Priority 1.

## Owner's words (for the record)
> I tried 30-min booking and For some reason, it took a while to confirm the appointment. I selected the time, added the details, clicked on Confirm, and it said "booking" ... It literally took a good 30 seconds or a little more to confirm the appointment. Maybe it was trying to generate the link or URL and save it in the database, but I wouldn't say that was normal. Could you please have one of your AI look into it, and then we can make changes accordingly to improve the speed?

## What HQ understood
On bookfront.ca/demo-shop, the 30-minute appointment (`appt_30`) took about 30 s between pressing Confirm and seeing the confirmation. Find the cause and fix it so booking confirms in about 2 s or less.

HQ's lead (not verified): `createBooking` in `lib/demo-shop/service.ts` waits for everything in order before answering: 2 counts, then `openSlots` (may call Cal.com), `calBook`, the insert, then `text()` (opt-out count, sms_log count, short link, **VoIP.ms sendSMS**, sms_log insert), then **`sendEmail`**. VoIP.ms and email are slow outside calls the visitor does not need to wait for.

## Do
1. Measure first: time each step (read the live server logs per the deploy docs if useful, or time locally plus a real VoIP.ms `getBalance`). Put the numbers in the Result.
2. Fix: answer the visitor as soon as the booking row is saved. Run the text and the owner email after the response (Next.js `after()` from `next/server`, or an equivalent that works on our self-hosted Node server). Keep every guard (consent, STOP list, daily cap, 21610). The `texted` flag can become "text on its way".
3. Run independent queries in parallel where safe. Add a timeout (about 8 s) to VoIP.ms and Cal.com fetches so nothing hangs.
4. Same treatment for reschedule and cancel if they wait on texts or emails.
5. Front end: button shows "Booking…" and blocks a double submit (check).
6. Tests: booking returns before text/email finish; a text/email error never undoes the booking.

## Hard rules
- Don't change opt-in wording or text bodies. Twilio (15-min) and VoIP.ms (30-min) routing stays. Don't deploy. Never print secrets.
- Any customer-facing wording change in EN, FR and ES.
- Card: add `WEB-072 Demo-shop booking confirms in ~2 s (text + email after response)` to Review in `docs/BOARD.md`.

## Done means
- [ ] Timing per step in the Result, slow step named.
- [ ] Booking returns without waiting on SMS/email; texts and email still go out (tests prove it).
- [ ] Timeouts on VoIP.ms and Cal.com fetches.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Append `## Result` with files changed and how it was checked.
