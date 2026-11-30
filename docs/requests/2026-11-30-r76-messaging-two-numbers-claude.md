# Run 76 (Claude): /messaging — make the two numbers clearly separate (comparison at the top + the 888 opt-in screenshot)
- From: owner on Telegram 2026-11-30 (msg 695). The 888 toll-free verification is now **under review**. On /messaging the 855 and the 888 are separated only if you read the whole page; there is a screenshot for the 855 opt-in but none for the 888. Owner asked for a clear side-by-side (one row, two columns) and the second screenshot.
- Agent: frontend-dev

## Do
1. At the top of `/messaging` (EN/FR/ES), add a clear **"Our two text numbers"** comparison: two columns on desktop, two stacked cards at 380 px (no sideways scroll). For each number:
   - **(855) 772-2650 — Bookfront account texts:** who gets them (people who sign up for Bookfront or book a call with us), what (account and call updates), where you opt in (our sign-up / call forms), link to its section below.
   - **(888) 998-8266 — Booking texts:** who gets them (customers who book at a shop through a Bookfront booking page and tick the optional box), what (confirmation, change, cancel, reminders, manage link; every text starts "Bookfront for <Shop>:"), where you opt in (the shop's Bookfront booking page), link to its section below.
   - One line under both: "Both numbers are operated by Bookfront (Tru Agentic AI Inc.). Reply STOP to either to opt out of that number; HELP for help."
   Use the facts already on the page; don't invent new promises.
2. In the existing **Booking texts** section, show the screenshot `public/twilio/booking-opt-in-888-unticked.png` (already added by HQ) the same way the 855 screenshot is shown, with alt text and a caption: "The optional, unticked box on a shop's booking page (example: Royal Fades demo)." EN/FR/ES captions.
3. **Do not change** any existing consent sentence, sample text, or STOP/HELP/START wording (Twilio reviewers compare them word for word). Only add.
4. Tests for the new section (both numbers present, links to the sections, EN/FR/ES). `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Hard rules
- No deploy (HQ deploys test then live with the owner's OK). EN/FR/ES together. 380 px first.
- Update `docs/STATUS.md` and the Result below.

## Result
**Built, not fully verified, not deployed.**
- `/messaging` now opens with "Our two text numbers": two cards (stacked at 380 px, two columns from `md`), each with who / what / where you opt in and a link to its section (`#account-texts`, `#booking-texts`), plus the shared Tru Agentic AI Inc. / STOP / HELP line. EN/FR/ES.
- The Booking texts section now shows `public/twilio/booking-opt-in-888-unticked.png` with alt text and the caption, EN/FR/ES, linked to full size like the 855 one.
- Files: `app/messaging/page.tsx` (additions only: component, `id="account-texts"`, screenshot), `components/legal/MessagingNumbers.tsx`, `lib/i18n/messaging-compare.ts`, `lib/i18n/messaging-compare.test.ts`. `components/legal/MessagingNumbers.test.tsx` is now an empty stub (vitest only runs `lib/**/*.test.ts`); delete it.
- No existing consent sentence, sample text or STOP/HELP/START wording was touched.
- Choice: the page is server-rendered English by default (carrier reviewers see English); the new blocks switch to FR/ES from the saved site language.
- Checks: before the test was moved, lint, typecheck, 732 tests and `npm run build` passed. After moving the test and adding the file, the shell was denied, so the new test file has NOT been run and lint/typecheck/build were not re-run. Left: run `npm run lint && npm run typecheck && npm test && npm run build`, take a 380 px look, then deploy.
- Notion sync skipped: Bash/approvals unavailable late in this unattended session.

**HQ review (2026-11-30): PASS.** HQ re-ran: 740/740 tests, lint, typecheck, build OK. Viewed /messaging at 380 px locally: "Our two text numbers" cards clear, no overflow, 888 screenshot present. Empty stub `components/legal/MessagingNumbers.test.tsx` left for the next run to delete (harmless).
