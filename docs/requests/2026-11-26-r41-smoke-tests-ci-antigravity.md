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
- [ ] `npm run smoke` passes against the test site, with a screenshot per viewport in `docs/test-reports/`.
- [ ] All checks pass. WEB-029 is updated (done parts vs left parts) and moved to Review. Fill in `## Result` below.
