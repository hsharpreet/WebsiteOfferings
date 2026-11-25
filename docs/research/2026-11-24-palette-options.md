# Bookfront colour and type options

_WEB-052, 2026-11-24. Proposal only. No app code, CSS, or components were changed._

Reply **D-009: A**, **B**, or **C**. The preview is `docs/research/palette-preview/index.html` (open the file in a browser; nothing to install or build).

## Recommendation

**C. Warm paper and brass.**

The note on the live site was that it feels dull and heavy: night navy and pole red, with cards that barely lift off the page. C keeps the page light, using the cream already inside the Townhomes demo, a brass button from that demo, and rose text from Velvet Nails. It does not turn Bookfront into a nail salon (A) and it does not stay a dark site (B).

Every text pair below is at least **6.04:1**. Every button label is at least **6.84:1**. UI edges are at least **3.94:1**. The bar used here is WCAG 2.1 AA: **4.5:1** for normal text, **3:1** for large text and for a control’s edge.

## Where the colours come from

| Demo | What they liked | Where it lives |
|---|---|---|
| Velvet Nails Studio | Blush page, wine ink, rose button, amber | `app/globals.css` `.theme-nail`; `components/site/NailDripScene.tsx` |
| Townhomes | Stone page, cream type, brass | `app/globals.css` `.theme-realty`; `components/site/TownhomeTiles.tsx` (`BRASS`) |

`components/portal/DemosView.tsx` only points at photos (`/portal/nails.jpg` for Velvet). It has no palette of its own.

Today’s Bookfront chrome (`app/globals.css` `:root`) is `--night: #0C1422`, `--ice: #EEF2F8`, `--chrome: #AEB8C8`, `--accent-fill: #DC2F42`, body `font-size: 1rem` (16px).

## How the ratios were counted

WCAG 2.1 relative luminance, sRGB, rounded to two decimals. Normal text needs 4.5:1 (body, muted, links, button labels at 17px). Large text (24px regular, or about 18.7px bold) and UI edges need 3:1. Button labels here are 17px, so they are held to 4.5:1.

## What is true of the live site

The live tokens already pass AA. They still look heavy.

| Pair | Colours | Ratio |
|---|---|---|
| Body text | `#EEF2F8` on `#0C1422` | 16.41:1 |
| Muted text | `#AEB8C8` on `#0C1422` | 9.21:1 |
| Button label | `#FFFFFF` on `#DC2F42` | 4.64:1 |
| Red as text | `#FF4D5E` on `#0C1422` | 5.69:1 |

Cards use `--frost: rgba(255, 255, 255, 0.065)`, so a panel is almost the same colour as the navy behind it. That is the low-contrast look, not a failed text ratio. The button is the weakest pair on the site (4.64:1).

Do not carry these demo colours over as text: the gold bead `#C9892D` is **2.82:1** on Velvet’s cream `#FFF8F9` and **2.96:1** on white. Townhome brass `#D8B678` is **1.70:1** on Townhome cream `#F6F0E6`, so on a light page it can be a button face only when a dark edge draws the control.

## A. Velvet paper

The nail demo, as a light Bookfront. Warm, and clearly one trade’s palette.

| Role | Hex | Taken from |
|---|---|---|
| Background | `#FFF8F9` | `.theme-nail` `--night` |
| Surface | `#FFFFFF` | Solid card. Nail frost is white at 93%. |
| Text | `#3B0618` | `NailDripScene.tsx` headline |
| Muted text | `#6B1834` | `NailDripScene.tsx` body |
| Primary / CTA | `#9D3459` fill, `#FFFFFF` label | `--pole-red-strong`, `--on-accent` |
| Accent | `#B45309` | `--pole-blue` (the amber) |
| Border | `#9F1239` | `--chrome` |

| Pair | Ratio | AA |
|---|---|---|
| Text on background | 16.36:1 | Pass |
| Text on surface | 17.14:1 | Pass |
| Muted on background | 11.10:1 | Pass |
| Muted on surface | 11.63:1 | Pass |
| Button label `#FFFFFF` on `#9D3459` | 6.84:1 | Pass |
| Button against background | 6.53:1 | Pass |
| Button against surface | 6.84:1 | Pass |
| Accent `#B45309` on background | 4.79:1 | Pass |
| Accent `#B45309` on surface | 5.02:1 | Pass |
| Border `#9F1239` on background | 7.65:1 | Pass |
| Border `#9F1239` on surface | 8.02:1 | Pass |
| Focus ring `#9D3459` on background | 6.53:1 | Pass |

The amber is the closest text pair (4.79:1). Keep it on `#FFF8F9` or white. On the deeper blush `#FFF0F4` it is 4.55:1, still a pass, with almost no room. The brighter demo rose `#B44069` also passes as a button (white label 5.42:1, button against the page 5.17:1). `#9D3459` is the one in the preview because it sits further above the line.

## B. Townhome stone

The townhome demo, kept dark, with solid cards instead of faint glass. Right if the site should stay dark.

