# Run 52 (Grok, research only): how should Bookfront send booking texts for many shops? Number per shop vs one number vs number pools vs short codes, and which vendors (Canada)

- From: owner on Telegram, 2026-11-27 03:42 UTC (dictated). HQ wrote this request.
- Agent: Phones & AI dev (research)

## Owner's words (lightly cleaned)
> If Twilio wants separate numbers, then we can fall back on different vendors like VoIP.ms, because the pricing is almost the same or maybe even cheaper. And research more tools or vendors that will work for our use case.
> Another question: messages sometimes come from random numbers, sometimes from a number that's six digits, not a 10-digit number, like OTPs. How does that work? If we can have separate numbers automatically at random, maybe that's the approach we need to take. At the end of the research, give me your recommendation.

## Our use case
- Bookfront builds sites + booking for many small Canadian shops (Alberta first). Each shop's customers get texts: booking confirmed / changed / cancelled, reminders (7/3/1 day), and a manage link. Replies matter: STOP, and maybe "C" to confirm.
- Volume: a shop sends ~100–500 texts/month. Year 1: 5–50 shops.
- **Today:** Twilio toll-free (Bookfront's 855 number) for our own texts; VoIP.ms DID for the demo; D-008 is open because VoIP.ms hasn't answered in writing whether automated texts are allowed. See `docs/research/2026-11-24-voipms-sms-rules.md`, `docs/13-tools-and-recommendations.md`, `lib/pricing.ts` (texts priced at C$0.017 a segment).

## Questions (official vendor/regulator pages first, quoted with links and today's date)
1. **Explain the sender types** in plain words, for Canada (and the US, since some of our customers may text from US phones):
   - 10-digit local long code;
   - toll-free (8XX) and toll-free verification;
   - **short codes (5–6 digits)**: how OTP senders get them, the Canadian Short Code registry (CWTA / txt.ca), cost, approval time;
   - **number pools / "random numbers"**: Twilio Messaging Service sender pools, sticky sender, why OTP texts come from different numbers;
   - alphanumeric sender IDs (not supported in CA/US?);
   - 10DLC (a US registration; does it apply to Canadian long codes?).
2. **One number for all shops vs one per shop:**
   - is it allowed to send texts for many businesses from one number if each text names the shop? Cover Twilio's ISV / multi-tenant rules, toll-free verification "one business per number?", and CTIA / Canadian carrier guidance;
   - what happens to STOP (an opt-out on a shared number blocks the customer for every shop);
   - deliverability.
3. **Vendors**, compared for our use case in CAD:
   - Twilio, VoIP.ms, Telnyx, Plivo, Bandwidth, Vonage, Sinch, Amazon (End User Messaging / SNS), plus any Canadian-specific one you find (e.g. Swift SMS Gateway, Voxtelesys);
   - per text, per number per month, verification fees, setup time, API quality, two-way support, Canada coverage, any automated-texting rules.
   Mark anything unverified.
4. **Recommendation** (top of the file, ≤8 lines): what Bookfront should use for (a) the first 3 shops, (b) 10–50 shops. Number type, vendor, cost per shop per month, and what the owner must do (verification forms, etc.). Then what changes in our pricing (500 texts included) if anything.

## Output
`docs/research/2026-11-27-sms-senders.md`:
- the recommendation box;
- a "sender types explained" section;
- a vendor table;
- sources with dates.
If this changes D-008, add a note under D-008 in `docs/DECISIONS.md` (don't answer it). Update `docs/STATUS.md`.

## Speed rule (owner, 2026-11-27 03:43 UTC)
> As soon as we hear about huge cost, or headache, or approval delays, we're going to walk away right there, because we want to go to market as quickly as possible.

So: drop any option with a big cost, a heavy approval or a wait of weeks. Recommend the fastest path that works now and is allowed, and only mention the rest in one line.

## Hard rules
- Research only. No sign-ups, no buying numbers, no contacting vendors. Never print secrets.

## Done means
- [x] Every rule/price claim has a source + date; the recommendation is clear. Fill in `## Result` below.

## Result

- **Files:** `docs/research/2026-11-27-sms-senders.md` (new). Notes added in `docs/DECISIONS.md` (D-008, answer unchanged), `docs/STATUS.md`, `docs/BOARD.md` (WEB-092 Done), and the texting line in `docs/specs/WEB-089-inhouse-booking.md` so the next build does not use the 855.
- **Recommendation:** one new Twilio toll-free, verified once as Bookfront, shared by all shops. Text starts "Bookfront for <Shop>:". About 3–5 business days. Not the live 855. Not a number per shop unless Twilio rejects that filing. Not VoIP.ms, not a short code, not a pool of random numbers.
- **Checked:** official Twilio, txt.ca, Bank of Canada, VoIP.ms, Telnyx, Plivo, Vonage, Amazon, Swift and Voxtelesys pages opened 2026-11-26. Prices that were not on an official page are marked unverified in the note. No sign-up, no number bought, no vendor contacted. No application file changed. Lint 0, typecheck clean, 488 tests.
- **Left:** the owner buys one new toll-free in the existing Twilio account when the first booking client pays, and submits the one verification in the note. Do not edit the 855. D-008 stays open until VoIP.ms replies. Customer prices stay as they are.
