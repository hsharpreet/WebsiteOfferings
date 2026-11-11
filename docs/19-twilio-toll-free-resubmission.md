# 19. Twilio toll-free resubmission (Bookfront's own texts only)

_Written 2026-11-04 after the second rejection (30474 + 30506). Request SID
HHfee12dbe2f838d282bf7c28f73892e0d. Resubmit by **Nov 11, 2026** to stay in the faster queue._

## Why it was rejected, and what changed

Twilio read the earlier request as a platform texting other businesses' clients (appointment
reminders for shops). For that, the sender must be each shop. So the number is now **only for
Bookfront texting its own customers**, the people who sign up on bookfront.ca:

- New optional, unticked box on bookfront.ca/request, naming Bookfront (Tru Agentic AI Inc.) and
  (855) 772-2650.
- /messaging, Privacy and Terms (EN/FR/ES) describe only those texts. They say shops' booking texts
  come from each shop's own number, never this one.
- Shops' booking texts now start with the shop's name. The demo booking box names the shop.

**Before resubmitting:** redeploy the site, then open bookfront.ca/messaging and bookfront.ca/request
(step 2) to check they show the new wording.

## Third rejection, 2026-11-05: 30482 + 30488

The use case was accepted (30474/30506 are gone). Two identity fields were wrong: the business email
was not on bookfront.ca (30482), and the DBA field didn't say Bookfront (30488). Fix both fields,
after hello@bookfront.ca really receives mail. Resubmit by Nov 12.

## Fourth rejection, 2026-11-06: 30508 (opt-in checkbox pre-selected)

The identity fields passed (30482/30488 are gone). Nothing on the site was ticked: on 2026-11-06, a
fresh visit to bookfront.ca/request step 2 showed the box unticked (`checked: false`,
`defaultChecked: false`), as were /messaging and the demo booking box. No screenshot was attached
either. The likely cause: on the dark theme the browser drew the **empty box as a filled grey
square**, which reads as ticked to a reviewer skimming /messaging (the opt-in proof URL).

Fix (shipped 2026-11-06):
- The opt-in boxes (sign-up, /messaging example, demo booking) are now a white outline when empty
  and red with a tick when ticked.
- A screenshot of a new visitor's step 2, box empty, is hosted at
  `https://bookfront.ca/twilio/sms-opt-in-unticked.png` and linked from /messaging.

To resubmit (by Nov 13): redeploy, then in the request's **Opt-in image URLs** field enter
`https://bookfront.ca/twilio/sms-opt-in-unticked.png` and `https://bookfront.ca/messaging`
(one per line or comma-separated, as the form asks). Add the note under "Additional information"
below. Change nothing else.

> Re 30508: the SMS opt-in checkbox on bookfront.ca/request is not pre-selected. It is unticked for every new visitor and is optional; sign-up works without it. Screenshot of a new visitor's form: https://bookfront.ca/twilio/sms-opt-in-unticked.png. We also redrew the box so an empty box is a clear white outline on our dark page.

## Fifth rejection, 2026-11-10: 30482 + 30474 + 30506 + 30508

All four came back together. What changed on the site (commit "Twilio fifth resubmission"):
- **Identity (30474):** every "Alberta corporation" is now "Tru Agentic AI Inc., a federally
  incorporated Canadian corporation (BN 759274830)" (Privacy, Terms, About, Messaging, EN/FR/ES).
  Site footer: "Bookfront is operated by Tru Agentic AI Inc. · BN 759274830 · hello@bookfront.ca".
- **New opt-in page (30506/30508):** bookfront.ca/sms-updates. Plain white page, server-rendered,
  no steps: logo, Name, Email, Mobile phone, one optional empty checkbox, "Send request". Works
  without JS; the cookie banner is hidden there. Screenshot at /twilio/sms-opt-in-unticked.png.
- **Checkbox style:** empty = white square, dark 2px border, no tint. Ticked = dark fill + tick.
- **/request:** no plan, language or promo code pre-selected; the SMS box is never saved to or
  restored from localStorage (draft key bumped to v2 so old drafts with defaults are dropped).
  Step 1 links to /sms-updates.
- **/messaging:** mock checkbox removed; shows the screenshot + link to /sms-updates; states "This
  number sends only Bookfront's own account notifications. Bookfront never texts on behalf of other
  businesses."; samples have no other business names (lib/sms-templates.ts, tested word for word).
- **No "texting for other businesses" signals:** removed "500 reminder texts / $15 per 1,000" from
  Services, Pricing, Terms and the sign-up form; removed the review-request and 10%-off timeline
  items; demo booking pages no longer show an SMS box.

**Update (same day): one sign-up form.** /sms-updates was retired. It was a page no customer
would reach, which reviewers can read as built just for verification. The opt-in is now on the
**first screen of /request**: name, email, mobile, then the optional, empty SMS box right under the
mobile number on a light panel. That screen is in the server HTML, and /sms-updates redirects to /request.

