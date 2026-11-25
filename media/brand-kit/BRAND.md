# Bookfront brand kit

Same mark as `public/brand/`. Only the colours changed, to match the live site (light mode C, dark mode B). The files in `public/brand/` were not replaced. Nothing here has been uploaded to Stripe.

Colours are the tokens in `app/globals.css`. Contrast is WCAG 2.1 relative luminance, counted 2026-11-25. Normal text needs 4.5:1.

## Stripe: do this

Stripe’s branding page is separate for live and test. Upload the files twice.

- Live: <https://dashboard.stripe.com/account/branding>
- Test: <https://dashboard.stripe.com/test/account/branding>

Same screen in the menu: **Settings → Business → Branding**. Turn Test mode off, upload, then turn Test mode on and upload again.

Rules, from [Branding your Stripe account](https://docs.stripe.com/get-started/account/branding) (read 2026-11-25): icon and logo are JPG or PNG, at least 128×128 px, and under 512 KB. The icon is square. The logo is wider than it is tall. Do not upload the SVG files. Stripe does not take SVG.

| Slot | What to paste |
|---|---|
| Icon | `stripe-icon.png` — 512×512 PNG, 6,235 bytes, solid ink square |
| Logo | `stripe-logo.png` — 1422×189 PNG, 13,449 bytes, transparent |
| Brand colour | `#9D3459` |
| Accent colour | `#F6F0E6` |

**Brand colour `#9D3459`** is the wine used for links on the light site. Stripe uses it on receipts, invoices, and the customer portal. White on this wine is 6.84:1. The wine on white is 6.84:1, and on paper is 6.04:1.

**Accent colour `#F6F0E6`** is the paper page. Stripe uses it as the background of emails and of Checkout. Ink on this paper is 16.60:1.

Brass stays in the mark (FRONT on a dark ground, and the dot on the dark icon). Brass on paper is 2.13:1, so it is the wrong value for both of Stripe’s colour fields. White on brass is 2.41:1.

The logo slot gets the light wordmark, because Checkout and the invoice sit on that paper. The icon slot gets the solid ink square, so the mark still shows on a paper email.

Where Stripe uses each setting ([the same doc](https://docs.stripe.com/get-started/account/branding)):

| Setting | Emails | Checkout and Payment Links | Customer portal | Hosted invoice | Invoice PDF |
|---|---|---|---|---|---|
| Icon | Yes | Yes | Yes | Yes | Yes |
| Logo | No | Yes | Yes | No | Yes |
| Brand colour | Yes | No | Yes | Yes | Yes |
| Accent colour | Yes, as the background | Yes | Yes | Yes | No |

If Checkout has its own button colour (Settings → Checkout, a different screen): use `#9D3459` with white type. A brass button needs ink type (`#14110E` on `#C4A265` is 7.80:1). White type on brass fails.

## Colours

| Name | Hex | Where it is used | Contrast |
|---|---|---|---|
| Paper | `#F6F0E6` | Light page (`--night`) | Ink on paper 16.60:1 |
| White | `#FFFFFF` | Light cards (`--surface`) | Ink on white 18.81:1 |
| Ink | `#14110E` | Light text (`--ice`). Dark page (`--night`) | Cream on ink 16.60:1 |
| Stone | `#2A2118` | Dark cards (`--surface`) | Cream on stone 13.94:1 |
| Muted wine | `#6B1834` | Light secondary text (`--chrome`) | 10.26:1 on paper, 11.63:1 on white |
| Wine | `#9D3459` | Light links and focus (`--accent`). FRONT and the dot on light lockups | 6.04:1 on paper, 6.84:1 on white. 2.75:1 on ink, so it stays off dark grounds |
| Button brass | `#D8B678` | Light button face (`--accent-fill`) | Ink label 9.75:1. The face alone is 1.70:1 on paper, so the button keeps its 2 px ink edge |
| Brass | `#C4A265` | Dark buttons and borders (`--accent-fill`). FRONT and the dot on dark lockups | 7.80:1 on ink, 6.55:1 on stone. 2.13:1 on paper |
| Pale brass | `#E8D5B0` | Dark links and accent (`--accent`) | 13.06:1 on ink, 10.97:1 on stone |
| Stone text | `#CBBBA6` | Dark muted text (`--chrome`) | 10.03:1 on ink, 8.42:1 on stone |

## Type

Headings on the site are Unbounded Variable (`--font-display`). Body text is Onest Variable (`--font-body`). The logo is the drawn wordmark. Rebuild it from these files. Do not retype it in a font.

## Logo do's and don'ts

- Use `logo-light-bg.png` and `icon-512-on-light.png` on paper (`#F6F0E6`) and on white.
- Use `logo-dark-bg.png` and `icon-512.png` on ink (`#14110E`) and on stone (`#2A2118`).
- Keep the dot with the B. It is part of the mark, the same dot as the period in BOOKFRONT.
- Leave the clear space that is already in the 1600×400 wordmark files.
- Do not stretch, rotate, outline, recolour, or add a shadow.
- Do not put brass FRONT on paper or white (2.13:1 and 2.41:1).
- Do not put wine FRONT on ink (2.75:1).
- Do not put the cream mark on cream, or the ink mark on ink.
- Do not swap these files into `public/brand/` until the site-swap card. The live site still serves the old files.

## Files

PNG sizes were read back from the file headers. SVG view boxes match the PNG art they were traced from. The trace was checked on paper and on ink: the word reads BOOKFRONT. and the B keeps both counters and the dot.

| File | Pixels | Bytes | Use |
|---|---|---|---|
| `icon-512.png` | 512×512 | 4,810 | Transparent. Cream B, brass dot. Dark backgrounds |
| `icon-512-solid.png` | 512×512 | 6,235 | Solid `#14110E` |
| `icon-512-on-light.png` | 512×512 | 4,486 | Transparent. Ink B, wine dot. Light backgrounds |
| `icon-512-on-light-solid.png` | 512×512 | 5,799 | Solid `#F6F0E6` |
| `icon-1024.png` | 1024×1024 | 25,372 | Same as `icon-512.png` |
| `icon-1024-solid.png` | 1024×1024 | 37,420 | Same as `icon-512-solid.png` |
| `icon-1024-on-light.png` | 1024×1024 | 22,752 | Same as `icon-512-on-light.png` |
| `icon-1024-on-light-solid.png` | 1024×1024 | 33,232 | Same as `icon-512-on-light-solid.png` |
| `icon-on-dark.svg` | 512×512 | 1,273 | Vector of the dark icon |
| `icon-on-light.svg` | 512×512 | 1,258 | Vector of the light icon |
| `logo-light-bg.png` | 1600×400 | 15,099 | Transparent wordmark for light backgrounds |
| `logo-dark-bg.png` | 1600×400 | 15,099 | Transparent wordmark for dark backgrounds |
| `logo-light-bg.svg` | 1600×400 | 4,590 | Vector of the light wordmark |
| `logo-dark-bg.svg` | 1600×400 | 4,590 | Vector of the dark wordmark |
| `stripe-icon.png` | 512×512 | 6,235 | Stripe icon slot |
| `stripe-logo.png` | 1422×189 | 13,449 | Stripe logo slot |
| `preview.png` | 1200×1308 | 112,073 | One-page sheet: lockups on paper, ink, white, and stone, plus swatches |

The wordmark artwork sits inside the 1600×400 canvas from x 126–1479 and y 141–261. `stripe-logo.png` is that artwork with the padding tightened so the Stripe slot is mostly the word. Both Stripe files are under the 512 KB limit.
