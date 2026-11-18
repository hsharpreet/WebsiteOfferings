# 14. Next steps

_Updated 2026-11-17. Launch target: first paying shop by **Nov 27, 2026**.
Harry's own steps are in `../YOUR_STEPS.md`; current state is in `docs/STATUS.md`. Start the next
session here._

## Done on 2026-11-15

AI ad with voices · phone agent draft knows the offer conditions · Google Analytics on · security
review of the public routes (rate limit and checks on `/api/checkout`, security headers, the details
receipt only goes to the address that paid) · first real payment checked end to end · call list:
what to offer, AI read of each website, per-business script · privacy page says where data is stored.

## Done on 2026-11-16

Managed Payments off and proven on a live checkout · call list: three scores, a Prices box, unread
websites no longer called broken · Terms: credit and showcase, content rights, failed payments,
changes · AI price lock 2 years · n8n: draft-ready email for Insights, duplicate sign-up email
removed · voiced ad with the name question.

## Also done on 2026-11-16 (evening)

Two website plans live (ADR 0018) with a live checkout check · prices out of the Terms · home page
video player · phone agent knowledge base updated · Notion: "Video, TikTok and ads plan".

## Done on 2026-11-17 (on the test site)

Plan grid on the sign-up form, animated design +$4.99 upgrade, two simple demos (pet shop, massage
studio), demos page in three groups, Supabase RLS fixed on `leads` and `call_log`.

## Next session, in order

0. **Go-live of the 2026-11-17 work** (plan grid, first-month pricing ADR 0020, 7-day cancellation,
   demos, header) once Harry has looked at bookfront-test and says "go live". Order matters:
   a. `python3 /root/stripe_animated_price.py /opt/bookfront/.env` and
      `python3 /root/stripe_prices_2026-11-17.py /opt/bookfront/.env`. The live key is a restricted
      key (rk_live): if it cannot create prices, ask Harry to allow "Prices: write" or run it with a
      full key he pastes into the env file himself.
   b. Commit, push main, deploy (`git pull && docker compose up -d --build`). Check a live checkout
      page shows $199.99 (then expire it).
   c. Harry publishes Retell version 8; then `python3 /root/retell_firstmonth_2026-11-17.py --kb-only`.
   d. French and Spanish for the step-2 grid, summary panel and /demos rows (English only today).
   e. Existing subscriptions keep their old prices (none are live customers yet).

1. Done 2026-11-17: phone agent draft (v8) and the guarantee wording (ADR 0020).
2. **VoIP.ms texts for the Stillwater demo** once Harry's account and API keys are ready:
   `docs/21-voipms-sms-plan.md`.
3. **New versions of the ads** without a price card and without "three languages", for the home
   page player and for ads (Harry asked to hold this until he says so).
4. **Calling from the laptop**: once Harry picks a service (Quo, Zoom Phone or Dialpad), note the
   number in `docs/20-leads.md` and the playbook.
5. **WEB-030**: stop accepting CHRISTMAS after 31 Dec 2026 and after 1,000 sign-ups.
6. **French and Spanish** for the demo shop, `/support`, onboarding, the details note and the
   sign-up form's new plan tile.
7. **Call list clean-up job** (first rows due 2026-12-14).
8. Lower priority, when Harry says "continue": record where each sign-up came from; anonymous
   visitor statistics beyond Google Analytics; a headless browser for websites that block our
   reader; a login per caller; WEB-012, WEB-009, WEB-018, WEB-014.

## What the first real payment showed (2026-11-15)

- Everything arrived: Stripe receipt, welcome email, "New customer" email, details form, "we have
  your details" email, second "New customer" email with the full order, the sheet row.
- **Stripe Managed Payments is on.** The session and the subscription both have
  `managed_payments.enabled = true` and tax liability "stripe". Effects: 5% GST was added
  ($119.60 became $125.58), the receipt comes from "Link" with "Sold through Link", the statement
  reads `LINK.COM* BOOKFRONT`, and the receipt sends questions to Link support. Stripe charges
  3.5% of each payment for this, on top of card fees. Not set in our code.
- The email "from the customer's address" is the n8n tracker email. n8n sends through the Gmail
  account behind its SMTP credential ("SMTP account Nexus"), and Gmail always shows the account's
  own address as the sender. Harry used that same Gmail as the pretend customer, which made it
  look like the customer sent it. A real customer's address will never appear there.
- The refund left the subscription running. Refunding a payment does not cancel a subscription.
- Small fixes made the same day: the receipt sentence, the owner's name in the second customer
  email, readable type, phone and languages in ours, reply-to on our first email.
- Prices of $165, $1120 and $145 for the third team member were typed that way in the form
  (a "1" in front of the starter prices). The form sent what was entered.

## Decided, with the reasoning

- **Details form after payment, not before.** Every extra screen before the card loses sign-ups.
  Since 2026-11-15 the form and both emails also offer "email us or book a call".
- **Call list** is our own page, not a bought tool. The AI read uses Claude Haiku (about a tenth
  of a cent a business) through the Anthropic key already on the server.
- **A good website still gets a call**, about the AI receptionist. It ranks lower, not last.
- **A website that blocks robots is "could not be checked"**, never "broken".

## Promises on the site that are not built yet

Build these or soften the wording before the first AI customer:

- The AI "takes a message and sends it to you right away".
- "We email you at 80% of your minutes", and adding the Extra minutes pack.
- Booking appointments into a customer's own calendar (ADR 0013).
- Reminder and confirmation texts for a shop's clients (each shop needs its own toll-free number
  and verification). The voiced ad mentions a confirmation text.
- Three free forwarding addresses on a domain we register: set up by hand at the registrar.

## Open decisions

- **Guarantee wording** (Harry): see item 2 above.
- **Move data to Canada**: Supabase has a Canada (Central) region and the web server can move to a
  Canadian host. Email, texts, payments and the phone AI would still be United States companies.
  Options are in the 2026-11-15 session summary and the Bookfront page in Notion.
- Cloned voice fee: suggested $49 once, with the speaker's written consent. Not on the site.
- Move bookfront.ca DNS to Cloudflare before the first customer site on its own domain.
