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
- [x] All files above exist; sizes checked (write the pixel sizes in the Result).
- [x] BRAND.md has the Stripe box with hex values and file slots, matching Stripe's current docs (link them).
- [x] preview.png viewed and correct.

## Result

The mark is unchanged. Pixels were recoloured from `public/brand/bookfront-logo-light-bg.png` (the wordmark) and `public/brand/bookfront-icon-512.png` (the icon). `public/brand/` was not written. No app code, no deploy, no Stripe login.

Light lockups: ink `#14110E` for BOOK and the B, wine `#9D3459` for FRONT and the dot. Dark lockups: cream `#F6F0E6` and brass `#C4A265`. Wine on paper is 6.04:1. Brass on paper is 2.13:1, so brass is only used on ink and stone (7.80:1 and 6.55:1).

Sizes were read back from the PNG headers:

| File | Pixels | Bytes |
|---|---|---|
| `media/brand-kit/icon-512.png` | 512×512 | 4,810 |
| `media/brand-kit/icon-512-solid.png` | 512×512 | 6,235 |
| `media/brand-kit/icon-512-on-light.png` | 512×512 | 4,486 |
| `media/brand-kit/icon-512-on-light-solid.png` | 512×512 | 5,799 |
| `media/brand-kit/icon-1024.png` | 1024×1024 | 25,372 |
| `media/brand-kit/icon-1024-solid.png` | 1024×1024 | 37,420 |
| `media/brand-kit/icon-1024-on-light.png` | 1024×1024 | 22,752 |
| `media/brand-kit/icon-1024-on-light-solid.png` | 1024×1024 | 33,232 |
| `media/brand-kit/logo-light-bg.png` | 1600×400 | 15,099 |
| `media/brand-kit/logo-dark-bg.png` | 1600×400 | 15,099 |
| `media/brand-kit/stripe-icon.png` | 512×512 | 6,235 |
| `media/brand-kit/stripe-logo.png` | 1422×189 | 13,449 |
| `media/brand-kit/preview.png` | 1200×1308 | 112,073 |
| `media/brand-kit/icon-on-dark.svg` | 512×512 view | 1,273 |
| `media/brand-kit/icon-on-light.svg` | 512×512 view | 1,258 |
| `media/brand-kit/logo-light-bg.svg` | 1600×400 view | 4,590 |
| `media/brand-kit/logo-dark-bg.svg` | 1600×400 view | 4,590 |

How they were checked: each PNG was opened and looked at on paper (`#F6F0E6`), white, ink (`#14110E`), and stone (`#2A2118`). The word reads BOOKFRONT. The B keeps its slanted stem, both counters, and the dot. The SVG traces were opened the same way and match. `preview.png` was viewed at 1200×1308: lockups on those four grounds, eight swatches with the hex values above. Stripe limits were taken from <https://docs.stripe.com/get-started/account/branding> (JPG or PNG, at least 128×128, under 512 KB, square icon, wide logo). Both Stripe files pass. The paste-in values and the live and test links are in `media/brand-kit/BRAND.md`.

WEB-076 is in Review on `docs/BOARD.md`.

Left: the owner uploads the kit in Stripe live and test. The site still serves `public/brand/` until a later card. Notion sync skipped: Notion tools were not signed in.

Checks: `npm run lint` clean, `npm run typecheck` clean, `npm test` 377/377. No application files changed.

Append `## Result` with paths and how each was checked.
