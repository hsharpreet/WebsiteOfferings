# Run 56 (Claude): fix the blank selected-time chip + WEB-089 step 2b (save route behind a flag)

- From: HQ review of r55 on the test site (2026-11-27 23:20 UTC), plus the next approved WEB-089 step (owner approved one step per night).
- Agent: Site & pricing dev (booking)

## Do
1. **Bug:** on `/book/royal-fades` at 380 px, after picking "Fresh fade" and a time, the **selected** time chip (e.g. 5:45 pm) shows blank: white text on a white background, or the label is hidden. Fix it so the selected chip is clearly filled (brand colour) with readable text. Add a test or a Playwright check. Check the date chips' selected state too.
2. **WEB-089 step 2b:** the save route as specified in `docs/specs/WEB-089-inhouse-booking.md` (step 2b), behind a feature flag that's **off** by default; unit tests for validation, the 30/45-minute fit and the overlap rejection, and storing the `smsConsent` record. No DB migration applied (step 4 is the owner's).
3. Lint, `tsc`, tests, build. Tick the steps in the spec; STATUS Next step.

## Hard rules
- No deploy (HQ does TEST). No live DB changes. EN/FR/ES for any visible text. Never print secrets.

## Result
