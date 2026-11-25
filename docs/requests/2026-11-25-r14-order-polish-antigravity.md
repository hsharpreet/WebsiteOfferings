# Run 14 (Antigravity): /request and /pricing polish from the owner's test-site review

- From: owner via Telegram, 2026-11-25 05:52 UTC (two messages). HQ's clean restatement below. The owner reviews on the TEST site in the morning, then we deploy. Builds on run 10 (3-step /request) and run 9b.

## The owner's feedback, restated
He likes the 3-step checkout and the cleaner pricing. Changes:

### A. Domain (.ca) add-on
1. The domain price can vary and the name may be taken. Change the wording on /request step 1 and /pricing to: **".ca domain: from $5/mo"**, with a grey line: "We check the name is free and confirm the price with you before we register it." (EN/FR/ES).
2. **No CHRISTMAS discount on the domain**: remove the "($2/mo with code)" bracket on /pricing, and stop discounting the domain in `computeQuote` and the Stripe checkout lines (same approach as Priority build in run 9b: `discounted: false`). Update tests. The domain name is already asked after payment on `/onboarding` (run 10); make sure the onboarding field says the same "we'll confirm availability and price" line.

### B. Custom AI Receptionist tile and add-ons
3. **Remove the "Premium AI model" checkbox** from "Add to your order" (it does nothing on the page). Replace it with a short, non-clickable note under the AI add-on / AI tile: "Our Custom AI Receptionist books, moves and cancels appointments and texts confirmations. Need it to do more? Ask about a custom agent: Contact us." Check that nothing sends `ai_premium` to checkout any more (keep the env/price reading harmless).
4. **Re-word tile 3** so it clearly reads as a **booking + text (SMS) system on the phone**: e.g. "Answers your calls, books, moves and cancels appointments, and texts a confirmation and a reminder." 
5. **Remove "24/7", "day and night", "evenings and weekends" wording** across the site (`lib/i18n/intake.ts`, `lib/i18n/pages.ts`, and any others; grep all three languages). Use "on the hours you choose" instead. Examples: "Answers your calls on the hours you choose", "Open on the hours you choose". Don't change the demo shops' own business hours text.

### C. "Need something else?"
6. Rename to **"Special instructions or requests"** (FR/ES equivalents). When ticked, the box placeholder is "Instructions or comments for us". Keep the "Or contact us" link. Same on all three tiles.

### D. Step-change loading (only the steps panel)
7. When the customer arrives on /request (from "Start my order" or a "Start with this plan" link) and on every step change (Next / Back), show a **skeleton of the step panel for about 1.2 s** (grey blocks in the shape of the step, a subtle shimmer), then the step content with the selected plan already shown. **Only the step panel** (the card under the progress bar); the header, photo/background and the right-hand "Your plan" box stay rendered. `prefers-reduced-motion`: no shimmer, a static skeleton for 0.4 s. It must not block the browser's Back button or lose the draft. Not on step 3 → Stripe redirect.

### E. "Your plan" box on step 1 (sidebar)
8. Fonts: today the "Code CHRISTMAS applied −$1,536" line is **bigger** than "Today: setup + 12 months $1,273", so the owner couldn't tell which amount is charged. Make it like **step 3**, which he says is done perfectly: the discount line in the normal size, and the **total (the amount charged today) bigger, between the two divider lines**. Move the discount line up, above the first divider.
9. Order: put the **CHRISTMAS checkbox ("Pay for the year with CHRISTMAS")** **before** the year prices, then the **Year 1** amount, then the **Year 2** line together (no checkbox in between). Make **"30% off"** in the Year 2 line green, like the other discounts.

### F. Home videos (owner approved the dark videos for the test site)
10. Copy `media/home-videos/renders/ai-call.mp4`, `ai-call.jpg`, `demo-sites.mp4`, `demo-sites.jpg` over the files in `public/videos/` (same names). Check `HomeVideos.tsx` still plays them (the size changed from the old files? confirm the aspect ratio and the poster fit, both themes).

## Rules
- Every text change in **EN, FR and ES**.
- `lib/pricing.ts` is the single source of prices. Don't touch live Stripe. Don't deploy.
- Keep the Twilio SMS opt-in box wording and unticked default exactly as is.
- Small steps: write `## Steps` in a spec (`docs/specs/WEB-063-order-polish.md`), tick as you go, add a BOARD card in Review at the end.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Screenshots in `docs/test-reports/2026-11-25-order-polish/`: /request step 1 (website plan with domain ticked, CHRISTMAS on), step 1 with AI tile, the skeleton mid-load, step 3, and /pricing extras, at 1280 and 380 px, light and dark. grep proof that "24/7" and "day and night" are gone from the copy (EN/FR/ES equivalents too: "24 h/24", "24/7", "día y noche", "jour et nuit").

## Done means
Domain "from $5/mo", not discounted, with the availability line; no Premium AI checkbox, the custom-agent note instead; tile 3 reads as booking + texts; no 24/7 wording; "Special instructions or requests"; ~1.2 s skeleton on the step panel only; step-1 sidebar total bigger than the discount, CHRISTMAS checkbox before Year 1/Year 2, "30% off" green; new videos in `public/videos`; all checks and the build pass. Append a `## Result`.
