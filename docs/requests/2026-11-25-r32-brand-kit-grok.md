# Run 32 (Grok): Bookfront brand kit in the new colours, ready for Stripe

- From: owner, 2026-11-25.

## Owner's words (for the record)
> Also, since we have changed colours, Do we need to change the logo/brand on stripe? Please help me generate the new branding kit. Then I will go to Stripe and update the branding logo and colors there.

## What HQ understood
The site moved to new colours (D-009): **light mode C** (warm paper + brass) and **dark mode B** (Townhome stone). Values in `app/globals.css` and `docs/research/2026-11-24-palette-options.md` (dark B: background #14110E, surface #2A2118, text #F6F0E6, brass #C4A265, accent #E8D5B0). Read the actual light-mode C values from `app/globals.css`. The current logo files in `public/brand/` (`bookfront-icon-512.png`, `bookfront-icon-rounded-512.png`, `bookfront-logo-dark.png`, `bookfront-logo-light-bg.png`) may still use the old navy/red. Stripe's checkout, receipts and invoices still show the old brand.

Make a brand kit in `media/brand-kit/`:
1. **Logos** redrawn in the new colours, same shape and wordmark as today (don't redesign the mark): icon square 512 and 1024 PNG (transparent and solid), wordmark logo for light backgrounds and for dark backgrounds (PNG, transparent, at least 1000 px wide), and SVG versions if the source allows.
2. **Stripe-ready files** following Stripe's current branding spec (check Stripe docs: Settings → Branding: icon, logo, brand colour, accent colour, and their size/format limits). Name them `stripe-icon.png`, `stripe-logo.png`.
3. `media/brand-kit/BRAND.md`: colour table (name, hex, where it's used, contrast note), fonts used on the site, logo do's and don'ts (one short list), and a **"Stripe: do this" box**: exact brand colour and accent colour hex to paste, which file goes in which slot, and where in the Stripe dashboard (live and test mode both).
4. A one-page preview `media/brand-kit/preview.png` showing logos on light and dark, plus colour swatches.

## Hard rules
- Keep the current mark and wordmark; only the colours change. Text on colours must pass WCAG AA.
- Don't replace files in `public/brand/` and don't touch app code (the site swap is a later card). Don't deploy. Don't log in to Stripe. Never print secrets.
- Card `WEB-076 [media] Brand kit in new colours + Stripe branding` to Review.

## Done means
- [ ] All files above exist; sizes checked (write the pixel sizes in the Result).
- [ ] BRAND.md has the Stripe box with hex values and file slots, matching Stripe's current docs (link them).
- [ ] preview.png viewed and correct.

Append `## Result` with paths and how each was checked.
