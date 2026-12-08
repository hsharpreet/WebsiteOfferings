# r113 Header stays on top on every page + yellow offer line (PC Qwen)
- From: owner via Telegram, 2026-12-08 17:39 UTC:
  "let's highlight promotion banner on the top as we have in the page when I scroll down - with a bit of yellowish background highlight color. Lastly, let's ensure that all the pages have consistent Bookfront header on the top, when I go to demos, bookfront banner/header disappears in the dark background"
- HQ found: `.ah-top` is `position: sticky` but its parent `.ah .portal-top` is `position: static` and only as tall as the header, so the header scrolls away on every page (home, /demos, /pricing...). The top offer line (`.ah-offer`) is dark; the offer section lower on the home page uses the amber colour.

## Steps
- [ ] 1. In `app/styles/after-hours/base.css`, change `.ah .portal-top` to `position: sticky; top: 0; z-index: 50;` and make `.ah .portal-top .ah-top` `position: relative; top: auto;` (the wrapper sticks, offer line + header together). Keep the existing `.ah-flow .ah-top` rule and add `.ah-flow .portal-top, .ah .portal-top.bookfront-chrome { position: relative; }` so demo SHOP pages (the "this is a demo" strip) still scroll the Bookfront chrome away as before.
- [ ] 2. Same file, offer line: `.ah-offer { background: var(--ah-amber); color: var(--ah-night); border-bottom: 1px solid rgba(14,18,20,.25); }`, `.ah-offer-line { border-left: 6px solid var(--ah-night); }`, `.ah-offer-line a { color: var(--ah-night); font-weight: 600; }` and the hover underline colour `var(--ah-night)`. Text must stay readable (dark on amber).
- [ ] 3. Add `tests/unit/sticky-header-offer.test.ts`: read `base.css` as text and assert the three rules above exist (portal-top sticky, bookfront-chrome/ah-flow relative, ah-offer amber background).
- [ ] 4. Run `npx tsc --noEmit`, `npm run lint`, `npx vitest run`. All must pass. Tick each step. Write `## Result` (what changed, test counts).

## Rules
- Edit ONLY `app/styles/after-hours/base.css`, the new test file, and this request file. No other files. No deploy. No git commands.
- Do not change text, colours elsewhere, or any `.tsx` file.
