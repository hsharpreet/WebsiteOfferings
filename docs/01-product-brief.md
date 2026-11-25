# 1. Product brief

Bookfront is a done-for-you website factory and digital services marketplace for small service businesses.
A shop owner fills a short intake form, pays setup plus the first month, and gets a polished website
built by Harry. Standard delivery is 5 to 10 business days. Priority build is about 2 business days.

**Problem.** Independent shops juggle Instagram DMs, phone calls and a marketplace app that owns their customers.
Building a Wix or Squarespace site takes a weekend they do not have, and the result still looks DIY.
Hiring an agency is $2,000–$5,000 they do not want to spend.

**Customer.** Owner-operated service businesses with 1-10 staff: barbershops, hair salons, nail studios,
dental practices, auto detailers, and other local service trades. Starting in Calgary, Chestermere and Airdrie.
Buyer and user are the same person, usually on a phone.

**Promise.** Fill a short form, pay setup plus the first month, and get a site that looks custom.
A business website is $500 then $50/mo. Prices for booking and the Custom AI Receptionist are on `/pricing` only (`lib/pricing.ts`). Home says "Websites from $20/mo".

**Long-term.** Same engine, new templates per vertical. Add-on marketplace: AI receptionist, Google Calendar sync,
live chat, deposits, waitlists. Each add-on is a monthly upsell on top of the base subscription.

## Positioning

| Alternative | What the owner gets | Where Bookfront wins |
|---|---|---|
| Wix / Squarespace | Full builder, DIY | Zero learning curve; Harry builds it for you |
| Agency website | Custom build, $2-5K | 95% the quality at 5% the price; booking included |
| Square Appointments | Booking page | A real brand site on the shop's own domain |
| Booksy / Fresha | Marketplace listing | Shop owns its customers; not listed beside competitors |
| AI receptionist tools | Phone answering only | Site + booking + phone in one account |

## Business model

| Item | Price (CAD) |
|---|---|
| Business website | $500 setup, then $50/mo |
| Website with online booking | $1,000 setup, then $130/mo |
| Custom AI Receptionist | $2,000 setup, then $450/mo |
| Extra team member (booking) | $50 setup, then $20/mo |
| Source of truth | `lib/pricing.ts` and `/pricing` |

## Success metrics

| Metric | Target |
|---|---|
| First paying customer | By Nov 27, 2026 |
| Paying shops | 10 by Dec 31, 2026; 50 founding members by Mar 31, 2027 |
| Request → site live | <= 2 business days |
| Client booking flow | < 60 seconds, <= 4 taps |
| Monthly churn after month 2 | < 5% |
| Add-on attach rate (month 3+) | >= 20% |
