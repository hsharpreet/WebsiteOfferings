# Run 4 (Claude): WEB-050, WEB-049, WEB-051, WEB-056, WEB-057, WEB-055
Brief and owner answers: `docs/requests/2026-11-24-pricing-and-site-overhaul.md` (the "Owner answers" section overrides).
Research to use: `docs/research/2026-11-24-pricing-checkout-research.md` (if missing, use good judgement).
Use the team (frontend-dev, backend-dev, qa-tester) per CLAUDE.md. Write the steps into `docs/specs/WEB-049-pricing-page.md` and tick them as you go.

- **WEB-050 (first):** in `lib/pricing.ts`:
  - minute pack: 100 minutes for $29 (replaces 500 for $149; drop the per-minute overage text); text pack: 100 for $5;
  - CHRISTMAS applies to setup + monthly only, never to packs;
  - AI tile $2,000 / $450 with texts and booking included;
  - Premium model and custom agents: no price, "custom pricing".
  - Terms (EN/FR/ES): full refund incl. setup within 7 days; after that, cancel anytime, charged to the cancel day, unused prepaid time refunded, setup kept. Replace "a prepaid year runs to its end" everywhere.
  - Update tests. **No live Stripe** (HQ does that with the owner after). In the Result, list exactly which Stripe prices must be created or archived.
- **WEB-049:** new /pricing with 3 plan columns (Business Website · Business Website + Text Reminders · Custom AI Receptionist), spaced apart, with one column highlighted. Rows:
  - One-time setup; Monthly fee.
  - Text messages: ✗ / "500 included, +300 per extra team member" / "500 included".
  - AI minutes: ✗ / ✗ / "200 included **+100 bonus** with CHRISTMAS".
  - "5 calls at once", AI only. This must be the only place on the site that says it.
  - Regular price struck through, next to the CHRISTMAS price.
  - A highlighted **"No lock-in: cancel anytime, prorated refund"** line.
  - Add-on packs (flat prices; the coupon doesn't apply).
  - "Custom requests (premium AI, custom agents, animations, video, anything else): contact us for custom pricing", with Contact us and 403-713-1007.
  - An "All prices in CAD" note, top right.
  - The existing order window on the right. On phones, columns stack or swipe and stay readable at 380 px.
  - Remove prices and extras lists (Google reviews, live reviews embed, extra minutes, etc.) from **every other page**. Home keeps only "Websites from $20/mo"; other pages link to /pricing.
- **WEB-051:** /request step 2 becomes plain 3 tiles with a simple selected state. Remove the WEB-041 stage/FLIP animation code. Animated add-on: no price, "Available on request; additional charges may apply."
- **WEB-056:** /leads gets a **"Pricing table"** tab that renders the same table component.
- **WEB-057:** rewrite /leads "What to say" into short, call-friendly lines (about 12 words max each, bullets, the price in one line). EN first.
- **WEB-055:** on /demos, move the "Booking texts + AI receptionist, try the live demo" group to the top.

Lint, typecheck, tests, and a Playwright check at 1280 and 380 px if the browser is allowed. Don't deploy.
