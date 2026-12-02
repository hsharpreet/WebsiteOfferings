# r92b: French and Spanish info texts print the end date in English
- From: HQ review of r92, 2026-12-02
- Agent: backend-dev (tiny)

## Problem
`leadInfoMessage("fr"|"es", ...)` in `lib/leads/text-info.ts` prints "jusqu'au 31 December 2026" / "hasta 31 December 2026". The month must be localized: FR "31 decembre 2026", ES "31 de diciembre de 2026" (no accented letters, GSM-7 only). EN stays "31 December 2026".

## Do
1. Fix the date in FR and ES. Add a test that FR/ES contain no English month name, and that all three texts stay at or under 4 GSM-7 segments.
2. Add the missing `## Result` to `docs/requests/2026-12-02-1730-r92-deepseek-and-fuller-info-text-grok.md` (r92 did the work but ended before writing it): the files changed, the final EN/FR/ES texts with character counts, and the env vars to set.
3. Lint, typecheck, full tests. No deploy, no texts. Add `## Result` here too.

## Result

Fixed. No texts sent, not deployed.

### What changed
- `lib/leads/text-info.ts`: added `formatPromoEnds(locale, promoEnds)` to localize English dates (e.g. `"31 December 2026"`) into plain GSM-7 FR (`"31 decembre 2026"`) and ES (`"31 de diciembre de 2026"`) without accented letters, keeping EN unchanged (`"31 December 2026"`). Updated `leadInfoMessage` so FR prints `jusqu'au 31 decembre 2026.` and ES prints `hasta el 31 de diciembre de 2026.`.
- `lib/leads/text-info.test.ts`: updated the promo end-date check to use `formatPromoEnds` and added a dedicated test verifying EN/FR/ES exact date strings, zero English month names in FR/ES (across the live messages and all 12 months), GSM-7 encoding, and `<= 4` segments for all three locales (EN 458 chars / 3 segments, FR 538 chars / 4 segments, ES 557 chars / 4 segments).
- `docs/requests/2026-12-02-1730-r92-deepseek-and-fuller-info-text-grok.md`: added the missing `## Result` with r92 changed files, the final EN/FR/ES texts with character and segment counts, and the env vars to set.
- `docs/STATUS.md` and `docs/BOARD.md`: logged Run 92b and updated `WEB-110` in Review.

### How it was checked
- `npm run lint` — 0 errors, 0 warnings.
- `npx tsc --noEmit` — clean.
- `npm test` — 858 passed across 85 files (including the new date localization and 4-segment GSM-7 test in `lib/leads/text-info.test.ts`).

### What's left
- HQ reviews the final EN/FR/ES texts in `docs/requests/2026-12-02-1730-r92-deepseek-and-fuller-info-text-grok.md`, applies migration `0014_leads_text_consent.sql`, and deploys before setting `LEADS_TEXT_INFO_ENABLED=1`.
- DeepSeek stays off (`WEB-113` in Review) until `DEEPSEEK_API_KEY` and `LEADS_AI_PROVIDER=deepseek` are set on the server.
