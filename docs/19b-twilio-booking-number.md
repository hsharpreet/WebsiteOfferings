# 19b. Twilio toll-free verification: the booking-texts number (second number)

_Written 2026-11-27 (run 55). Companion to `docs/19-twilio-toll-free-resubmission.md` (the approved 855).
Research: `docs/research/2026-11-27-sms-senders.md`. Card: WEB-089._

**This number:** a new Twilio toll-free number (not the 855) that sends **booking texts for shops'
customers**, sent by Bookfront (Tru Agentic AI Inc.) and starting `Bookfront for <Shop>:`. Only to
people who tick the optional, unticked box on a shop's Bookfront booking page (`/book/<shop>`).

**Do not touch the 855.** Its approved use stays "Bookfront's own account texts".

## Before you submit (checklist)

1. **Deploy this run to the live site** (HQ deploys test first, then live with your yes). Reviewers open
   bookfront.ca while they review. Check live: `bookfront.ca/messaging` has the "Booking texts" section;
   `bookfront.ca/book/royal-fades` shows the box; Privacy and Terms have no "never texts on behalf of
   other businesses" line.
2. **Buy the number** in the existing Twilio account (C$3.06 a month). Do not attach it to anything yet.
   _Done 2026-11-29: bought **+1 888-998-8266**._
3. **`BOOKING_SMS_NUMBER`** in `lib/booking/sms-consent.ts` is set to `(888) 998-8266` (run 73, 2026-11-29); deploy it
   (test, then live). The box on the booking page and `/messaging` must show the
   same number that is on the Twilio form. (Empty means the box says "from Bookfront" with no number.)
4. **Take the proof screenshot** (below) after step 3, from the live site, at phone width.
5. Check hello@bookfront.ca receives mail, and that the Trust Hub profile's email is @bookfront.ca (30482).

## In Twilio

**Phone Numbers**, then **Manage**, then **Active numbers**, click the new number, then the
**Toll-Free Verification** tab (or **Regulatory Compliance**), then **Create** / **Edit** the request.
(Menu names move; if you do not see them, search the console for "toll-free verification".)

### Business (same as the 855)

| Field | Enter |
|---|---|
| Legal business name (`businessName`) | Tru Agentic AI Inc. (exactly, nothing else) |
| Doing business as (`doingBusinessAs`) | **Bookfront** |
| Business type | Private for-profit corporation |
| Business registration number | 759274830 (CRA business number) |
| Registration authority / type | Canada: Canada Revenue Agency business number (CBCA corporation 1745833-9) |
| Custom Website | https://bookfront.ca |
| Business address | 10 Rue D'Edimbourg, Laval, QC H7M 1M9 (same everywhere: footer, Privacy, `/messaging`, emails) |
| Contact name | Harpreet Singh |
| Business / contact email | hello@bookfront.ca (never Gmail) |
| Contact phone | Your mobile, so Twilio can reach you. Not the 855 and not the new number |

### Messaging

| Field | Enter |
|---|---|
| Estimated monthly volume | 1,000 (a few shops at launch; each booking sends about 2 to 4 texts). If the list has a 10 option, still use 1,000: 10 is too low to be true |
| Use case category | **Appointment reminders**, if the list offers it. If it does not, choose **Account Notifications** (same category the 855 was approved under). Why: the texts are only transactional messages about a booking the person just made: confirmation, change, cancellation, reminder. Never Marketing, never Mixed. _I could not open the live dropdown: check which names it shows._ |
| Opt-in type | Web form |
| Opt-in image or proof URL | https://bookfront.ca/messaging, plus the screenshot below |
| Privacy policy URL | https://bookfront.ca/privacy |
| Terms URL | https://bookfront.ca/terms |
| Age-gated content | No |
| Embedded links | Yes (bookfront.ca links only) |
| Embedded phone numbers | No |

**Use case description** (491 of 500 characters):

> Bookfront (bookfront.ca), a service of Tru Agentic AI Inc., provides online booking pages for small appointment businesses. This number sends booking texts only to customers who tick an optional, unticked box on a shop's Bookfront booking page: confirmation, change or cancellation notice, reminders, and a link to manage the booking. Every text starts "Bookfront for <Shop name>:". No marketing or promotions. Bookfront's own account texts use a separate, already verified toll-free number.

**Opt-in description** (about 471 of 500 characters):

> Web form: the Bookfront booking page of each shop (bookfront.ca/book/<shop>). Next to the mobile field is an optional checkbox, unticked by default: "Text me booking confirmations and reminders for <Shop> from Bookfront at (888) 998-8266. Msg frequency varies (usually 1–4 per booking). Msg & data rates may apply. Reply STOP to opt out, HELP for help. Optional, not needed to book." Booking works without it. Shown at bookfront.ca/messaging. Opt-in data is never shared.

**Proof URL and screenshot.** URL: `https://bookfront.ca/messaging` (section "Booking texts" shows the box
wording, samples, STOP/HELP/START, frequency and rates). Screenshot to attach: the live
`https://bookfront.ca/book/royal-fades` page (use whichever demo shop slug is live; there is no
`/book/demo-shop` yet) at 380 px wide: pick a service and a time so the **Your details** form shows, with the
**box visible and unticked**, directly under the mobile number. No other box ticked, no cookie banner (there
is none on `/book/*`). Save it as a PNG and attach it; if the form wants a public URL for it, ask HQ to host
it at `/twilio/booking-opt-in-unticked.png` like the 855's.

