# Pricing page overhaul, colours, Custom AI Receptionist, contact fixes (task breakdown)
- From: owner via terminal, 2026-11-24 (dictated). Full original message is in the HQ session; HQ's restatement below is the brief for every engine.

## What HQ understood (the brief)
1. **One pricing page.** Remove prices from every other page (Home, Services, AI receptionist, etc.); those pages may only say "from $X/mo with CHRISTMAS" and link to /pricing.
   /pricing becomes a **3-column comparison table** (vertical plan columns with space between, like Google One / Google AI plans), with the existing **order window on the right**.
   Columns: **Business Website** · **Business Website + Text Reminders** (the Online Booking plan) · **Custom AI Receptionist**.
   Rows (labels on the left): One-time setup · Monthly fee · Text messages (Website: ✗; Website + texts: 500 included, +300 per extra team member; Custom AI: 500 included) · AI minutes (✗, ✗, "200 included, +100 bonus with the promotion").
   Show regular prices, struck through, with the CHRISTMAS price (60% off, pay 12 months up front).
   Policy line: cancel anytime; full refund within 7 days; after that a prorated refund to the day (e.g. cancel on day 12 of month 3: pay to that day, the rest of the prepaid year is refunded). The setup fee is not refunded after 7 days.
   The coupon applies to setup and monthly fees only, **never to add-on packs** (flat prices).
   Add-on packs, inside the table: texts $5 per 100; minutes **$29 per 100** (replaces 500 for $149; pending owner OK).
   Premium AI model, custom agents, animations, hero video, review embeds, anything else: one line, "Custom requests: tell us what you need and we'll quote it", with Contact us and the phone number. Remove all other extras and fluff (Google reviews / live reviews embed lines, extra-cost lists).
   Currency: one clear "All prices in CAD" note (e.g. top right of the table), not next to every figure.
2. **Rename** "AI receptionist" → **"Custom AI Receptionist"** everywhere customers read (EN/FR/ES).
3. **Calls at once:** say it on **one page only** (pricing table or AI page), with consistent wording. Number to confirm (see questions).
4. **/request step 2:** owner dislikes the WEB-041 animation. Replace it with a plain, smooth 3-tile choice (the comparison now lives on /pricing). The animated-website add-on loses its "+$10/mo" and becomes "Available on request; additional charges may apply."
5. **Colours and fonts:** the site feels dull, with low contrast. The owner and his wife like the **Velvet Nails Studio** and **Townhomes** demo palettes. Propose 2–3 palette options (WCAG AA contrast) and a slightly larger base font size, owner picks one, then apply it site-wide. Update Stripe branding after (owner approves).
6. **Contact page:** add the phone **403-713-1007** (VoIP.ms, Red Deer AB; caller ID shows "bookfront ca").
7. **Contact form bug:** "Send message" opens Outlook/Chrome (a `mailto:` in `components/portal/AboutView.tsx`). Make it send directly from the server (same email setup the sign-up webhook uses) and show a "sent" message.
Holds still in force: no live Stripe changes until pricing is final (D-006); no deploy without the owner.
