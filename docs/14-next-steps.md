# 14. Next steps

_Log through 2026-11-17. Do not start a session from the list below. Current state is `docs/STATUS.md`. Current prices are `lib/pricing.ts`. The "AI price lock" and "$9.99 animated" lines further down were later removed._

_Launch target: first paying shop by **Nov 27, 2026**.
Harry's own steps are in `../YOUR_STEPS.md`._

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

0. Done 2026-11-17 night: go-live of the plan grid and first-month pricing (ADR 0020). Left over:
   French and Spanish for the step-2 grid, summary panel and /demos rows (English only today); Harry
   publishes Retell v9 (animated $9.99).
1. Done 2026-11-17: phone agent draft (v8) and the guarantee wording (ADR 0020).
2. **VoIP.ms texts for the Stillwater demo** once Harry's account and API keys are ready:
   `docs/21-voipms-sms-plan.md`.
3. **New versions of the ads** without a price card and without "three languages", for the home
   page player and for ads (Harry asked to hold this until he says so).
4. **Calling from the laptop**: once Harry picks a service (Quo, Zoom Phone or Dialpad), note the
   number in `docs/20-leads.md` and the playbook.
5. **WEB-030**: the code, the offer bar and the /pricing promo line stop themselves at
   31 Dec 2026, 23:59:59 America/Edmonton (run 39, in Review, not deployed). Still showing after
   that instant until a later pass: the home "from $20/mo with CHRISTMAS" teaser, and the green
   launch prices beside the struck regular prices on /pricing. On 1 Jan 2027 the owner expires
   the Stripe coupons named on the WEB-030 card. HQ still reminds him in the week of Dec 22.
6. **French and Spanish**: done 2026-11-18 for sign-up, demos rows, Support, success page and details
   form; French Paws & Pantry demo at /s/paws-pantry-fr. Left: customer emails, demo shop, /leads.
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
