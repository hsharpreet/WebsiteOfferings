# J1 · WEB-138 step 1: review text template
- From: HQ job list (owner 2026-12-09: "split them into multiple small jobs"). Spec: `docs/specs/WEB-138-review-text.md` (D-028 = A). A previous PC attempt was reverted.

## Steps
- [x] 1. `lib/booking/texts.ts`: add kind `"review"` (EN + FR; ES may mirror EN). Wording from the spec: with first name "Bookfront for <Shop>: Hi <Name>, hope your visit went well! A quick Google review helps a lot: <link> Reply STOP to opt out." / without name "Bookfront for <Shop>: Hope your visit went well! A quick Google review helps a lot: <link> Reply STOP to opt out." FR equivalent. Needs a `reviewUrl`; if it is empty, the review text is not built (return null or a typed "skip", without breaking the other kinds' return type for callers).
- [x] 2. Tests in the existing texts tests: name / no name, EN / FR, empty URL → no text, STOP line, ≤ 2 GSM-7 segments; existing kind-loop tests still pass. `npx tsc --noEmit`, `npm run lint`, `npx vitest run`. Tick; `## Result`.

## Rules
- Only `lib/booking/texts.ts`, its tests, this file. No deploy. Stop and write Result if near the $2 cap.

## Result
Done (2026-12-09). Nothing deployed, nothing sends yet.

**Changed**
- `lib/booking/texts.ts`: `buildBookingText("review", { shopName, locale, reviewUrl, firstName })` returns the text, or `null` when the link is empty. Other kinds still return `string`.
- `lib/booking/texts.test.ts`: 5 new tests (name / no name, EN / FR, ES = EN, no link, STOP line, 2 GSM-7 segments or fewer).

**Choices made**
- `"review"` is its own type (`ReviewTextKind`), not part of `BOOKING_TEXT_KINDS`: it has no manage link and can be skipped, and `sendBookingText` / reminders stay unchanged.
- FR: "Bonjour <Name>, on espère que votre visite s'est bien passée! Un petit avis Google nous aide beaucoup : <link> Répondez STOP pour vous désabonner."
- The optional "suggestions" phone / manage link from the spec was left out to keep it short.

**Checked:** `npx tsc --noEmit` clean, `npm run lint` clean, `npx vitest run` 1120 passed (102 files). No separate qa-tester run (small change).

**Left:** WEB-138 steps 2–4 (review link setting, scheduler, /messaging replay).

**Note:** with a long link the text can take 2 segments. A name or shop name with characters outside GSM-7 (e.g. ç, ê, ë) switches the SMS to UCS-2 and can make it 3 or more; other booking texts behave the same way.
