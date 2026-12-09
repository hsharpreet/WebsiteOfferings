# r115a Sleek, spacious inner pages (lighter type, full width like Pricing)
- From: owner, terminal, 2026-12-09 (pasted):
> I just want to make sure it looks sleek and modern. ... you have deployed Tru agentic AI that looks pretty modern to me, but this one looks very heavy, with bigger fonts. I feel like it needs to be more sleek and more spacious. We need to feel there is more space on the page, rather than making everything big and congested. ... The front page looks like it covers the whole page width, which looks nice. ... When I go to Pricing, it is also wide, but when I go to the other pages, like Services and anything under How It Works, I see that everything is so centered that it doesn't really fit. Same feedback on the Contact Us page. For the order window, I think this order window seems okay to me.
- Reference look: truagenticai.com (body 18px, generous spacing, content aligned to the header's edges). Keep Bookfront's dark After-Hours colours; only type scale, width and spacing change.
- HQ measured on bookfront.ca at 1440 px: inner pages sit in a centred boxed pane 1120 px wide; lead text 25.9px; card titles ("A custom-designed website") ~38px and wrap to 3 lines; header content spans ~72→1368 px.
- Do NOT change: home page (`/`), `/pricing` layout, `/request` (order window), prices, text content, EN/FR wording.

## Steps
- [ ] 1. Shared inner-page layout: content width = the header's inner width (same left/right edges as the logo and "Start my order"), no centred boxed pane/background card around page intros or sections; left-aligned. Apply via the shared wrapper/classes used by /services, /what-you-get, /about (Contact us), /support, /demos, /ai-receptionist, /messaging, /offer, legal pages.
- [ ] 2. Lighter type scale for inner pages (CSS variables in `app/styles/after-hours/`): h1 ≈ 40–44px desktop / 30px phone; section h2 ≈ 28px; card/feature titles ≈ 20–22px (one or two lines, never 3+); lead text ≈ 19–20px; body 16–17px, line-height 1.6; muted colour for secondary text. Chips/pills smaller (14px) and left-aligned.
- [ ] 3. More space: section padding ~96px desktop / 56px phone; grid gaps 32–40px; feature grids 3 columns ≥1100px, 2 ≥720px, 1 below; icons 36–40px aligned with the title.
- [ ] 4. Tests: update/extend unit tests that assert classes/variables (e.g. `tests/unit/r114-polish.test.ts`) so they match. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick steps; `## Result` with before/after sizes.

## Rules
- Keep it to CSS + the shared layout components; no copy changes. EN+FR unaffected. No deploy. Budget: stop and write Result if you near the $2 cap; unticked steps continue next run.
