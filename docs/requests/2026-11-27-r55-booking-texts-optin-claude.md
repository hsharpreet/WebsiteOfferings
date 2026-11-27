# Run 55 (Claude): booking-texts opt-in on the site (needed before Twilio will verify the second toll-free number) + WEB-089 step 2 + the TFV form text

- From: owner, 2026-11-27 ~18:45 UTC: "tfn yes. Please share the instructions on how to submit the use case on Twilio, because they are notorious for refusing it multiple times." HQ's 2-hour pick (Telegram 373, no reply) = option 1.
- Agent: Phones & AI dev + Site & pricing dev
- Read first: `docs/19-twilio-toll-free-resubmission.md` (what got the 855 approved after 5 rejections), `docs/research/2026-11-27-sms-senders.md`, `docs/specs/WEB-089-inhouse-booking.md` (step 2 + the HQ review note), `_HQ/OWNER-GUIDES.md` section "Twilio: second toll-free number" (in `C:\Users\Harpreet\Coding\_HQ`).

## Why
Twilio reviewers compare the verification form with the live site. Today the site says "Bookfront never texts on behalf of other businesses" (true for the 855). The new number will text **customers of shops that book through Bookfront**, and every text starts "Bookfront for <Shop>:". The site has to show that opt-in and must not contradict it, **before** the owner submits.

## Do
1. **Opt-in box on `/book/<slug>`** (`components/booking/EmbedBooking.tsx`, `lib/i18n/book.ts`): an optional checkbox, unticked by default, next to the phone field. Exact EN wording (FR/ES translated):
   > Text me booking confirmations and reminders for <Shop> from Bookfront at <BOOKING_SMS_NUMBER>. Msg frequency varies (usually 1–4 per booking). Msg & data rates may apply. Reply STOP to opt out, HELP for help. Optional, not needed to book.
   - `BOOKING_SMS_NUMBER` is a constant (empty for now). While it's empty, show "from Bookfront" without a number.
   - Booking works without the box. Record the consent (wording version, time) in the booking payload, so step 4 can store it.
2. **`/messaging` page:** a new "Booking texts" section for the second number: who sends (Bookfront, Tru Agentic AI Inc., registered address), for whom (customers who tick the box on a shop's Bookfront booking page), what (confirmation, change, cancel, reminders, a manage link), samples starting `Bookfront for <Shop>:`, STOP/HELP/START, frequency, rates, no sharing of opt-in data. Keep the 855 section as it is, but make clear that it covers **only** Bookfront's own account texts.
3. **Privacy + Terms (`lib/i18n/legal.ts`):** replace any absolute "Bookfront never texts on behalf of other businesses" with wording that's true for both numbers: the 855 = Bookfront's own account texts only; the booking number = booking texts for shops' customers who opted in on the booking page. Same in EN/FR/ES. Bump the dates.
4. **WEB-089 step 2:** no cookie/consent banner and no GA/Meta Pixel on `/book/*` (the HQ review note in the spec). Test it.
5. **`docs/19b-twilio-booking-number.md`:** the exact text for every toll-free verification box, in the same table style as docs/19:
   - business fields (same as the 855; the address is `10 Rue D'Edimbourg, Laval, QC H7M 1M9`, the same everywhere);
   - use case category (appointment reminders / account notifications: say which, and why);
   - use case description ≤500 chars;
   - opt-in type + description ≤500 chars quoting the exact box wording;
   - proof URL (bookfront.ca/messaging + which screenshot to attach: `/book/<demo slug>` with the box visible);
   - 3 sample messages starting `Bookfront for Northline Barbers:`;
   - HELP/STOP replies;
   - additional info explaining the relation to the already-approved 855;
   - estimated volume.
   Add a "Common rejection reasons and how we pre-empt them" list from docs/19's history (git log of that file).
6. Tests for 1, 3, 4. Lint, `tsc`, tests, build. Board: WEB-089 step 2 ticked; STATUS Next step = step 3.

## Hard rules
- No deploy (HQ deploys to TEST; live needs the owner's yes). Don't touch the 855's Twilio settings or anything in Twilio. EN/FR/ES together. Never print secrets.

## Done means
- [x] All the above, checks green. Fill in `## Result`.

## Result
Done in the main session (no subagents: small, tightly coupled copy and one component). Not deployed.

**Changed**
- `components/booking/EmbedBooking.tsx`: optional checkbox under the mobile field, unticked, EN/FR/ES; `onSubmit` payload carries `smsConsent` (version + UTC time + language); booking works without it.
- `lib/booking/sms-consent.ts` (new): `BOOKING_SMS_NUMBER` (empty), consent wording (number omitted while empty), version, samples, STOP/HELP/START replies.
- `app/messaging/page.tsx`: new "Booking texts" section; the 855 intro now says it covers only Bookfront's own account texts.
- `lib/i18n/legal.ts` (Privacy + Terms, EN/FR/ES): absolute "never texts on behalf of other businesses" replaced; the "Booking texts from your business" section rewritten for the opt-in box. Dates are already 27 Nov 2026 (today), so unchanged.
- WEB-089 step 2 (HQ note): `lib/embed-path.ts`; `ConsentBanner`, `Analytics`, `MetaPixel` skip `/book/*`; `app/layout.tsx` wraps the banner in `Suspense` (needed for `usePathname`).
- `docs/19b-twilio-booking-number.md` (new): every form box, character counts, proof screenshot instructions, rejection-reasons table. Board, STATUS, spec updated.
- Tests: `lib/booking/sms-consent.test.ts` (+19 incl. wording, consent record, legal copy, banner/GA/pixel exclusion); one assertion in `lib/i18n/prices-copy.test.ts` updated for the new wording.

**Checked:** lint 0, `tsc` clean, 509 tests pass, `next build` green. Not looked at in a browser (no server start in this run), so the box layout at 380 px is unverified.

**Choices / notes**
- The request's "WEB-089 step 2" is the HQ review note; the spec's step 2 (save route) is not built. I split the spec into 2a (done) and 2b (save route, next). STATUS Next step = 2b, not 3.
- Use case category: I could not open Twilio's dropdown; doc says "Appointment reminders" if offered, else "Account Notifications".
- Estimated volume in the doc: 1,000.
- Biggest risk: this is the same shape as the filing the 855 was first rejected for (platform for shops). Fallback is a number per shop.

**Left for the owner/HQ:** deploy (test, then live), buy the number, set `BOOKING_SMS_NUMBER`, redeploy, screenshot `/book/<shop>` with the box visible, then submit using `docs/19b`.
