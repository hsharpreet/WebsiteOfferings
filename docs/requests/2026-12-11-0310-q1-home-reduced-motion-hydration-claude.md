# Q1 · Home page: React hydration error #418 with reduced motion
- From: HQ, 2026-12-11. Found by H1 (run 133) and confirmed by HQ on LIVE bookfront.ca and the test site: with `prefers-reduced-motion: reduce` the home page throws "Minified React error #418 (HTML)" once on load; with motion on there are 0 errors. The page still shows (React re-renders on the client), but it is a real error for those visitors and may reach Sentry.

## Steps
- [x] 1. Find the server/client mismatch (likely the hero sign/dog `HeroSign`/`HeroDog` or `lib/motion/*` reading `matchMedia('(prefers-reduced-motion)')` during render). Make the first client render match the server HTML (read the preference in an effect / `useSyncExternalStore` with a server snapshot), keeping today's look for both settings.
- [x] 2. Regression test that fails today (unit or a Playwright check with `reducedMotion: 'reduce'` counting `pageerror`), then passes. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result`.

- [x] 3. Also fix the date-dependent test `tests/unit/booking-wiring.test.ts` "flag on: saves, texts the confirmation once…": `bookNoon` walks days 2..10 and each 409 (closed day) still counts against the per-phone limit (3/hour in `app/api/book/route.ts`), so on days where today+2 and today+3 are closed (e.g. Fri 11 Dec 2026: Sun + Mon) the 2nd call gets 429 and `duplicate` is undefined. Make the test independent of today (fake the clock to a fixed weekday, or pick the first open day once and reuse it for the 2nd call). Do not change the route. Prove it with the clock set to 2026-12-11.

## Rules
- No deploy. No visual change. Stop and write Result if near the $2 cap.

## Result
Done 2026-12-11 (WEB-149). Not deployed.

**Cause:** `components/portal/Stars.tsx` (the star background), not the sign or dog. It used `motion`'s `useReducedMotion`, which reads the setting during the first browser render, so the browser drew no canvas where the server HTML had one.

**Changed**
- `components/portal/Stars.tsx`: reads the setting with `useSyncExternalStore` (server snapshot `false`). Reduced motion still ends with no stars; motion on is the same as before. This also covers the other pages that use the same frame.
- `tests/unit/home-reduced-motion.test.ts` (new): renders the whole home page as a reduced-motion browser and as the server; the HTML must be identical. Failed before the fix, passes now.
- `tests/unit/booking-wiring.test.ts`: clock pinned to Fri 2026-12-11, and each day tried uses its own test phone number. (Reusing the first open day alone would not work: finding it takes 3 calls, so the 2nd booking would still get 429.) Route unchanged.
- `tests/smoke/reduced-motion.spec.ts` (new): browser check counting `pageerror`. **Written but never run.**

**Checked:** `npx tsc --noEmit`, `npm run lint`, `npx vitest run` (1206 of 1206 pass), `npm run build`.

**Left**
- Not seen in a real browser: this unattended session was not allowed to run Playwright. After the next deploy, open the home page with reduced motion on and check the console, or run `npm run smoke -- reduced-motion` against it (set `BASE_URL`).
- Small change, so done in the main session; no qa-tester run.
- Noticed, not changed: `Reveal` and `ScrollLine` in `StageMotion.tsx` use the same hook; their only user, `JourneyTimeline`, does not appear to be imported by any page.
