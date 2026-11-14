# 19. Twilio toll-free verification: what was approved

_Approved 2026-11-12 after five rejections; the rejection history is in Git. Keep the site, the
texts and this record consistent: Twilio can re-review at any time._

**Approved use:** (855) 772-2650 sends only Bookfront's own account texts, to people who sign up at
bookfront.ca/request and tick the optional, unticked box. Every text starts with "Bookfront:".
No marketing. No texts on behalf of other businesses. A shop that wants reminder texts for its own
clients needs its own toll-free number and verification, in the shop's name (3-5 business days).

**Do not change without checking this file:** the opt-in box wording on /request, the /messaging
page, the "Texts" sections of Privacy and Terms, and the number's Messaging settings in Twilio.

## What was submitted and approved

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

## Still to build

The site records the opt-in in the Stripe sign-up (`sms_opt_in`), but nothing sends texts yet.
WEB-012 sends the approved Bookfront messages (`lib/sms-templates.ts`).
