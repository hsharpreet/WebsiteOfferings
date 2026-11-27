# How Bookfront should send booking texts

_Run 52, 2026-11-26. Research only. No number was bought and no vendor was contacted. Prices are the providers' published US dollars unless noted. CAD uses the Bank of Canada daily average for 2026-11-26: 1 USD = 1.4243 CAD ([daily rates](https://www.bankofcanada.ca/rates/exchange/daily-exchange-rates/)). Unverified items are marked._

## Recommendation

Buy **one new Twilio toll-free** and send every shop's booking texts from it. Do not use the live 855, and do not buy a number per shop yet. Verify that new number **once**, as Bookfront: we write every text and the opt-in, and every text starts `Bookfront for <Shop>:`. Twilio's own review is about **3–5 business days**. The number is **US$2.15/month (C$3.06)**. A text to a Canadian phone is about **C$0.021 to C$0.024** a segment (Twilio fee plus the carrier fee). First 3 shops and shops 10–50 use this same number. Until it is approved, send the confirmation by email (already built). Leave `(855) 772-2650` exactly as it is: it is approved only for Bookfront's own sign-up texts. If Twilio rejects the new number because the shop is the "end business", then verify one toll-free per shop (same wait, about C$3 a shop). Do not do that before they reject it. **No price change:** 500 texts still cover our cost (about C$12 at the high end). The owner buys the number in the existing Twilio account and submits that one form.

Walked away from, in one line each: a **short code** (the 5–6 digit OTP number) is a CWTA lease of C$1,500 plus tax up front and then C$350/month, and Twilio says **12–16 weeks**; a **pool of random numbers** still needs each number verified and breaks STOP and "C"; **VoIP.ms** still caps the API at 100 texts a day and can shut off automation (D-008, not answered here); **Telnyx, Plivo, Vonage, Sinch, Bandwidth, Amazon, Swift, Voxtelesys** are the same carrier rules and a new integration, for a saving of about a cent.

## Sender types, in plain words

A customer in Alberta and a customer with a US phone are on the same +1 system. What they see as the "from" number is one of these.

### 10-digit local number (long code)

