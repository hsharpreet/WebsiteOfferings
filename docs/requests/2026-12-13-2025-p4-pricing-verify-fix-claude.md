# P4 · Verify and finish the pricing split (P2 + P3 wrote code but could not run checks)
- From: HQ for owner (D-030, D-031). Read `## Result` of docs/requests/2026-12-13-2030-p3-pricing-split-finish-claude.md first. HQ's run now: **92 tests fail / 1189 pass**.

## How to work (important)
- Use Read / Grep / Glob / Edit / Write for files. Do NOT use sed, python, awk or `cd … &&` chains (they are not allowed and get denied).
- The ONLY shell commands to run, exactly as written, from the project folder: `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npx vitest run <file>`, `npm run build`. These ARE allowed.

## Steps
- [ ] 1. Run `npx vitest run`. Update stale tests to the new prices (P3 Result table) — do not weaken what they check. Fix real code bugs the tests reveal. Get to 0 failures, tsc clean, lint clean.
- [ ] 2. Update the remaining old wording/numbers listed under "Left / not done" in P3: Retell/AI knowledge text, `AIReceptionistView`, `HomeView`, `PricingDetailsView`, `lib/i18n/pages.ts` ("AI is 10% lower with a website", $1,300/$1,250) → the new rule: 10% extra off when 2+ products. Check `RefundCalculator` matches real charges. EN + FR. Tests.
- [ ] 3. `npm run build`. Tick; `## Result`: final price table, the Stripe changes HQ/owner must make (prices, the 10% coupon), anything still open. No deploy.
