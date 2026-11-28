# Run 58 (Claude): turn on the Meta pixel for bookfront.ca
- From: owner, Telegram 408 (2026-11-28): "8. Yes" (to "Turn on the Meta pixel on bookfront.ca, dataset 1888380088828762. Only fires for visitors who pick 'Analytics and ads'.")
- Agent: Site & pricing dev

## Why this needs code
`lib/meta-pixel.ts` reads `NEXT_PUBLIC_META_PIXEL_ID` at **build** time, and the server's Docker build gets no `.env` (`.dockerignore` excludes it, and `compose.yml` passes no build args). So the id would always be empty. GA already solves this with a constant in code (`lib/analytics.ts`: `GA_MEASUREMENT_ID = "G-EPWLW6BHQG"`). The pixel id is public (it shows in the page once loaded).

## Do
1. In `lib/meta-pixel.ts`, make `PIXEL_ID` default to `"1888380088828762"` when the env value is empty. Keep `readPixelId` validation, and let a non-empty env value override it. Update the header comment.
2. Leave every existing gate in place: only after "Analytics and ads" consent, only on the hosts in `ANALYTICS_HOSTS` (so not on the TEST host), never on `/book/*`, no personal data, automatic config off.
3. Check the CSP or headers in `next.config.ts` allow `connect.facebook.net` (script) and `www.facebook.com` (the pixel's image/connect). Add them if missing, only what's needed.
4. Tests: the default id is used when env is empty, still nothing loads without consent, and nothing loads on `/book/*` or on non-bookfront hosts. Update any test that expected an empty id.
5. Lint, `tsc`, tests, build. Board: WEB-078 note "pixel id set 2026-11-28". STATUS line.

## Hard rules
- No deploy (HQ deploys TEST then live; the owner already said yes to live for this). Don't touch Meta settings. Never print secrets.

## Done means
- [ ] All the above, checks green. Fill in `## Result`.

## Result
Changed: `lib/meta-pixel.ts` (DEFAULT_PIXEL_ID, resolvePixelId, header comment), `lib/meta-pixel.test.ts` (3 tests), `.env.example` (comment), `docs/BOARD.md`, `docs/STATUS.md`.
Checked: vitest 566 pass, eslint and tsc clean, next build green. No CSP sets script-src/connect-src, so facebook hosts need no change.
Left: HQ deploys TEST then live; confirm events in Events Manager. No browser check (no server). pnpm not on the shell path, used npx. Notion sync skipped.

**HQ review (2026-11-28): PASS.** Diff matches the brief (default id, env override, gates unchanged, 3 tests). On TEST the pixel stays off by design (TEST host is not in ANALYTICS_HOSTS). Live check after deploy: accept "Analytics and ads", then fbevents.js loads.
