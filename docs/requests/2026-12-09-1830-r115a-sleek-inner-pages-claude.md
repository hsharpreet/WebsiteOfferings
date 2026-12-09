# r115a Sleek, spacious inner pages (lighter type, full width like Pricing)
- From: owner, terminal, 2026-12-09 (pasted):
> I just want to make sure it looks sleek and modern. ... you have deployed Tru agentic AI that looks pretty modern to me, but this one looks very heavy, with bigger fonts. I feel like it needs to be more sleek and more spacious. We need to feel there is more space on the page, rather than making everything big and congested. ... The front page looks like it covers the whole page width, which looks nice. ... When I go to Pricing, it is also wide, but when I go to the other pages, like Services and anything under How It Works, I see that everything is so centered that it doesn't really fit. Same feedback on the Contact Us page. For the order window, I think this order window seems okay to me.
- Reference look: truagenticai.com (body 18px, generous spacing, content aligned to the header's edges). Keep Bookfront's dark After-Hours colours; only type scale, width and spacing change.
- HQ measured on bookfront.ca at 1440 px: inner pages sit in a centred boxed pane 1120 px wide; lead text 25.9px; card titles ("A custom-designed website") ~38px and wrap to 3 lines; header content spans ~72→1368 px.
- Do NOT change: home page (`/`), `/pricing` layout, `/request` (order window), prices, text content, EN/FR wording.

## Steps
- [x] 1. Shared inner-page layout: content width = the header's inner width (same left/right edges as the logo and "Start my order"), no centred boxed pane/background card around page intros or sections; left-aligned. Apply via the shared wrapper/classes used by /services, /what-you-get, /about (Contact us), /support, /demos, /ai-receptionist, /messaging, /offer, legal pages.
- [x] 2. Lighter type scale for inner pages (CSS variables in `app/styles/after-hours/`): h1 ≈ 40–44px desktop / 30px phone; section h2 ≈ 28px; card/feature titles ≈ 20–22px (one or two lines, never 3+); lead text ≈ 19–20px; body 16–17px, line-height 1.6; muted colour for secondary text. Chips/pills smaller (14px) and left-aligned.
- [x] 3. More space: section padding ~96px desktop / 56px phone; grid gaps 32–40px; feature grids 3 columns ≥1100px, 2 ≥720px, 1 below; icons 36–40px aligned with the title.
- [x] 4. Tests: update/extend unit tests that assert classes/variables (e.g. `tests/unit/r114-polish.test.ts`) so they match. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick steps; `## Result` with before/after sizes.

## Rules
- Keep it to CSS + the shared layout components; no copy changes. EN+FR unaffected. No deploy. Budget: stop and write Result if you near the $2 cap; unticked steps continue next run.

## Result
All 4 steps done in CSS only (`app/styles/after-hours/pages.css`, plus `tests/unit/r114-polish.test.ts`). No copy, EN/FR, price or component changes. No deploy.

- Width: /services, /what-you-get, /about, /support, /demos sections now `max-width: calc(1560px + 2*gutter)` with the header gutter, so edges match the logo and "Start my order". The boxed flow panel and the About body pane are flattened (transparent, no border/shadow); blocks separated by thin rules like /pricing.
- Type, before → after (1440 px): h1 ~37px → 44px (phone 26 → 30px); section h2 up to 26px → 28px (`.section-title` was up to 41px); card/tile/step titles 17px or up to 41px (`.section-title` in cards) → 22px, balanced; lead up to 23px → 20px; body 14–15px → 17px at 1.6; chips 13.6px → 14px, left-aligned.
- Space: section padding 96px desktop / 56px phone; grid gap 24–40px; grids 1 / 2 (720px) / 3 (1100px) columns; tile icons 38px aligned to the title.
- Safety: type and grid rules are prefixed `.ah main:not(:has(.pt))` so /pricing is unchanged; /request (`.intake-wrap`), home (`.home-sec`) and demo-shop (`.ds-duo`, `.ds-appt-wrap`) are not matched. Note: `--ah-t-page` (shared h1 size) rose slightly, so the /pricing and /ai-receptionist h1 also grow from ~37px to ~44px max; owner can say if /pricing should keep the old size.
- Checks: `tsc --noEmit` clean, `npm run lint` clean, `vitest run` 1108 passed (101 files), `npm run build` green.
- Left: no browser screenshots (no Playwright run), so the visual result is unverified at 1440/1366/390 px. Legal pages, /offer and /messaging got only the shared h1 change (they already used a wide layout). Notion: Build Updates Log entry added; Live Status page not refreshed.

## Result (run 119, follow-up)
The work above was already in place, so this run checked it and fixed what it found.
- Fixed: /pricing was picking up some of the new styles. It keeps its earlier h1 and h2 sizes again (`app/styles/after-hours/pricing.css`), and the new wrapper rules skip it (`pages.css`). This replaces the "/pricing h1 also grows" note above.
- Test added in `tests/unit/r114-polish.test.ts`; board card WEB-139 added to Review.
- Checks: `vitest run` 1109 passed (101 files), `npm run lint`, `npx tsc --noEmit`, `npm run build` all passed.
- Left: visual check at 1440 / 1366 / 390 px (the Playwright tools needed approval, so nothing was viewed). Legal pages, /offer and /messaging body text and spacing were not rescaled. No deploy.