A normal number, such as a 403 number. The person can text back. Twilio supports this in Canada, and the sender number is preserved ([Canada SMS guidelines](https://www.twilio.com/en-us/guidelines/ca/sms), opened 2026-11-26). Twilio also says Canadian carriers **strictly filter** application-to-person texts, and that the better route is a short code or a **verified toll-free**. A local number is the cheapest rental (Twilio **US$1.15/month**) and the easiest for carriers to treat as spam. We are not using one for paying shops.

### Toll-free (8XX)

A 10-digit number whose prefix is 800, 833, 844, 855, 866, 877 or 888. It can text and it can ring. It reaches US and Canadian phones. Since **31 January 2024**, an unverified toll-free is **blocked** to the US and Canada ([Twilio error 30479](https://www.twilio.com/docs/api/errors/30479), page updated 2026-04-10). After approval, the default speed is **3 SMS segments a second**, which Twilio says can be raised ([toll-free verification processing](https://support.twilio.com/hc/en-us/articles/5377174717595-Toll-Free-Message-Verification-for-US-Canada), opened 2026-11-26). Review is about **3–5 business days** on that same page. Our volume does not need more speed: 50 shops at 500 texts is 25,000 a month. A morning burst of 1,000 reminders is about six minutes at 3 a second.

### Short codes (the 6-digit OTP number)

A bank code such as `22622` is a **short code**: 5 or 6 digits, leased from the carriers, not a phone number with an area code. In Canada the registry is the Canadian Telecommunications Association's Common Short Code program at [txt.ca](https://www.txt.ca/en/apply-for-a-short-code/) (the association was the CWTA). Their FAQ, as indexed on 2026-11-26: a non-refundable **C$1,500 + GST/HST** deposit covers the first three months, then **C$350 + tax a month**. Alberta GST at 5% makes that **C$1,575** then **C$367.50**. Charities are C$250 a month with no deposit. The same figures are in the November 2021 application guidelines (CAN$1,500 and CAN$350). The txt.ca page itself did not return body text to the fetch on 2026-11-26; the figures above are from that page's indexed FAQ plus the 2021 PDF. Treat the live FAQ as the figure to re-check before anyone pays.

Twilio's Canada guideline lists short-code **provisioning at 12–16 weeks**. Twilio's Canada price is **US$1,000 a month**, billed quarterly, plus a **US$2,500** one-time fee if the code also does pictures ([SMS pricing, Canada](https://www.twilio.com/en-us/sms/pricing/ca), "Pricing current as of November 2026"). Amazon lists a Canada short code at **US$3,000** setup and **US$995 a month**, estimated **16 weeks** ([End User Messaging pricing](https://aws.amazon.com/end-user-messaging/pricing/), opened 2026-11-26). OTP companies pay this because they send huge volume and the code is trusted. We send a few hundred texts a shop. **Walk away.**

### Number pools (why some texts come from a random number)

Two different things get called "a random number".

1. **A 5–6 digit code** is the short code above. It is not random. One business leases it, or an aggregator shares it, and every text from that program comes from those digits.
2. **A normal 10-digit number that changes** is a **sender pool**. Twilio's Messaging Service holds many numbers and picks one. **Sticky Sender** remembers the pair, so the next text to that person uses the same number ([Sticky Sender](https://help.twilio.com/articles/223181288-What-is-Sticky-Sender-and-how-does-it-work-), opened 2026-11-26). Turn Sticky Sender off, or use a cheap route that replaces the sender, and the customer sees a different number each time. Amazon says messages from an internationally enabled toll-free "may be replaced downstream" onto a shared number ([supported countries](https://docs.aws.amazon.com/sms-voice/latest/userguide/phone-numbers-sms-by-country.html), note 10, opened 2026-11-26). That is why some one-time codes look like they came from a stranger.

A pool does **not** skip registration. Every number in it still has to be a verified toll-free or a registered local number. OTP apps can rotate numbers because the person is not supposed to reply. We need replies: STOP, and maybe "C" to confirm. A number that changes means the reply hits the wrong place. **Walk away.**

### Alphanumeric sender (a name instead of a number)

Not available in Canada or the United States. Twilio: "Alphanumeric sender IDs are not available in the United States or Canada." Where they exist they are one-way, so the person cannot text STOP back ([Alphanumeric Sender IDs](https://www.twilio.com/docs/numbers-and-senders/alphanumeric-senders), opened 2026-11-26). **Not usable.**

### 10DLC (a US registration)

10DLC is the US carriers' registry for business texts sent from ordinary 10-digit numbers (The Campaign Registry: a brand, then a campaign, then the numbers). It is **not** a Canadian law, and this pass found no CRTC decision that creates a Canadian copy. It still matters in two ways:

- A **local** number texting a **US** phone is filtered unless that number is on a 10DLC campaign. Vonage's Canada page says a Canadian long number can text Canada, and "US reach" on that long number **must register for 10DLC** ([Canada SMS features](https://api.support.vonage.com/hc/en-us/articles/204024183-Canada-SMS-Features-and-Restrictions), 23 September 2025).
- Twilio's overview for "US/Canada" lists the long-code option as "Long code (A2P 10DLC)" and says registration is required before sending ([differences between long codes, short codes and toll-free](https://help.twilio.com/articles/360038173654-What-are-the-differences-between-long-codes-A2P-10DLC-short-codes-and-Toll-Free-numbers-for-messaging-to-US-Canada), updated 2026-11-17).

A **verified toll-free does not need a 10DLC campaign**, and it reaches both countries. That is why the recommendation is a toll-free, not a 403 number. Campaign fees exist (brand and monthly campaign charges). This pass did not open Twilio's current fee table, so no 10DLC dollar figure is quoted. We are not filing one.

## One number for all shops, or one per shop

**The live 855 cannot be the shared shop number.** Our own approval record says it sends only Bookfront's account texts, to people who sign up at bookfront.ca and tick the box, every text starts "Bookfront:", and there are **no texts on behalf of other businesses**. A shop's clients need their own verification, in the shop's name, 3–5 business days (`docs/19-twilio-toll-free-resubmission.md`, approved 2026-11-12). Editing that record puts the sign-up number back into review, and pending toll-free traffic is blocked. Do not edit it.

**Twilio's written rule is "one toll-free per business" for Canadian phones.** Error 30479: "For traffic to Canadian handsets, one Toll-Free number per business qualifies under the Canadian Code of Conduct." A cause of rejection is "more than one Toll-Free number for the business" on Canadian traffic, and another is filing the verification **as the software company instead of the business the person opted in to**. The fix Twilio prints: file the end business, and file as yourself "only when you manage the opt-in flow and you are the sole creator of the message content." The ISV help page says the same exception, and calls it rare: the platform is the end business when it controls the wording through templates and collects the opt-in itself ([Toll-Free Verification for ISVs](https://help.twilio.com/articles/13263383206299-Toll-Free-Verification-for-ISVs), indexed 2026-09-28; the help page shell did not return the article body on 2026-11-26, so this quote is from the indexed article). Error 30506 rejects an opt-in that shows the software brand instead of the business the person thinks they joined.

That exception is the path we fit, if we actually brand the text as Bookfront:

`Bookfront for Royal Fades: booked Tue 3 pm. Change: <link>. Reply STOP to stop Bookfront texts.`

We write the template. The booking form is ours. The sender the person sees is Bookfront, and the shop is named in the sentence. One verification, one number, every shop. A second Bookfront toll-free needs a sentence of justification (30479): the 855 is locked to sign-up texts and must not carry this traffic. Put that in the form's additional-information box.

If the reviewer says the barber is the end business, the fallback is one toll-free **in that shop's legal name**, started the day they pay. Same 3–5 days. About C$3 a month extra. Collect the shop's legal name, address, website (the site we just built) and, where they have one, the CRA business number. Twilio's comparison article says a business registration number is required except for a sole proprietorship. Do not start those forms before the shared number is rejected.

**STOP.** On a toll-free, the carrier blocks the handset for **that number**, not for one shop. Twilio quotes the auto-reply: "You replied with the word stop which blocks all texts sent from this number." ([toll-free STOP](https://help.twilio.com/articles/360058144374-Opt-out-keyword-handling-SMS-STOP-Filtering-for-Toll-Free-SMS), opened 2026-11-26). One STOP stops Royal Fades and every other shop on that number. At 3 shops, and even at 50 Alberta shops, the same person booking two of our shops is uncommon. Say "Bookfront" in the STOP line so it is honest. "C" to confirm is our own keyword: match it to that phone's next visit, and if two shops match, ask which one. CASL still wants the shop identified and a working unsubscribe. A confirmation of a booking the person just made can go without a fresh marketing consent ([CASL s.6(6)](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/section-6.html)); an offer or "book again" cannot. Keep the unticked box on the booking form.

**Deliverability.** One verified toll-free, one brand (Bookfront), transactional wording, a real link to our own domain. That is the pattern carriers already approved for the 855. A text that pretends to be fifty different shops from one number is the pattern that gets filtered. A local number with no 10DLC is the pattern Twilio says Canadian carriers filter. The shared Bookfront toll-free is the better of the two.

**Voice is separate.** The AI receptionist still needs its own phone line per shop. People dial the shop. This texting number is not that line.

## Vendors

All figures opened 2026-11-26 unless a page date is given. "All-in" means Twilio's or the vendor's per-text fee **plus** the carrier fee where the page lists one. Our texts are one segment if we stay under 160 characters.

| Vendor | Number / month | Text, Canada, outbound | Verification | Two-way | Verdict |
| --- | --- | --- | --- | --- | --- |
| **Twilio** (already in use) | Toll-free **US$2.15**. Local **US$1.15**. | **US$0.0083** plus carrier: Bell **US$0.0087**, Rogers **US$0.0084**, Telus **US$0.0073**, others **US$0.0064**. All-in about **US$0.015 to US$0.017** (**C$0.021 to C$0.024**). | Toll-free, about 3–5 business days. Unverified numbers blocked. | Yes. STOP is enforced by the carrier on toll-free. | **Use this.** |
| **VoIP.ms** (demo only) | Local "from US$0.85" on the wiki service-cost page; the rates page also says from **US$1.10**. | **US$0.0075** each way (wiki and rates page). No separate carrier fee on those pages. About **C$0.011**. | Toll-free SMS "requires separate verification" (their FAQ, prior note 2026-11-24). | Yes, to US and Canadian 10-digit numbers. | **Not for paying shops.** API limit **100 SMS a day**. They may disable an account that shows automation or bulk ([SMS wiki](https://wiki.voip.ms/article/SMS), opened 2026-11-26). The Extra Services page did not return body text this pass. D-008 stays open. |
| **Telnyx** | Toll-free and local **from US$1**. | Toll-free page: **US$0.0055** a part "plus carrier". A second price file lists Canada SMS usage **US$0.0025** plus a Bell toll-free carrier fee of **US$0.0091**. All-in is **not one number**. Marked unverified until an invoice adds them. | "Normally 5 business days or less." Canadian toll-free numbers: they also require a **double opt-in** (the person must reply yes). | Yes. | Same wait as Twilio, plus a double opt-in we do not have, plus a new API. **Walk away.** |
| **Plivo** | Local **US$0.75**, toll-free **US$1**. | Long code **US$0.0077**, toll-free **US$0.0079**, plus carrier (Bell long-code and toll-free outbound **US$0.0088** on their Canada table). All-in about **US$0.017**. | Same toll-free verification industry-wide. Their page does not state a review time. A US$1,000 monthly minimum appears on third-party pages only. **Unverified.** Not on the Canada price page this pass. | Yes, per their product. | About the same all-in as Twilio. **Walk away** (new integration). |
| **Vonage** | Not published on a page this pass. | Canada per-text price **not found** on an official page this pass. | Toll-free: "pre-approved, available immediately" or "customer owned, 3–7 business days". Short code **6–8 weeks**. | Yes. Alphanumeric **not supported**. Local number to the US needs 10DLC. | Rules match Twilio. Price unknown. **Walk away.** |
| **Sinch** | Not confirmed this pass. | Canada per-text price **not found** on an official page this pass. Third-party US figures are not used. | Not opened. | Their product pages say two-way. | **Unverified. Walk away.** |
| **Bandwidth** | "On request" in third-party US comparisons. | Canada price **not published** on a page this pass. | Not opened. | Not confirmed for our use. | **Unverified. Walk away.** |
| **Amazon End User Messaging** | US toll-free **US$2/month**. They say SMS-enabled toll-free is sold as a **US** number. A 4 Nov 2025 post says that US toll-free can text Canada, two-way only for US and Canada. | To Canada via toll-free: **US$0.00581** message fee + **US$0.00705** carrier fee = **US$0.01286** (**C$0.018**). | Still a toll-free verification. Canada short code: **US$3,000** + **US$995/month**, **16 weeks**. Sender ID: **no** in Canada. | Yes, US and Canada, on that toll-free. | Cheaper on paper. A second platform, and downstream sender replacement is documented. **Walk away** until volume makes the cent matter. |
| **Swift SMS Gateway** (Barrie, Ontario) | Their pricing page says a dedicated long code on Small Biz "starting at $25/month" including 1,500 texts. An older Small Biz page on the same company lists US$35 / US$70 / US$130. **The two pages disagree. Unverified which is current.** | "1 cent or less" in Canada and the US, on the pricing page. Carrier surcharges discussed separately on their blog. | Not stated as a toll-free verification timeline. They say they are a CWTA member (older page). | They advertise text-back on a 10-digit number. | Canadian company, unclear 2026 price, same long-code filtering problem. **Walk away.** |
| **Voxtelesys** | Local or toll-free **US$1**, plus **US$1** to enable SMS. | **US$0.01** a segment each way, on their pricing page. | Their tutorial: toll-free SMS is blocked until verification. | Implied by the product. | The pricing page does not say Canada. **Canada coverage unverified. Walk away.** |

## What this does to the 500 texts we include

Nothing on the price the customer pays. `lib/pricing.ts` still includes 500 texts and sells 100 more for C$5. That comment says our cost is about **C$0.017** a segment. That figure matches Twilio's **US$0.0083** base, not the base **plus** the Canadian carrier fee. All-in to Bell is about **C$0.024**. Five hundred texts is about **C$10.50 to C$12**, plus C$3.06 for the one shared number. The C$5 pack is C$0.05 a text, still above C$0.024. No change to the 500, the pack, or the $130 plan. A later one-line comment fix in `lib/pricing.ts` can record the all-in cost. Not done in this run.

## What the owner does (one sitting, after the first booking client pays)

1. In the existing Twilio account, buy one new toll-free. Do not open the 855 verification.
2. Submit toll-free verification for the new number. Legal name Tru Agentic AI Inc., doing business as Bookfront, same CRA number already on file. Use case: account notifications. Sample: `Bookfront for Royal Fades: booked Tue 3 pm. Change: https://bookfront.ca/m/abc. Reply STOP to stop Bookfront texts.` Opt-in: a screenshot of our booking form, box unticked, naming Bookfront. In the extra-information box: the 855 stays on sign-up texts only, so this second number is the booking number.
3. Leave it until the status is Approved (about 3–5 business days). Email covers those days.
4. Then point shop booking texts at that number. The 855 stays on sign-up texts only.
5. Do not email VoIP.ms again for this. D-008 stays as it is until they reply on their own.

## Sources

Opened 2026-11-26 unless the page prints its own date.

- Twilio, [Canada SMS guidelines](https://www.twilio.com/en-us/guidelines/ca/sms). A2P filtering; alphanumeric not supported; short-code provisioning 12–16 weeks; long code and short code sender preserved.
- Twilio, [Canada SMS pricing](https://www.twilio.com/en-us/sms/pricing/ca). "Pricing current as of November 2026." US$0.0083, carrier table, US$2.15 toll-free, US$1.15 local, US$1,000 short code.
- Twilio, [error 30479](https://www.twilio.com/docs/api/errors/30479). Updated 2026-04-10. One toll-free per business for Canadian handsets; unverified blocked since 2024-01-31.
- Twilio, [error 30474](https://www.twilio.com/docs/api/errors/30474). ISV filed instead of the end business.
- Twilio, [error 30506](https://www.twilio.com/docs/api/errors/30506). Opt-in must show the end business.
- Twilio help, [Toll-Free Verification for ISVs](https://help.twilio.com/articles/13263383206299-Toll-Free-Verification-for-ISVs). Indexed 2026-09-28. Rare exception when the platform writes the content and collects the opt-in.
- Twilio help, [toll-free verification processing](https://support.twilio.com/hc/en-us/articles/5377174717595-Toll-Free-Message-Verification-for-US-Canada). About 3–5 business days; pending traffic blocked.
- Twilio help, [long code vs toll-free vs short code](https://help.twilio.com/articles/360038173654-What-are-the-differences-between-long-codes-A2P-10DLC-short-codes-and-Toll-Free-numbers-for-messaging-to-US-Canada). Updated 2026-11-17.
- Twilio help, [Sticky Sender](https://help.twilio.com/articles/223181288-What-is-Sticky-Sender-and-how-does-it-work-).
- Twilio help, [toll-free STOP](https://help.twilio.com/articles/360058144374-Opt-out-keyword-handling-SMS-STOP-Filtering-for-Toll-Free-SMS).
- Twilio docs, [alphanumeric senders](https://www.twilio.com/docs/numbers-and-senders/alphanumeric-senders). Not in the US or Canada.
- txt.ca, [Apply for a short code](https://www.txt.ca/en/apply-for-a-short-code/). FAQ figures C$1,500 deposit and C$350/month, from the indexed page. Body not returned by the fetch.
- Canadian Common Short Code Application Guidelines, version 3.9, November 2021. CAN$1,500 and CAN$350. PDF on txt.ca.
- Bank of Canada, [daily exchange rates](https://www.bankofcanada.ca/rates/exchange/daily-exchange-rates/). USD/CAD 1.4243 on 2026-11-26.
- VoIP.ms, [SMS wiki](https://wiki.voip.ms/article/SMS). 100 a day via the API; automation may be disabled; US$0.0075.
- VoIP.ms, [rates](https://voip.ms/rates). SMS US$0.0075; numbers from US$1.10 on that page.
- Telnyx, [toll-free pricing](https://telnyx.com/pricing/toll-free) and [numbers](https://telnyx.com/pricing/numbers). US$1 and US$0.0055. [Verification guide](https://support.telnyx.com/en/articles/10729979-toll-free-verification-request-guide): about 5 business days; Canadian toll-free double opt-in.
- Plivo, [Canada SMS pricing](https://www.plivo.com/sms/pricing/ca/). US$0.0077 / US$0.0079 plus the carrier table.
- Vonage API support, [Canada SMS](https://api.support.vonage.com/hc/en-us/articles/204024183-Canada-SMS-Features-and-Restrictions). 23 September 2025.
- Amazon, [End User Messaging pricing](https://aws.amazon.com/end-user-messaging/pricing/). Canada via toll-free US$0.00581 + US$0.00705. Canada short code US$3,000 + US$995, 16 weeks.
- Amazon docs, [choosing a number type](https://docs.aws.amazon.com/end-user-messaging/latest/userguide/nx-features-phone-numbers-types.html) and [countries](https://docs.aws.amazon.com/sms-voice/latest/userguide/phone-numbers-sms-by-country.html). Sender ID not supported in Canada. Downstream replacement, note 10.
- Swift SMS Gateway, [pricing](http://www.smsgateway.ca/pricing.aspx) and [Small Biz](https://secure.smsgateway.ca/smallbusinesssms/). Prices disagree. Unverified.
- Voxtelesys, [pricing](https://voxtelesys.com/pricing) and [toll-free verification tutorial](https://voxtelesys.com/tutorial/voxtelesys-portal-toll-free-sms-verification). Updated 2025-04-08.
- Bookfront, `docs/19-twilio-toll-free-resubmission.md`. What the 855 is allowed to send.
- CASL section 6, [Justice Laws](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/section-6.html).
