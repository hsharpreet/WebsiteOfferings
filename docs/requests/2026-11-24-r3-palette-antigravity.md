# Run 3 (Grok; Antigravity failed on 2026-11-24): WEB-052 palette and font PROPOSAL (no app changes)

## Context (HQ's clean brief)
The owner's wife finds bookfront.ca dull, with low contrast: dark, heavy colours (night navy and pole red today; see the CSS variables in `app/globals.css`).
They love the colours of two of our own demo sites: **Velvet Nails Studio** and **Townhomes**. Find their colours in `components/site/NailDripScene.tsx`, `components/site/TownhomeTiles.tsx`, `components/portal/DemosView.tsx` and `app/globals.css`.
They also want a slightly **larger base font size** (standard and readable on phones).

## Deliver (proposal only)
1. `docs/research/2026-11-24-palette-options.md`: 3 palette options (background, surface, text, muted text, primary/CTA, accent, border) with hex values, each inspired by Velvet Nails and/or Townhomes. Give **WCAG contrast ratios** for body text and buttons (must pass AA: 4.5:1 for text, 3:1 for large text and UI), a font-size scale (body 17–18 px, headings), and your recommendation.
2. `docs/research/palette-preview/index.html`: one static page showing the 3 options side by side (header, hero line, a pricing card with a button, body text), so the owner can open it in a browser and pick.

## Rules
**Do not change any app code, CSS or components.** Only the two outputs above. Append a `## Result` to this file listing the paths.

## Done means
Both files exist; every option lists hex values and passing contrast numbers; the preview opens in a browser with no build step.

## Result

- `docs/research/2026-11-24-palette-options.md` — options A Velvet paper, B Townhome stone, C warm paper and brass. Hex values, WCAG 2.1 ratios, 18px type scale. Recommendation is C.
- `docs/research/palette-preview/index.html` — static page, no build. Header, hero, pricing card and button for each option, plus a 16px vs 18px sample.
- No app code, CSS, or components changed.
- Checked: contrast script (every listed pair passes AA). Preview opened at 1280px and 380px (no sideways scroll, body 18px, buttons 48px). npm test 271/271, tsc clean, eslint 0 errors (one existing img warning in CarScrollScene.tsx).
- Left: owner answers D-009. Then apply the chosen palette and the 18px root. Stripe branding stays on WEB-052 and is not started. WEB-052 is in Waiting on You.
