# Run 54 (Claude, small): fill in the mailing address (WEB-093)

- From: owner on Telegram/terminal, 2026-11-27 18:45 UTC: "Registered address: 10 Rue D'Edimbourg, Laval, QC H7M 1M9"
- Agent: Site & pricing dev

## Do
1. Set `MAILING_ADDRESS` in `lib/pricing.ts` to exactly: `10 Rue D'Edimbourg, Laval, QC H7M 1M9` (keep the apostrophe; check it renders correctly in HTML and in plain-text emails).
2. Make sure the footer, Messaging page, Privacy "who we are" and the email footer now show it (EN/FR/ES). Update tests that assumed it was empty only where needed.
3. Lint, `tsc`, tests, build. Fill in `## Result`.

## Hard rules
- No deploy (HQ deploys to the test site). Never print secrets.

## Result
- (HQ) The Claude run's wrapper was stopped mid-run; the engine finished and committed `aaaa7d5` (pricing.ts address, legal-gaps tests +1, OUTREACH-RULES). HQ verified: lint 0, tsc clean, 498 tests pass, build green. Deployed to TEST.
