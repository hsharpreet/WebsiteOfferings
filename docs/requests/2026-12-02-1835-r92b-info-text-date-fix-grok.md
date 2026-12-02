# r92b: French and Spanish info texts print the end date in English
- From: HQ review of r92, 2026-12-02
- Agent: backend-dev (tiny)

## Problem
`leadInfoMessage("fr"|"es", ...)` in `lib/leads/text-info.ts` prints "jusqu'au 31 December 2026" / "hasta 31 December 2026". The month must be localized: FR "31 decembre 2026", ES "31 de diciembre de 2026" (no accented letters, GSM-7 only). EN stays "31 December 2026".

## Do
1. Fix the date in FR and ES. Add a test that FR/ES contain no English month name, and that all three texts stay at or under 4 GSM-7 segments.
2. Add the missing `## Result` to `docs/requests/2026-12-02-1730-r92-deepseek-and-fuller-info-text-grok.md` (r92 did the work but ended before writing it): the files changed, the final EN/FR/ES texts with character counts, and the env vars to set.
3. Lint, typecheck, full tests. No deploy, no texts. Add `## Result` here too.
