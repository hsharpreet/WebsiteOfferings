# P19 · AI shown as one price, hero mentions the AI, menu fonts, Pricing as its own menu item
- From: owner (Telegram 14 Dec 17:30 UTC), word for word:
> I am not sure if you're suggesting to merge these two prices together for AI receptionist with booking system because the AI receptionist already have a booking system inside. So are you suggesting that we say the overall setup cost? In this case that would become without the discount $2,000 and monthly fee would be $450. And with discount it's going to become $800 for setup and per month $180, which would give them 300 minutes because there are 100 bonus minutes and then 500 texts a month. If that's the suggestion, I'm okay with that so there is a less of a price breakdown.
> When I land on the homepage, I see a "Build Your Website" button. My wife's comment is that you have to change it with something that talks about AI receptionist at the same time. So my question would be, should we rename this button or add some information or anything that you would suggest?
> Now the menu items, which says Plans and How it Works and Contact Us, they are looking nice and sleek like I said. Can we apply the same fonts on the menu list items like Pricing, Custom AI Receptionist, and Services? And ... maybe we take the Pricing outside the menu item and put it before How it Works.
- Prices DO NOT change (owner: "keep Stripe as is and don't change anything there"). Display only.

## Steps
- [ ] 1. AI shown as ONE price everywhere the customer sees it (pricing page, /ai-receptionist, home AI tile, order page summary, demos): "Custom AI Receptionist $2,000 setup + $450/mo, includes online booking, 300 AI minutes (200 + 100 bonus with a Christmas code) and 500 texts a month". CHRISTMAS50: $1,000 + $225/mo (12 months). CHRISTMAS60: $800 setup + $180/mo for 12 months paid up front ($2,960). Same for the AI part in a combo ($1,300 + $360, one line). No separate "Phone bookings with text confirmations $500 + $50" line in the UI. Checkout/Stripe line items unchanged (lib/checkout.ts untouched; Stripe can keep 2 lines). EN + FR (+ES).
- [ ] 2. Home hero: headline area mentions the AI: sub-line "Custom websites, online booking and an AI receptionist that answers your phone." Keep the gold "Build your website" button and add a second, outline button "Get an AI receptionist" → /ai-receptionist, same height, side by side on desktop, stacked on phone. EN + FR (+ES).
- [ ] 3. Header: dropdown items (e.g. Custom AI Receptionist, Services) use exactly the same font family, size and weight as the top menu items (Plans, How it works, Contact us). Move Pricing out of the dropdown to its own top-level item: Plans ▾ · Pricing · How it works ▾ · Contact us. Same in the mobile menu. Must still fit at 900 px and up; below that the Menu button as now.
- [ ] 4. Home hero caption under the phone/laptop: the phone shows Royal Fades but the caption says "Demo shop: Paws & Pantry". Make the caption cover both or move it under the laptop only. The green "with CHRISTMAS50" on the light Website + Booking card is hard to read: use a darker green that passes AA on that background.
- [ ] 5. Tests; tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit / Write only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`.

(Steps 1 to 5 above are all done.)

## Result
Done, not deployed. Prices and Stripe untouched (lib/checkout.ts and lib/pricing.ts unchanged).
- Step 1: order summary and review/pay now fold the "Phone bookings" lines into one Custom AI Receptionist line ($2,000 + $450/mo; combo $1,300 + $360): `components/intake/IntakeForm.tsx` (`foldAiBooking`). Home AI tile bullet and intake bullets now say "Online booking, 300 AI minutes and 500 texts a month included" (`lib/i18n/pages.ts`, `lib/i18n/intake.ts`, EN + FR; ES strings there are still English placeholders). Pricing page and /ai-receptionist already showed one tile price.
- Step 2: hero sub-line mentions the AI; second outline button "Get an AI receptionist" to /ai-receptionist, stacked under 600 px (`HomeView.tsx`, `home.css`).
- Step 3: Pricing is its own top-level item (desktop and phone menu); dropdown items use `font: inherit` to match the top menu (`PortalNav.tsx`, `base.css`); nav gap tightened for 900 px.
- Step 4: caption names both demo shops; code-tag green darkened to #14532d.
- Step 5: tsc clean, lint 0 errors, vitest 1335 + 4 new (`tests/unit/p19-hero-nav.test.ts`) pass, build ok.
- Left: not checked visually at 900 px or 380 px (no browser run). `legal.ts` and `demos-p10.ts` still say "Phone bookings" (legal wording matches the Stripe line items; left on purpose). ES translations needed.
