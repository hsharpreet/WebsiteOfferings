# E2 · Lead email: true AI claim (small fix)
- From: HQ review of E1 (2026-12-11). `lib/leads/info-email.ts` says the AI receptionist books appointments "day or night". Site and ads only claim what is true (WEB-125, D-025): it answers in the hours the shop chooses, 2 calls at once. The owner was shown this line: "It answers your phone in the hours you choose, handles common questions and books appointments, 2 calls at once."

## Steps
- [x] 1. Use exactly that sentence in the template; update the test to assert it and assert the words "day or night", "24/7", "always on", "every call" never appear in the email. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result` with the new preview.

## Rules
- Only this template and its test. No deploy.

## Result (2026-12-11, Claude, unattended)
**Changed**
- `lib/leads/info-email.ts`: the AI sentence is now the owner's line, word for word. The "2" comes from `lib/pricing.ts`.
- `tests/unit/lead-email.test.ts`: asserts the sentence, and that "day or night", "24/7", "always on", "every call" are in no version of the email.
- `lib/i18n/pricing-table.test.ts`: one line outside the two named files. A repo test requires the "calls at once" number to come from `lib/pricing` and lists the files that use it.

**Checked**
- `npx tsc --noEmit`, `npm run lint`, `npm run build`: pass.
- `npx vitest run`: 1204 pass, 1 fails: `tests/unit/booking-wiring.test.ts` ("flag on: saves, texts the confirmation once...", `duplicate` is undefined on the second tap). That test does not use the email template. Cause not checked; not fixed (out of scope).
- No separate qa-tester pass (small copy change). No email sent, no deploy.

**New preview** (both interests ticked; the name and mailing address footer is added underneath)

> Subject: A website and AI receptionist for Joe's Barbers
>
> Hi,
>
> We called Joe's Barbers and were given this email address, so here is the information. Could you pass it on to the owner?
>
> Bookfront helps small businesses in Alberta get found and booked.
>
> Website or booking system
> We build your website for you, with online booking if you take appointments. You fill in one short form and we do the rest.
> See examples: https://bookfront.ca/demos
>
> Custom AI receptionist
> It answers your phone in the hours you choose, handles common questions and books appointments, 2 calls at once.
>
> Prices: https://bookfront.ca/pricing
> Full refund within 7 days (conditions on that page).
>
> Questions? Reply to this email or call 403-713-1007.
>
> Thank you,
> The Bookfront team
>
> Not interested? Reply STOP or unsubscribe and we won't email again.

**Left:** check the failing booking test before WEB-089 step 4d.
