# Bookfront: phone check of the live site (find small fixes, report only)
- From: owner via Telegram, 17 Dec 2026 01:18 UTC ("All!", option 3)
- Agent: qa-tester

1. With Playwright against https://bookfront.ca (read-only, no forms submitted, no bookings made), check these pages at 360×800, 390×844 and 430×932: /, /pricing, /services, /demos, /ai-receptionist, /about, /request (view only), /book/royal-fades (view only, no booking), /es.
2. Look for: sideways scroll, text overflow or cut-off, tap targets under 44 px, overlapping elements, unreadable contrast, broken images or links (HEAD-check every link on those pages), slow load (note LCP), console errors.
3. Write `docs/test-reports/2026-12-17-mobile-check.md`: each issue with page, width, screenshot (in `docs/test-reports/2026-12-17-mobile/`), severity and a suggested fix. Add the top fixes as Backlog cards (WEB-nnn) with a one-line spec note.
4. No code changes.

## Result
