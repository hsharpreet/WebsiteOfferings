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

**Changed**
- Chip bug: `components/booking/EmbedBooking.tsx` + new `lib/booking/chip-classes.ts`. Cause: `bg-white` and `bg-[var(--bf-accent)]` on the same element. Selected time and day chips are now accent-filled with white text; picked person = ring. Date chips checked too.
- Step 2b: `lib/booking/save.ts` (validation, `resolveSlot`, conflict, idempotency, token, consent, in-memory repo), `app/api/book/route.ts` (flag `BOOKING_SAVE_ENABLED`, per-IP 10/h and per-phone 3/h limits, honeypot), form wired in `EmbedBooking.tsx`, EN/FR/ES copy in `lib/i18n/book.ts`, `.env.example`.
- Tests: `lib/booking/save.test.ts` (25), `lib/booking/chip-classes.test.ts` (4), `tests/unit/book-route.test.ts` (4), Playwright `tests/smoke/book-chip.spec.ts`.

**Checked:** lint 0, `tsc` clean, 542 vitest tests pass, build green. **Not run:** the Playwright spec (this session could not start a server).

**Choices:** the route also returns 503 in any production build, because no real repository exists until step 4; the in-memory one is dev/test only. The form always tries the route and falls back to the "opens soon" notice on 503, so no client-side flag is needed. No migration, no deploy.

**Left:** run `book-chip.spec.ts` on TEST and eyeball the chip on a phone; step 3 (`embed.js`); step 4 is yours (migration + Supabase repository).