**Opt-in proof URLs:** https://bookfront.ca/request and
https://bookfront.ca/twilio/sms-opt-in-unticked.png and https://bookfront.ca/messaging.

**Business address:** use the registered office exactly as Corporations Canada shows it (checked
2026-11-10: the Laval address). If the registered office changes, file the change with Corporations
Canada first, then update Twilio.

**Additional information** (corrected, so it claims nothing that isn't on the site):
> Tru Agentic AI Inc. operates the brand Bookfront at bookfront.ca; the company's legal name and BN are listed in the footer of every page. This number carries only Bookfront's own first-party account notifications to people who opted in on Bookfront's sign-up form at bookfront.ca/request. The SMS checkbox is on the first screen, directly under the mobile number field, optional, unchecked by default and not required to sign up. Bookfront does not send texts for client businesses; if that changes, each client will be registered separately under its own name and number.

**Opt-in confirmation message** (the "Opt-in message" field is the text sent right after opt-in,
not the HELP reply):
> Bookfront: You're signed up for text updates about your Bookfront website request. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help.

**30482:** the site can't fix this one. Check that every email in the request **and in the Trust
Hub customer profile / authorized representative** is @bookfront.ca, and that hello@bookfront.ca
receives mail.

## Form answers (copy and paste)

In Twilio: **Phone Numbers**, then **Manage**, then **Regulatory Compliance** (or the number's
**Toll-Free Verification** tab), then **Edit** the rejected request.

### Business

| Field | Enter |
|---|---|
| Legal business name (`businessName`) | Tru Agentic AI Inc. (exactly, nothing else) |
| Doing business as (`doingBusinessAs`) | **Bookfront**. Required: the site and texts use this name (30488) |
| Business type | Private for-profit corporation |
| Business registration number | 759274830 (CRA business number) |
| Registration authority / type | Canada: Canada Revenue Agency business number (CBCA corporation 1745833-9) |
| Business website | https://bookfront.ca |
| Business address | The corporation's registered Alberta address, exactly as on the corporate registry |
| Contact name | Harpreet Singh |
| Business / contact email | hello@bookfront.ca. Never Gmail (30482). Set the mailbox up and test it first. Check the Trust Hub customer profile too, since its email can carry over |
| Contact phone | Your mobile, so Twilio can reach you. Not (855) 772-2650 |

### Messaging

| Field | Enter |
|---|---|
| Estimated monthly volume | The lowest option (10 or 1,000) |
| Use case category | Account Notifications |
| Opt-in type | Web form |
| Opt-in image or proof URL | https://bookfront.ca/messaging (it shows the exact box). Also attach a screenshot of step 2 of bookfront.ca/request with the box visible |
| Privacy policy URL | https://bookfront.ca/privacy |
| Terms URL | https://bookfront.ca/terms |
| Age-gated content | No |
| Embedded links | Yes (bookfront.ca links only) |
| Embedded phone numbers | No |

**Use case description** (454 of 500 characters):

> Bookfront (bookfront.ca) is a service of Tru Agentic AI Inc., an Alberta corporation that builds websites and AI phone receptionists for small businesses. This number sends only our own service texts to our own customers who sign up at bookfront.ca/request and tick the optional SMS box: sign-up received, details needed, site or AI line live, and change done. No marketing. No messages on behalf of other businesses. Every text starts with "Bookfront:".

**Opt-in description** (483 of 500 characters):

> Web form at bookfront.ca/request. Next to the mobile field is an optional checkbox, unticked by default: "Text me updates about my sign-up from Bookfront (Tru Agentic AI Inc.) at (855) 772-2650: request received, details still needed, and when my site or AI line goes live. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help. Optional, not needed to sign up." Sign-up works without it. Shown at bookfront.ca/messaging. Opt-in data is never shared.

**Sample messages** (one per box):

> Bookfront: Thanks, we received your request for Northline Barbers. We'll email your next steps within 1 business day. Msg & data rates may apply. Reply STOP to opt out, HELP for help.

> Bookfront: To start building Northline Barbers, please add your services and hours: https://bookfront.ca/onboarding

> Bookfront: Northline Barbers is live! https://northline.bookfront.ca Questions? Email hello@bookfront.ca

**Additional information** (if there is a notes field):

> This resubmission narrows the use case. The number is used only by Tru Agentic AI Inc.
> (brand: Bookfront) to message its own customers who opted in on bookfront.ca. We removed the
> earlier appointment-reminder use case for our clients' customers. Client businesses that want to
> text their own customers will each register their own number and verification under their own
> business name.

**HELP reply** (if asked): `Bookfront: For help, email hello@bookfront.ca or visit bookfront.ca. Reply STOP to opt out.`

**STOP reply** (if asked): `Bookfront: You're unsubscribed and won't get more texts. Reply START to opt back in.`

## Still to build (not needed for approval)

The site now records the opt-in in the Stripe sign-up (`sms_opt_in`), but nothing sends texts
yet. WEB-012 sends these four Bookfront messages after approval. Shops' texts come later, each from
the shop's own number and registration.
