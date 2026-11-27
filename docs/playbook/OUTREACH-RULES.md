# Cold-outreach rules (Bookfront / Tru Agentic AI Inc.)

_Written 2026-11-27 (Run 53), from `docs/research/2026-11-27-legal-traps-ca-us.md`. Not legal advice — have a Canadian lawyer confirm before scaling email outreach._

Canada's Anti-Spam Legislation (CASL, S.C. 2010 c. 23) carries business penalties up to C$10M per violation. Every cold email sent by or for Bookfront must follow every rule below.

## 1. Who you may email (conspicuous publication only)

Under CASL's conspicuous publication exemption, you may email a business **only** if all three are true:
1. **Published address:** the email address is conspicuously published on the shop's own website, Google Business Profile / Google listing, or a public business directory.
2. **No opt-out notice:** the page where the address is published does **not** include a statement saying they do not wish to receive unsolicited commercial messages (e.g. "no solicitations", "no marketing emails").
3. **Relevant to their business:** the message is directly related to their business role and operations (e.g. a booking website or AI receptionist for their barbershop, salon, clinic, or shop).

Keep a record for every shop emailed: the **exact URL** where the email address was found and the **date** it was checked.

## 2. What every cold email must include

Every commercial email must contain all four items — **no exceptions**:
1. **Sender identification:** your name and the legal business name (`Harpreet · Bookfront, a service of Tru Agentic AI Inc.`).
2. **Physical mailing address:** the registered corporate mailing address (`MAILING_ADDRESS` in `lib/pricing.ts`). **Do not send any cold email until `MAILING_ADDRESS` is filled in.**
3. **Contact information:** `hello@bookfront.ca` and `(855) 772-2650`.
4. **Working unsubscribe mechanism:** a clear unsubscribe link or plain instruction (e.g. "Reply UNSUBSCRIBE or STOP and we will not email you again") that works at no cost and stays valid for at least 60 days after sending.

## 3. Unsubscribes and the `do-not-contact` list

- **Deadline:** CASL requires honouring every unsubscribe request within **10 business days**. **Bookfront's rule is same business day** (always within 24 hours).
- **Central `do-not-contact` list:** record every opt-out immediately (email address, phone number if known, business name, date requested, channel).
- **Check before every send:** check the `do-not-contact` list before sending any outreach email or making a follow-up call. Never re-contact a business on the list unless they reach out to us first.

## 4. Hard "never" rules

- **No cold texts (SMS), ever.** Do not send unsolicited marketing or sales texts to any business or mobile number. CASL, US TCPA (US$500–$1,500 per unwanted text), and carrier rules prohibit cold SMS. Bookfront's Twilio and VoIP.ms numbers are strictly for opt-in account notifications and opted-in booking reminders.
- **No bought, rented, or brokered lists.** Never purchase lead lists or email addresses from third-party list brokers.
- **No scraped personal emails.** Do not email personal addresses found outside a shop's public business contact details.
- **No disguised sender or misleading subject lines.** State plainly who we are and why we are writing.

## 5. Quick pre-send checklist

- [ ] Email address came directly from the shop's own website or Google listing (URL + date saved).
- [ ] Page has no "no solicitations / no commercial messages" notice.
- [ ] Checked against the `do-not-contact` list — not on it.
- [ ] Offer is directly relevant to their shop.
- [ ] Email includes sender name (`Tru Agentic AI Inc.`), physical mailing address, `hello@bookfront.ca`, and a clear unsubscribe line.
- [ ] Email only — zero cold texts.
