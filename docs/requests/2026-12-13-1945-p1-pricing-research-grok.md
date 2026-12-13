# P1 · Research: are we too expensive? (booking system + website hosting) — Grok, docs only
- From: owner (terminal, 2026-12-13): "What I need to know is if we are charging a lot again, and if we should revisit the pricing on the booking system. Let's do a study on that, and then you can recommend whatever changes we should be making." Also: Vercel (Pro $20/mo?) vs Cloudflare Pages free plan for one-page client sites; study https://royalbarberchestermere.vercel.app/ (a competitor-built barber site, Calgary area, books via setmore.com).
- Owner facts to check: Setmore free plan up to 4 users; Pro $12 USD/user/month monthly, $5 USD/user/month billed yearly, incl. 500 SMS (owner read this on Setmore's pricing page).

## Write ONE file: docs/research/2026-12-13-pricing-booking-vs-setmore.md (docs only, no code)
Sections, each with source links and the date checked; say "not found" rather than guess:
1. Booking tools for small Alberta shops (barbers, salons, nails, spas): Setmore, Square Appointments, Fresha, Booksy, Vagaro, GlossGenius, Acuity, Cal.com. For each: free plan limits, paid price per user/month (monthly vs yearly), SMS included and extra SMS price, Canada availability, branding removal, payments. One table.
2. Our current offer (read lib/pricing.ts and /pricing): Booking only $500 setup + $80/mo (internal), Website + Booking $1,000 + $130/mo, per extra staff fee, 500 texts. New owner decision: Website $400 setup + $40/mo; Booking setup $400; 10% extra off when 2+ products are combined (stacks on the 50%/60% Christmas codes). Booking monthly fee is NOT decided: that is what this research is for.
3. What we give that Setmore-type tools don't (done-for-you setup, custom design, local support, texts from the shop's own number, AI receptionist link, edits) and what they give that we don't. Honest.
4. Hosting: Vercel Hobby vs Pro (is Hobby allowed for commercial client sites? price, limits), Cloudflare Pages free (limits: builds/month, bandwidth, custom domains, commercial use), Netlify free. Our cost per client site on each. Note: we self-host on our own VPS today; say whether that is cheaper per site.
5. The Royal Barber site: 5-8 bullet notes on design (layout, colours, sections, booking button flow) we could learn from. Do not copy text or images.
6. Recommendation: a Booking-only monthly price (and per-staff price) with 2-3 options (A/B/C) and the trade-offs, plus whether $40/mo website is right. Plain words, short.
7. Legal note: suggest plain-English wording for our Terms: "We choose the hosting and software providers for your website and booking system unless you ask for a specific one in writing; we may change providers without changing what you get." Flag that a lawyer should check it.

## Rules
- Docs only. Do not change code or prices. Cite sources. Keep it under 2 pages.

## Result
- Wrote `docs/research/2026-12-13-pricing-booking-vs-setmore.md`. Logged D-031 (open) in `docs/DECISIONS.md`. Pointed WEB-096 at it. No code and no price change.
- Checked by reading the vendor pages on 13 Dec 2026 (Setmore, Square Canada, Fresha, Booksy, Vagaro, GlossGenius, Acuity, Cal.com, Vercel, Cloudflare, Netlify) and by opening the Royal Barber site and its Setmore tab. Fresha's live page came back in Brazilian reais, so Canada CAD is marked not found today. Acuity's dollar amounts did not render. Lint and tests were not run: no code changed.
- Left: the owner answers D-031. Then, and only then, someone puts the chosen booking monthly fee into `lib/pricing.ts`. Do not do that until WEB-089 can save a booking. A lawyer should read the Terms sentence before it is published.
