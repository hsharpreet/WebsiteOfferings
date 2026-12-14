# P21 · Home hero: small Christmas tree + tiny snowflakes in the shop window; phone to the laptop's bottom-right
- From: owner (Telegram 14 Dec 17:36 UTC), word for word: "if I go to the front page where we see the dog moving around on the homepage, I love that animation ... our website could have something related to weather or a season. Right now it's the winter season, it can show snowflakes or something and a Christmas tree because it's coming, so I think that would be nice to see where we have the empty space. And we can move the mobile phone to the right bottom side of the laptop. So let's keep it there and the left side will become empty ... It just need to be minimalistic, some sort of animation but not a huge one. Christmas tree could have some lights and the snowflakes can just shine and that could be tiny ones."
- Owner 17:38 UTC: "Yes, that's great. Let's do that now" (after P19/P20, last Bookfront item).

## Steps
- [x] 1. Christmas tree (8 twinkling lights) + 16 tiny snowflakes in the hero window, CSS only, reduced-motion fallback.
- [x] 2. Season switch Dec 1 to Jan 6 (America/Edmonton) via `lib/season.ts`, unit-tested.
- [x] 3. Phone moved to the laptop's bottom-right; link moves with it (not eyeballed, see Result).
- [x] 4. Header: nav links never wrap; Menu button below 1100 px.
- [x] 5. Tests; tsc, lint, vitest, build green. No deploy.

## Result
Changed:
- `components/after-hours/HeroSeason.tsx` (new): tree, 8 twinkling lights, 16 snowflakes in one SVG sharing the dog's 800x520 viewBox. It sits behind the dog and is clipped to the window. CSS transform/opacity only. Reduced motion: tree plus 5 still flakes.
- `lib/season.ts` + `lib/season.test.ts` (new): Dec 1 to Jan 6, Edmonton calendar day.
- `components/portal/HomeView.tsx`: renders `HeroSeason`.
- `app/styles/after-hours/home.css`: scene CSS; phone now anchored right (hangs 16 px, 40 px from 1100 px up, past the window edge).
- `app/styles/after-hours/base.css`, `components/portal/PortalNav.tsx`: menu breakpoint 900 to 1100 px, nav links `white-space: nowrap`.
- Two older tests (`lib/p12-review-round2.test.ts`, `tests/unit/phone-header-fit.test.ts`) updated to the 1100 px breakpoint.

Choices: the season is decided in the browser, so the Cloudflare-cached page never shows the wrong season. The "Try the booking demo" link is inside the phone, so it moves with it.

Checked: tsc clean, lint 0 errors, vitest 1,342 pass, build OK. No browser screenshots (shell was limited).

Left: eyeball at 1280/1440/1920 and the header at 900/1024/1100. The dog eats at the bottom-right of the window, so the phone may still partly cover it at some widths; if so, adjust `right` in home.css. No deploy.
