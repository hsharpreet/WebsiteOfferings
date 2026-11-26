# Run 41 (Antigravity): WEB-029, the useful leftovers: phone smoke test, CI checks, /api/health

- From: owner via Telegram, 2026-11-26 ("yes for all"). Item e = WEB-029.

## What HQ understood
Do these parts of WEB-029 now:
1. **Prettier** config that matches the current code style. **Don't** reformat the whole codebase in this run; add a `format:check` script only.
2. **Playwright smoke test** at a phone viewport (375×812) and desktop:
   - Pages `/`, `/pricing`, `/request`, `/what-you-get`, `/terms`, `/demo-shop` load with no console errors and no horizontal overflow.
   - The /pricing cards show "Custom Website" and "Custom Website + Booking".
   - It can run against a URL (`BASE_URL`, default `http://localhost:3000`) so HQ can point it at the test site. Add `npm run smoke`.
3. **`/api/health`**: returns `{ ok: true, version }` with no secrets and no database writes. A quick Supabase read is OK if it times out in 2 s.
4. **CI**: a GitHub Actions workflow running lint, typecheck, tests and build on push/PR (no secrets needed; use dummy env values for the build if needed). Check `git remote -v` first. If there's no remote, still add the file and note it in the Result.

Leave for later (note them in the card): Sentry, uptime check, RLS test suite, double-booking constraint test.

## Hard rules
- No app behaviour changes except the new `/api/health` route.
- Run lint, typecheck, tests, `npm run build`, and the smoke test against `https://bookfront-test.truagenticai.com`. If you can't run commands, say so plainly.

## Done means
- [x] `npm run smoke` passes against the test site, with a screenshot per viewport in `docs/test-reports/`.
- [x] All checks pass. WEB-029 is updated (done parts vs left parts) and moved to Review. Fill in `## Result` below.

## Result

### What changed
- **Prettier config (no repo-wide reformat):**
  - `.prettierrc.json` (matches codebase style: double quotes, semicolons, 2-space indent, `trailingComma: "all"`, `printWidth: 120`, `endOfLine: "auto"`)
  - `.prettierignore` (excludes build output, `docs/`, `media/`, `preview/`, `public/`, `test-results/`, etc.)
  - `package.json`: added `"format:check": "prettier --check ."`
- **Playwright smoke test (`npm run smoke`):**
  - Installed `@playwright/test` (`1.65.1`) as a devDependency via `pnpm@10.28.0` (`package.json`, `pnpm-lock.yaml`)
  - `playwright.smoke.config.ts`: reads `BASE_URL` (default `http://localhost:3000`), runs `phone` (`375×812`, mobile/touch) and `desktop` (`1280×800`), falls back to system Chrome/Chromium if bundled Playwright browser isn't installed
  - `tests/smoke/smoke.spec.ts`: checks `/`, `/pricing`, `/request`, `/what-you-get`, `/terms`, `/demo-shop` for HTTP `< 400`, zero console/page errors, zero horizontal overflow; verifies `/pricing` shows `"Custom Website"` and `"Custom Website + Booking"` and saves a full-page screenshot per viewport to `docs/test-reports/smoke/`
  - `package.json`: added `"smoke": "playwright test -c playwright.smoke.config.ts"`
  - `.gitignore` & `eslint.config.mjs`: added `test-results/`
  - Screenshots captured against test site: `docs/test-reports/smoke/phone-pricing.png`, `docs/test-reports/smoke/desktop-pricing.png`
- **`/api/health`:**
  - `app/api/health/route.ts`: dynamic `GET /api/health` (`await connection()`, `Cache-Control: no-store`), returns `{ ok: true, version, db }` using `package.json` version (`"0.1.0"`), no secrets, no DB writes; optional read-only `GET ${NEXT_PUBLIC_SUPABASE_URL}/rest/v1/` with the anon key (never service-role) and a 2 s `AbortController` timeout (`db`: `"ok" | "degraded" | "skipped"`)
  - `tests/unit/health-route.test.ts`: 4 unit tests covering unset env, read-only anon GET + secret non-leakage, 5xx degradation, and 2 s abort timeout
- **GitHub Actions CI:**
  - `.github/workflows/ci.yml`: runs `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build` on `push` and `pull_request` (Node 22 + pnpm from `packageManager`, no secrets needed; uses safe dummy `NEXT_PUBLIC_*` env values)
  - `git remote -v` confirmed `origin` is `https://github.com/hsharpreet/WebsiteOfferings`
- **Board & status:** updated `docs/BOARD.md` (moved `WEB-029` to Review with done vs left items) and `docs/STATUS.md`.

### How it was checked
- `npm run lint` — passed (0 errors, 0 warnings)
- `npm run typecheck` — passed (`next typegen && tsc --noEmit` clean)
- `npm test` — passed (41 test files, 417 tests, including 4 new `/api/health` tests)
- `npx prettier --check` on all new files — passed (existing codebase intentionally left unformatted; `npm run format:check` runs and reports 164 existing files)
- `npm run build` — passed (51 routes; `/api/health` built as `ƒ (Dynamic)`)
- `BASE_URL=https://bookfront-test.truagenticai.com npm run smoke` — 12/12 passed (6 routes × phone 375×812 & desktop 1280×800), screenshots verified in `docs/test-reports/smoke/`

### What's left
- Deferred WEB-029 items (noted on the card): Sentry, uptime check, RLS test suite, double-booking constraint test.
- Deploy `/api/health` to test/live and push the branch so GitHub Actions CI runs on `origin`.
- Optional future run: run `prettier --write` in a dedicated formatting PR before adding `format:check` to CI.
