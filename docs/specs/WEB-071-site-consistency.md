# WEB-071 Full site consistency QA pass

Request: `docs/requests/2026-11-25-r23-site-consistency-antigravity.md`

## Goal
Verify every public page of bookfront.ca (EN/FR/ES, light & dark, 380 px & 1280 px) for price, wording, language, link, layout, and lint consistency, and make every check pass.

## Steps
- [x] 1. Baseline checks (lint, typecheck, test) and create spec WEB-071
- [x] 2. Full audit of prices, constants, wording, EN/FR/ES parity, unused Premium strings, links, and headers/footers across all public pages
- [x] 3. Fix Home "$20/mo with CHRISTMAS" + "paid for the year; $50/mo after" teaser & mobile bar (EN/FR/ES) using `lib/pricing.ts`
- [x] 4. Add Alberta office hours (Mon–Fri 9 AM–5 PM) to Contact (`/about`) and Support (`/support`) pages (EN/FR/ES)
- [x] 5. Remove unused Premium AI strings in `lib/i18n/intake.ts` and align FR/ES privacy demo-shop paragraph in `lib/i18n/legal.ts`
- [x] 6. Fix all remaining price/hard-coded constant, wording, and EN/FR/ES consistency issues found in audit
- [x] 7. Fix the 5 existing lint warnings cleanly (0 errors, 0 warnings)
- [x] 8. Build and run full browser crawl (links, header/footer, 380 px & 1280 px, light & dark, EN/FR/ES) + fix any layout/overflow/link issues + save screenshots to `docs/test-reports/2026-11-25-consistency/`
- [x] 9. Update tests and run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`
- [x] 10. Update `docs/BOARD.md` (WEB-071 in Review), `docs/STATUS.md`, and append `## Result` with full issue table to request file
