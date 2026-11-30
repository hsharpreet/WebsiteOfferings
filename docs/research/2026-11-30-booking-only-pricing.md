# Booking only: one price (2026-11-30)

Research only. No sign-up, no code change, no price change. Pages below were read in this session. **CAD** means the page labelled Canadian dollars. A bare **$** means the page did not say CAD or USD. **Estimate** means we did the arithmetic. **Not found** means the page did not show it.

US$1 = **C$1.4247** on 2026-11-27, the latest day on the Bank of Canada table read today ([daily exchange rates](https://www.bankofcanada.ca/rates/exchange/daily-exchange-rates/)). The 30 Nov rate was not on that table.

> **Add Booking only at $500 setup and $80 a month.** With CHRISTMAS, the same 60% rule as every other plan: **$200 setup and $32 a month, $584 paid today** for the setup and 12 months. Year 2, paid up front, is **$56 a month** (30% off). One staff member and 500 texts are included. Extra staff stay +$50 setup and +$20 a month. Leave Custom Website + Booking at $1,000 and $130.
>
> $80 is Custom Website + Booking ($130) minus Custom Website ($50). Setup matches the same way ($1,000 − $500). A shop that buys both from us pays the same as the bundle, so the bundle is not undercut. A shop that already has a site pays for the booking half only.
>
> Do not put this on `/pricing` until a test booking saves (WEB-089 step 4). Do not change the $130 plan (D-016 is already "keep it").

## What we charge today

Read on [bookfront.ca/pricing](https://bookfront.ca/pricing) this session, and in `lib/pricing.ts`. All CAD, before GST.

| Plan | Setup | Monthly | CHRISTMAS, paid today | Year 2, year up front |
|---|---:|---:|---:|---:|
| Custom Website | $500 | $50 | $440 ($200 + 12 × $20) | $35 |
| Custom Website + Booking | $1,000 | $130 | $1,024 ($400 + 12 × $52) | $91 |
| Extra team member (booking) | $50 | $20 | +$116 ($20 + 12 × $8) | $14 |

CHRISTMAS is 60% off setup and the monthly fee, only when the year is paid up front (`launchPrice` keeps 40% of the price). It does not apply to text packs. Without the code: setup plus the first month today, then monthly. Cancel within 7 days for a full refund. After that, cancel anytime; unused prepaid time is refunded and the setup is kept.

There is no Booking only plan. Home does not list this price. Prices stay on `/pricing` only.

## What our booking includes

These are the parts a shop with its own website would be paying for. Sources: live `/pricing`, `lib/pricing.ts`, `docs/22-call-cheat-sheet.md`, `lib/booking/texts.ts`.

- **We set it up.** Services, hours, staff, and the link or embed. The customer has no login. They email us. That is the difference from Booksy or Square, which the shop sets up itself.
- **500 texts a month** on a booking plan, plus **300 for each extra team member**. More texts are **$5 per 100**, never discounted. One text is one segment (160 characters). The messages we send are a confirmation, a change, a cancel, a 24-hour reminder and a 2-hour reminder, in English, French or Spanish, and only if the client opts in.
- **500 texts is about 166 kept appointments** if each one gets the confirmation and both reminders (3 texts). A quieter month costs us less. Past 500, the $5 pack still clears our cost (below).
- **The page is EN, FR and ES.** The shop's own website can stay in whatever language it already uses.
- **Link or embed.** `bookfront.ca/book/<shop>`, or the embed script on their site (`public/embed.js`, WEB-089). A manage link lets the client move or cancel (`/m/<token>`).
- **No marketplace and no commission.** We do not send them strangers and take a cut of the first visit.
- **No card fee from us,** because we do not take the payment. The live pricing page says taking payments or deposits at booking is coming later. A shop that wants deposits still needs Square, Fresha or their own terminal. That is a gap, not a fee we beat them on.

Not included, and not in this price: a website, the Custom AI Receptionist, logo design, ads, or a second language beyond the booking page's three.

## What one shop costs us

Texts are from `docs/research/2026-11-27-sms-senders.md` (Twilio page read 2026-11-26, not re-opened today). All-in to a Canadian phone is about **US$0.015 to US$0.017** a segment (Twilio plus the carrier). At 1.4247 that is **C$0.021 to C$0.024**. The comment in `lib/pricing.ts` still says about C$0.017, which is the Twilio fee before the carrier. Use the all-in figure.

| Cost | Amount | Note |
|---|---|---|
| One text | C$0.021 to C$0.024 | US$0.015–0.017 × 1.4247 |
| One kept appointment (3 texts) | about C$0.06 to C$0.07 | Confirmation + 24 h + 2 h |
| 500 texts, if they use them all | **C$10.69 to C$12.11** | The high case for the margin |
| The shared booking number | C$3.06 a month for every shop together | US$2.15 × 1.4247. At 10 shops that is C$0.31 each |
| Stripe on the monthly fee | 2.9% + $0.30 | Carried from the 2026-11-26 review. Not re-read on Stripe today. On $80 that is $2.62. On $32 it is $1.23 |
| Hosting share | **Not found** as a current VPS invoice | The box is a Hostinger KVM 2 already running the site (`docs/16-deploy.md`). The 2026-11-26 review estimated the whole vendor stack at about C$100 a month. One more shop does not add a server. Count **C$2** as a token share (Estimate), or **C$10** if you split that whole C$100 across 10 shops |
| Calendar seats | C$0 | D-019 is our own booking. No Cal.com seat on this plan |
| Harry's setup time | **Estimate: 2 to 4 hours** | No page design. Real hours are still not logged. At 3 hours, the CHRISTMAS setup ($200) is about $67 an hour |

**Margin on $80**, high text use (all 500), number shared by 10 shops, Stripe, and a C$2 hosting share: about **C$63 left, about 79%**. If the whole C$100 stack is split 10 ways, about **C$55 left, about 69%**. On the CHRISTMAS price of $32, the same high text use leaves about **C$16, about 51%**. A quieter shop at 150 texts leaves about **C$25 of the $32, about 78%**. The $5 pack (C$0.05 a text) stays above our C$0.024 cost.

The price keeps a margin even when the shop uses every included text during the 60% year. A price near Square Plus ($35, or $14 with the same 60% rule) would not: $14 minus C$12 of texts is about $2 before Stripe.

## What the other tools charge

Solo price is one bookable person, month to month, before tax, before card fees and before any marketplace cut. "3 staff" adds only the published per-person fee.

| Tool | Free tier | Paid, solo | 3 staff | Texts | Card or marketplace | Read |
|---|---|---|---|---|---|---|
| **Square Appointments (Canada)** | $0. Unlimited calendars. Text and email **reminders** included. Confirmations are not on Free | Plus **$35/mo** per location. Premium **$85/mo** per location. No per-staff fee | Same $35 or $85. Unlimited staff on every plan | Reminder price: **not found** (included). Confirmation texts start on Plus. Marketing texts need Square Marketing; that price was **not found** on the appointments page | In person 2.5% credit; debit 0.75% + 7¢; online 2.8% + 30¢; keyed 3.3% + 15¢. Same card rates on Free, Plus and Premium | [squareup.com/ca/en/appointments/pricing](https://squareup.com/ca/en/appointments/pricing) |
| **Booksy** | No free plan. 14-day trial (US page) | **$29.99/mo** + tax | **$69.99** ($29.99 + $20 + $20) | US page: confirmations and reminders always free. **2,000 marketing texts** a month included. Canada page did not repeat this | Boost, optional: **30% of a new client's first visit**, max $100, no monthly fee. Cards: 2.69% + $0.30 keyed, 2.49% + $0.10 reader, 2.49% + $0.20 tap | Canada: [booksy.com/biz/en-ca/pricing](https://booksy.com/biz/en-ca/pricing). US: [biz.booksy.com/pricing](https://biz.booksy.com/pricing). Canada page does **not** say CAD. The US page shows the same $29.99 and $20. Canada page: extra staff are charged only through the first 14 |
| **Fresha (Canada)** | No free plan. 7-day trial | **CA$29.95/mo**, 1 person | **CA$59.85** (3 × CA$19.95) | 100 automated texts included (100 per person on Team), then **$0.02**. Marketing texts **$0.08**, no free allowance. The fee rows use "$", not "CA$", on the same page as the CA$ plans | New marketplace client: **20% once, minimum $6**. Returning clients and the shop's own link: no fee. Online 2.79% + $0.20. In person 2.29% + $0.20, plus $0.10 on tap-to-pay | [fresha.com/pricing](https://www.fresha.com/pricing) (Canada prices on the plan rows) |
| **Vagaro (Canada)** | No free plan. Trial exists; length **not found** on the pricing page | **$35/mo**, 1 calendar. The Canada marketing page calls this an exclusive rate for the first 6 months and does **not** show the price after that | **$65** ($35 + $15 + $15). After 7 calendars, more staff are $0 | Appointment reminders are listed as included ("unlimited notifications"). Text **marketing** starts at **$20/mo for 1,000** credits, then $0.030 (Canada column). Currency on that text table is the Canada column; the email table on the same article labels Canada as CAD | Canada cards: **2.65%** dip and tap, **3.4% + 15¢** keyed, plus 10¢ on Interact chip and PIN. Marketplace listing: free (Canada column). Fill My Books: a booking fee, amount **not found** | [vagaro.com/en-ca/pro/pricing](https://www.vagaro.com/en-ca/pro/pricing) and [support article](https://support.vagaro.com/hc/en-us/articles/22781768988187-Vagaro-Plans-Pricing-and-Premium-Features) (body read this session; the search listing date was 27 Oct 2026) |
| **GlossGenius** | No free plan. 14-day trial. **CAD price: not found** | Standard **US$28/mo** or US$24 on the annual bill. Gold **US$56 / US$48**. Platinum **US$168 / US$148** | Gold is a flat price up to 9 staff (US$56). Standard's staff cap was **not stated** as a number | "Unlimited client notifications" on Standard (reminders). Marketing texts: **500** credits on Gold, **2,500** on Platinum. Price past the credits: **not found** | Tap, dip or swipe 2.4% + $0.15. Online invoice 2.9% + $0.30. Card on file, online or keyed 3.4% + $0.15. No marketplace cut found | [glossgenius.com/pricing](https://glossgenius.com/pricing). Page does not say CAD |
| **Setmore** | **$0**, up to 4 users. Email reminders. No SMS | Pro **$12 per user / month**, or **$5 per user** if billed annually | Monthly: **$36**. Annual rate: **$15**. One cell on the same page says "$125 user/month". That fights the $12 line, so it is **unverified** and not used here | Pro: **500 SMS credits per team member** a month. Extra credits "in the app". The extra price: **not found**. Country availability varies. Free plan: no SMS | Deposits on Pro only. Stripe, Square, PayPal, LawPay. Their rates: **not found** on this page. No marketplace cut found | [setmore.com/pricing](https://www.setmore.com/pricing). Page does not say CAD |
| **Calendly** | Free plan exists. Month-to-month price: **not found** (yearly view) | Standard **US$10 per seat / month**, billed yearly | Teams **US$16 per seat**, billed yearly: **US$48** for 3. Round-robin needs Teams | Non-Enterprise: 250 SMS credits per seat a month. A text to **Canada costs 0 credits** (help, 20 Aug 2026). No per-text price found | Not salon payments. Stripe and PayPal connect on Standard. Their rates: **not found** here. No marketplace | [calendly.com/pricing](https://calendly.com/pricing), [SMS credits](https://calendly.com/help/sms-credit-limits) |
| **Acuity (Squarespace)** | No free plan. 7-day trial. Prices are **USD** on the page | Starter **US$20/mo** or US$16 billed yearly. 1 calendar. Email only | Standard **US$34/mo** or US$27 yearly, up to 6 calendars: **US$34** for 3 staff. Premium US$69 / US$55, up to 36 | Text reminders from Standard up. Per-text price: **not found** | Stripe, Square, PayPal, Venmo. Their rates: **not found** on Acuity's page. No marketplace cut found | [acuityscheduling.com/pricing](https://acuityscheduling.com/pricing) |

Square Free is the price a shop will wave at you: **$0 CAD**, unlimited staff, reminders included, and an embed. Plus at **$35 CAD** adds the confirmation text, no-show fees and a waitlist. Booksy and Fresha are about **$30 to $70** for a small team before a marketplace cut. We are not going to win a "cheapest app" comparison at $80, and D-016 already decided not to chase those apps with the $130 plan.

## Why $80, and why it does not eat the bundle

Custom Website is $500 then $50. Custom Website + Booking is $1,000 then $130. The gap is **$500 setup and $80 a month**. That gap is the booking.

| What they buy | Setup | Monthly | CHRISTMAS today | Year 2, year up front |
|---|---:|---:|---:|---:|
| Booking only (this note) | $500 | $80 | $584 | $56 |
| Custom Website, if they also need a site | $500 | $50 | $440 | $35 |
| Those two together | $1,000 | $130 | $1,024 | $91 |
| Custom Website + Booking (the bundle) | $1,000 | $130 | $1,024 | $91 |

The two rows match on purpose. A shop that wants a site and booking pays the same either way, so there is nothing to gain by splitting the order. The bundle stays the one to sell them: one checkout, and two change requests a month on that plan. Booking only includes **one small booking change a month** (hours, services, prices, who works which day), so the bundle is the better support deal when they want the site as well.

A lower monthly price would break that. At $49, Website ($50) plus Booking only ($49) is $99, which is $31 under the $130 plan. At $35, to sit on Square Plus, the CHRISTMAS monthly would be $14, and 500 texts already cost us about $12. That price was rejected.

Extra staff use the booking plan's prices, so a 3-person shop is **$120 a month** ($80 + $20 + $20), CHRISTMAS **$48** ($32 + $8 + $8). That is more than Fresha's CA$59.85, Vagaro's $65 or Booksy's $69.99 sticker. Say so on the call. The reason to pay it is that we set it up, the texts are included, the page is in three languages, and nobody takes 20% or 30% of a new client. It is not a cheaper Booksy.

Who it is for: a shop that **already has a website** (or a page they will link from) and wants `bookfront.ca/book/<shop>` or the embed. Who it is not for: a shop with no site. Quote them Custom Website + Booking.

## The recommendation, in one block

**Booking only. $500 setup. $80 a month. CAD, before GST.**

- CHRISTMAS (same rules, to 31 Dec 2026, first 100 businesses, year paid up front): **$200 setup + $32 a month = $584 today.** From month 13, $80 a month, or **$56** if they renew the year up front.
- Without the code: **$580 today** ($500 + the first month), then $80 a month.
- **Includes:** we set up the booking page, 1 staff member, 500 texts a month, EN/FR/ES, the public link and the embed, the manage link, one small booking change a month, no marketplace fee, no card fee from us.
- **Extra staff:** +$50 setup and +$20 a month each, +300 texts. CHRISTMAS: +$20 and +$8. Year 2 up front: +$14. Cap stays 20 extra, as in `TEAM_MEMBERS`.
- **Extra texts:** $5 per 100. Never discounted.
- **Same refund** as the other plans (7 days full, then unused time back and the setup kept).
- **Not included:** a website, AI minutes, deposits, or a client login.
- **Do not publish it** until WEB-089 saves a real booking. **Do not change** $1,000 + $130.

Open question for the owner: D-021. The price in this note is the recommendation. The decision is whether to add it.
