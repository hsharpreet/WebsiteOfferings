# Q1 · Home page: React hydration error #418 with reduced motion
- From: HQ, 2026-12-11. Found by H1 (run 133) and confirmed by HQ on LIVE bookfront.ca and the test site: with `prefers-reduced-motion: reduce` the home page throws "Minified React error #418 (HTML)" once on load; with motion on there are 0 errors. The page still shows (React re-renders on the client), but it is a real error for those visitors and may reach Sentry.

## Steps
- [ ] 1. Find the server/client mismatch (likely the hero sign/dog `HeroSign`/`HeroDog` or `lib/motion/*` reading `matchMedia('(prefers-reduced-motion)')` during render). Make the first client render match the server HTML (read the preference in an effect / `useSyncExternalStore` with a server snapshot), keeping today's look for both settings.
- [ ] 2. Regression test that fails today (unit or a Playwright check with `reducedMotion: 'reduce'` counting `pageerror`), then passes. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

- [ ] 3. Also fix the date-dependent test `tests/unit/booking-wiring.test.ts` "flag on: saves, texts the confirmation once…": `bookNoon` walks days 2..10 and each 409 (closed day) still counts against the per-phone limit (3/hour in `app/api/book/route.ts`), so on days where today+2 and today+3 are closed (e.g. Fri 11 Dec 2026: Sun + Mon) the 2nd call gets 429 and `duplicate` is undefined. Make the test independent of today (fake the clock to a fixed weekday, or pick the first open day once and reuse it for the 2nd call). Do not change the route. Prove it with the clock set to 2026-12-11.

## Rules
- No deploy. No visual change. Stop and write Result if near the $2 cap.
