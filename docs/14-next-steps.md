# 14. Next steps

_Updated 2026-11-16. Launch target: first paying shop by **Nov 27, 2026**.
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

## Next session, in order

1. **Harry's price decision** (website monthly: keep, add a lighter "Website only" plan at $19.99,
   or cut). Then update `lib/pricing.ts`, Stripe prices, the Terms price paragraph, the Retell
   prompt and knowledge base, and the ads that show prices.
2. **Home page video player**, once Harry picks the videos: one player, muted autoplay, plays them
   in turn, sound button, loads only when scrolled to. The first ad's "English · French · Spanish"
   tag needs the same change as the voiced ad.
3. **Take prices out of the Terms** (point to the Pricing page) if Harry agrees, so numbers live
   in `lib/pricing.ts` only.
4. **WEB-030**: stop accepting CHRISTMAS after 31 Dec 2026 and after 1,000 sign-ups.
5. **French and Spanish** for the demo shop, `/support`, onboarding and the details note.
6. **Call list clean-up job**: refresh or remove untouched rows after 30 days (first rows are due
   2026-12-14).
7. **Record where a sign-up came from** (ad or site) if Harry agrees.
8. Later: a headless browser for the few websites that block our reader, a local calling number,
   a login per caller, WEB-012, WEB-009, WEB-018, WEB-014.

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

- **Website monthly price** (Harry): see item 1 above.
- **Move data to Canada**: Supabase has a Canada (Central) region and the web server can move to a
  Canadian host. Email, texts, payments and the phone AI would still be United States companies.
  Options are in the 2026-11-15 session summary and the Bookfront page in Notion.
- Cloned voice fee: suggested $49 once, with the speaker's written consent. Not on the site.
- Move bookfront.ca DNS to Cloudflare before the first customer site on its own domain.
