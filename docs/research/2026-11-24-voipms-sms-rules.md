# Can VoIP.ms send booking texts for many shops?

_WEB-059, 2026-11-24. Research only. Prices are the providers' published US dollars. Unverified items are marked. Update 2026-11-25: D-008 is decided. The owner emailed VoIP.ms. Do not put a paying shop on VoIP.ms until they reply. The rest of this note is unchanged._

## 1. VoIP.ms rules

The [SMS/MMS wiki](https://wiki.voip.ms/article/SMS-MMS) (approved 30 July 2026) limits the **API to 100 SMS/MMS per day** (a ticket can raise it). It does not say "per number" (unverified: per account or per DID). Quoted: VoIP.ms "reserves the right, at its sole discretion, to limit or disable the SMS/MMS service from any account that may present marketing patterns/automation patterns/bulk sending or receiving."

[Extra Services](https://wiki.voip.ms/article/Extra_Services_Costs) is stricter and still live: "This feature is for regular customer usage. No automation, telemarketing, bulk sending or receiving will be allowed." SMS is **$0.0075** each way. Over 160 characters is MMS at **$0.02**. Public shorteners (bit.ly, tinyurl) "may result in a blocked or undelivered message."

[FAQ](https://wiki.voip.ms/article/FAQ) (approved 22 October 2026): "US and Canadian carriers silently filter unregistered business traffic, messages from unverified toll-free numbers, URL shorteners, and spam-like content. Neither sender nor recipient is notified when a message is dropped." And: "US business SMS on 10-digit numbers requires 10DLC campaign registration. Toll-free SMS requires separate verification" (sms@voip.ms). Most local US and Canadian numbers can text; toll-free needs verification. Extra Services still says toll-free SMS is off. The FAQ is later.

The [10DLC wiki](https://wiki.voip.ms/article/10DLC_Business_Text_Messaging_Regulations_and_Requirements) (US carriers, The Campaign Registry) lists brand **$4.50** and campaign **$15**, each once, then **$2 to $30 per campaign per month**. [News, 31 March 2023](https://voip.ms/company/news/246): business local numbers and toll-free SMS must be registered (messaging@voip.ms).

The FAQ allows resale through its reseller portal, subject to the Terms. Telemarketing needs written OK from sales@voip.ms first. [Terms](https://voip.ms/terms-of-service) section 5 and the [Acceptable Use Policy](https://voip.ms/acceptable-use-policy) did not return clause text (unverified). No wiki line allows texts for other businesses, or a "Bookfront: shop" prefix.

## 2. Canadian carriers, local numbers

No CRTC decision found that creates a Canadian 10DLC registry. Common short codes (5–6 digits) are a CWTA program on the CRTC record ([2022 letter](https://crtc.gc.ca/eng/archive/2022/lt220207.htm)), a different product.

[Twilio's Canada guidelines](https://www.twilio.com/en-us/guidelines/ca/sms): "Twilio recommends sending application-to-person (A2P) traffic over short codes or verified toll-free numbers for optimal delivery results. Canadian mobile carriers enforce strict filtering on A2P messages." [CTIA Messaging Principles](https://www.ctia.org/the-wireless-industry/industry-commitments/messaging-principles-and-best-practices) are a US industry code. No CWTA long-code equivalent was found (unverified as Canadian law).

**Verified toll-free is safer.** [Twilio](https://www.twilio.com/docs/messaging/compliance/toll-free/console-onboarding) blocks unverified toll-free to the US and Canada. A local number is cheaper, and carriers filter unregistered software texts on it. Canada-to-Canada local use waits on a written yes from VoIP.ms. US mobiles need 10DLC.

## 3. CASL

The Act does not say "transactional." [Section 6(6)(b)](https://laws-lois.justice.gc.ca/eng/acts/E-1.6/section-6.html) removes **consent** for a commercial electronic message that **solely** "facilitates, completes or confirms a commercial transaction" the person already agreed to, including with the business on whose behalf it is sent. A confirmation, change, cancellation, or reminder that only states that booking fits. An offer, a review ask, or "book again" needs consent.

Identification and STOP still apply (s.6(2) and s.11: effect within 10 business days, mechanism valid 60 days). A text for a shop must name Bookfront and the shop, plus a mailing address and a phone, email, or web address, in the text or on a free linked page ([SOR/2012-36, s.2](https://laws-lois.justice.gc.ca/eng/regulations/SOR-2012-36/section-2.html)). [CRTC 2012-548](https://crtc.gc.ca/eng/archive/2012/2012-548.htm) accepts reply STOP.

No CRTC page found that names appointment reminders. Keep the unticked consent box on the booking form.

## 4. Recommendation

**One number per shop, only after VoIP.ms writes back** that automated booking texts for other businesses are allowed, with the daily API limit and any 10DLC or toll-free registration. Keep the current 403 number on the demo, under 100 API texts a day (WEB-043).

A shared number is the automation pattern they can shut off. At 300 texts a shop a month that is about 50, 200, and 500 texts a day at 5, 20, and 50 shops, against a cap of 100. One STOP or complaint blocks every shop.

If they agree, prefer a verified toll-free number per shop, otherwise one local SMS number per shop. If they refuse, use **Twilio: one verified toll-free per shop, in that shop's name**. The approved Bookfront toll-free stays on Bookfront's own account texts only ([docs/19](../19-twilio-toll-free-resubmission.md)).

**USD a month, 300 one-part outbound texts per shop (replies extra, same rate). DID $0.85** ([Canada "from"](https://voip.ms/index.php/en/rates/canada); [overview](https://voip.ms/rates) also says from $1.10; the 403 price is unverified). Twilio toll-free is **$2.15** a number ([voice](https://www.twilio.com/en-us/voice/pricing/ca)) plus **$0.0083** a text ([SMS](https://www.twilio.com/en-us/sms/pricing/ca)). Bell's $0.0087 row may be extra (unverified).

| Path | 5 shops | 20 | 50 |
| --- | ---: | ---: | ---: |
| One shared VoIP.ms number | $12 | $46 | $113 |
| One VoIP.ms number per shop | $16 | $62 | $155 |
| Twilio toll-free, one per shop | $23 | $93 | $232 |

10DLC adds $2 to $30 per campaign a month, which can exceed the texts at 50 shops (unverified until quoted). Text cost is small beside a $50 or $130 plan. Owner decision: D-008.