**Sample messages** (one per box, in this order):

> Bookfront for Northline Barbers: You're booked for Mon, Nov 30 at 5:00 PM (Fade, 45 min). Change or cancel: bookfront.ca/m/x7k2p Msg & data rates may apply. Reply STOP to opt out, HELP for help.

> Bookfront for Northline Barbers: Reminder: your Fade is tomorrow, Mon, Nov 30 at 5:00 PM. Change or cancel: bookfront.ca/m/x7k2p

> Bookfront for Northline Barbers: Your appointment on Mon, Nov 30 at 5:00 PM is cancelled. You can book a new time here: bookfront.ca/m/x7k2p

(These are the same strings as `BOOKING_SMS_SAMPLES` in `lib/booking/sms-consent.ts` and on `/messaging`.
If you change one, change all three.)

**Opt-in confirmation message** (the text sent right after the box is ticked, if the form asks):

> Bookfront for booking texts: You're signed up for booking texts from Bookfront. Msg frequency varies (usually 1–4 per booking). Msg & data rates may apply. Reply STOP to opt out, HELP for help.

**HELP reply:** `Bookfront for booking texts: For help, email hello@bookfront.ca or visit bookfront.ca. Reply STOP to opt out.`

**STOP reply:** `Bookfront: You're unsubscribed from booking texts and won't get more. Reply START to opt back in.`

**START reply:** `Bookfront: You're opted back in to booking texts. Msg frequency varies. Msg & data rates may apply. Reply STOP to opt out, HELP for help.`

**Additional information** (notes field; 480 of 500 characters):

> Bookfront already has a verified toll-free number, (855) 772-2650, approved for Bookfront's own account texts to people who sign up for Bookfront. This new number is separate: it is used only for booking texts. Bookfront (Tru Agentic AI Inc.) is the sender of every text, shown by the "Bookfront for <Shop>:" prefix; opt-in is on Bookfront's own booking page, with Bookfront named in the box. Same business details, privacy policy, terms and messaging page as the verified number.

## Common rejection reasons and how we pre-empt them

From the history of `docs/19` (five rejections before the 855 was approved on 2026-11-12). Codes are Twilio
toll-free verification errors.

| Rejection | What went wrong then | How this submission avoids it |
|---|---|---|
| **Platform texting other businesses' clients** (the first rejections; reviewers read "appointment reminders for shops" as an ISV filing for its clients, the 30479 pattern) | The use case read as shops' reminders, with Bookfront as the middleman | This is the same risk, and the main one. We state the sender is **Bookfront**, the opt-in is on **Bookfront's** page naming Bookfront, every text starts "Bookfront for <Shop>:", and the 855 is separate. If Twilio still refuses, the fallback is one number per shop under the shop's own business name (`docs/research/2026-11-27-sms-senders.md`). Do not argue more than once: switch |
| **30474 / 30506** (business identity and use case not matching) | "Alberta corporation" on some pages, "federal" on others; opt-in not clearly shown | One identity everywhere: "Tru Agentic AI Inc., a federally incorporated Canadian corporation (BN 759274830)", same address on every page. `/messaging` names the sender, the shops' customers, the samples and STOP/HELP/START |
| **30482** (contact email not on the business domain) | A Gmail address in the request and in the Trust Hub profile | hello@bookfront.ca everywhere. Check the Trust Hub profile and authorized representative too |
| **30488** (DBA missing) | Texts and site said "Bookfront" but the DBA field did not | DBA = Bookfront |
| **30508** (opt-in box pre-selected / not visible) | The reviewer saw a ticked or unclear box; a mock checkbox on `/messaging` read as ticked | Box is **unticked by default**, real input on the real booking page, with a live screenshot. No mock checkbox on `/messaging` |
| **Opt-in wording not matching the form** | Description and live page said different things | The description quotes the box word for word, from `bookingSmsConsentText` (tested). Number on the page = number on the form |
| **Site contradicts the form** | "Never texts on behalf of other businesses" sat on Privacy, Terms and `/messaging` while the form described shop texts | Removed this run. Privacy, Terms and `/messaging` now describe both numbers (EN/FR/ES). Re-read them live before submitting |
| **Banner or popups covering the opt-in** | Cookie banner over the form | No consent banner, GA or Meta Pixel on `/book/*` (tested) |
| **Marketing signals** | Pricing pages and forms mentioning bulk reminder texts or promotions | Only transactional texts. Do not add "reviews", "re-engagement" or promo wording anywhere near this number |

## If it is rejected again

Read the error code in the rejection email, find it above, fix the one field or page it names, and
resubmit the same day (resubmitting quickly keeps the faster queue). Add the new code and fix to this
table. Do not change the 855's settings while you do this.

## Still to build

Nothing sends booking texts yet: the box only records the consent in the booking payload
(`smsConsent`: wording version and time). Saving the booking and the consent is WEB-089 step 4; sending
the texts, STOP/HELP/START handling on this number and the `/m/<token>` manage link are step 5.