| Role | Hex | Taken from |
|---|---|---|
| Background | `#14110E` | `.theme-realty` `--night` |
| Surface | `#2A2118` | `.theme-realty` `--backdrop-mid` |
| Text | `#F6F0E6` | `--ice` |
| Muted text | `#CBBBA6` | `--chrome` |
| Primary / CTA | `#C4A265` fill, `#14110E` label | `--pole-red`, `--on-accent` |
| Accent | `#E8D5B0` | `--lamp` |
| Border | `#C4A265` | Same brass, solid. The demo draws it at 38% opacity, which is too faint to be the edge of a control. |

| Pair | Ratio | AA |
|---|---|---|
| Text on background | 16.60:1 | Pass |
| Text on surface | 13.94:1 | Pass |
| Muted on background | 10.03:1 | Pass |
| Muted on surface | 8.42:1 | Pass |
| Button label `#14110E` on `#C4A265` | 7.80:1 | Pass |
| Button against background | 7.80:1 | Pass |
| Button against surface | 6.55:1 | Pass |
| Accent `#E8D5B0` on background | 13.06:1 | Pass |
| Accent `#E8D5B0` on surface | 10.97:1 | Pass |
| Border `#C4A265` on background | 7.80:1 | Pass |
| Border `#C4A265` on surface | 6.55:1 | Pass |
| Focus ring `#E8D5B0` on background | 13.06:1 | Pass |

Scene brass `#D8B678` also passes as text here (9.75:1 on the page, 8.19:1 on the card). It fails as text on a light page. See C.

## C. Warm paper and brass (recommended)

Townhome cream as the page, Townhome brass as the button, Velvet wine as the secondary text and the card line.

| Role | Hex | Taken from |
|---|---|---|
| Background | `#F6F0E6` | `.theme-realty` `--ice` (the cream, used as the page) |
| Surface | `#FFFFFF` | Card |
| Text | `#14110E` | `.theme-realty` `--night` |
| Muted text | `#6B1834` | `NailDripScene.tsx` body |
| Primary / CTA | `#D8B678` fill, `#14110E` label, **2px `#14110E` edge** | `TownhomeTiles.tsx` `BRASS`, townhome ink |
| Accent | `#9D3459` | `.theme-nail` `--pole-red-strong` (links and the focus ring) |
| Border | `#9F1239` | `.theme-nail` `--chrome` |

The brass face by itself is **1.70:1** on this cream, so it fails as a button edge. The 2px ink edge is the UI boundary (16.60:1 against the page, 9.75:1 against the brass). Leave the edge on.

| Pair | Ratio | AA |
|---|---|---|
| Text on background | 16.60:1 | Pass |
| Text on surface | 18.81:1 | Pass |
| Muted on background | 10.26:1 | Pass |
| Muted on surface | 11.63:1 | Pass |
| Button label `#14110E` on `#D8B678` | 9.75:1 | Pass |
| Button edge `#14110E` against the page | 16.60:1 | Pass |
| Button edge against the brass fill | 9.75:1 | Pass |
| Accent `#9D3459` on background | 6.04:1 | Pass |
| Accent `#9D3459` on surface | 6.84:1 | Pass |
| Border `#9F1239` on background | 7.07:1 | Pass |
| Border `#9F1239` on surface | 8.02:1 | Pass |
| Focus ring `#9D3459` on background | 6.04:1 | Pass |

Do not put the Velvet amber `#B45309` on this cream. It is **4.43:1**, which fails AA.

## Type size

Same scale for A, B, and C. The live body is **16px** (`font-size: 1rem` on `body`). The ask is a slightly larger, phone-readable body, in the **17–18px** range. Use **18px**.

Keep the faces already on the site: Unbounded for headings, Onest for body. This proposal does not change the font family.

| Role | Size | Weight | Line height |
|---|---|---|---|
| Body | 18px | 400 | 1.55 |
| Intro line | 19px | 400 | 1.5 |
| Small type a customer must read | 15px | 500 | 1.45 |
| Button and nav | 17px | 650 (nav 600) | 1.2 |
| Heading 3 | 22px | 650 | 1.25 |
| Heading 2 | 28–36px (`clamp(28px, 22px + 1.2vw, 36px)`) | 650 | 1.15 |
| Heading 1 | 34–52px (`clamp(34px, 24px + 2.4vw, 52px)`) | 700 | 1.05 |
| Price | 36px | 700 | 1.05 |

When this is applied later, set the root to 18px (`html { font-size: 112.5%; }`) so existing `1rem` body, buttons, and fields grow together. Do not also enlarge headings that are already in `rem`. On that pass, any customer-readable line that would still land under 15px (several labels are 0.62–0.78rem today) needs a lift. A badge that is not the only label can stay smaller.

Button labels at 17px are normal text, not large text, so they stay on the 4.5:1 bar. Headings and the price are large text. They still use the body colours above, which clear 4.5:1.

## After you pick

Nothing is applied until D-009 has an answer. The follow-up is a site-wide token pass on the chosen column, the 18px root, then Stripe branding (still part of WEB-052, still not started). Map, for that later pass only:

| Proposal role | Live token |
|---|---|
| Background | `--night` |
| Text | `--ice` |
| Muted | `--chrome` |
| Button fill | `--accent-fill` |
| Button label | `--on-accent` |
| Accent | `--lamp` or `--pole-blue` |
| Border | a solid hex on `--frost-edge`, not 14% white |

Demo themes (`.theme-nail`, `.theme-realty`, dental, auto) stay as they are. This refresh is Bookfront’s own chrome.
