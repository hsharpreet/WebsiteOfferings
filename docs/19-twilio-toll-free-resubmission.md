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

## Form answers (copy and paste)

In Twilio: **Phone Numbers**, then **Manage**, then **Regulatory Compliance** (or the number's
**Toll-Free Verification** tab), then **Edit** the rejected request.

### Business

| Field | Enter |
|---|---|
| Legal business name | Tru Agentic AI Inc. |
| Business type | Private for-profit corporation |
| Business registration number | 759274830 (CRA business number) |
| Registration authority / type | Canada: Canada Revenue Agency business number (CBCA corporation 1745833-9) |
| Business website | https://bookfront.ca |
| Business address | The corporation's registered Alberta address, exactly as on the corporate registry |
| Contact name | Harpreet Singh |
| Contact email | hello@bookfront.ca (a working mailbox on the website's domain, not Gmail) |
| Contact phone | Your mobile, so Twilio can reach you. Not (855) 772-2650 |

If there is a "Doing business as" or brand field, enter **Bookfront**.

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

**Use case description:**

> Bookfront (bookfront.ca) is a service of Tru Agentic AI Inc., an Alberta-based Canadian
> corporation that builds websites and AI phone receptionists for small service businesses.
> This toll-free number sends only Tru Agentic AI Inc.'s own service messages to its own
> customers: business owners who sign up for Bookfront at bookfront.ca/request and tick the optional
> text-message box. Messages confirm we received their sign-up, remind them if we still need details
> to build their site, tell them when their website or AI phone line is live, and tell them when a
> change they asked for is done. No marketing messages. No messages are sent on behalf of other
> businesses from this number. Every message starts with "Bookfront:".

**Opt-in description:**

> Customers opt in on our sign-up form at https://bookfront.ca/request. Next to the mobile number
> field is an optional checkbox, not ticked by default, that reads: "Text me updates about my
> sign-up from Bookfront (Tru Agentic AI Inc.) at (855) 772-2650: request received, details still
> needed, and when my site or AI line goes live. Msg frequency varies. Msg & data rates may apply.
> Reply STOP to opt out, HELP for help. Optional, not needed to sign up." with links to our Terms,
> Privacy policy and Messaging terms. Signing up works without ticking it, and we text only people
> who tick it. We record the opt-in with the sign-up. The same checkbox is shown at
> https://bookfront.ca/messaging. Opt-in data is never shared with third parties.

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
