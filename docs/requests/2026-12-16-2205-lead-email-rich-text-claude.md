# Lead info email: rich text (HTML) version with bold and highlights, plus a plain-text copy
- From: owner, terminal, 2026-12-16 ~22:05 UTC, after the WEB-157 sample:
  "I want to make sure this sample email has rich text in it, with proper highlights and bold statements, which makes it easier to read. Things that need to be bold, we can bold them; things that need to be highlighted, we can highlight them, and then make it look more impressive."
- The owner approved the WEB-157 wording, the review line and the legal footer ("I love the email suggestions ... The legal footer: I have no objections. We want to keep it there.").
- Engine: claude · cap $2

## Build
1. Send the lead email as multipart, HTML plus the existing plain text, through the existing sender (`lib/email.ts`). If it only sends text today, add the HTML part in the smallest way.
2. HTML design: simple, mobile-first, inline CSS only, max width 600 px, system fonts, Bookfront ink/brass colours from the site, no images (so nothing is blocked), and no tracking pixels.
   - Bold the business name in the first line.
   - The review line: bold the "4.6 stars from 120 Google reviews" part, with a soft brass highlight background.
   - Section headings "Website or booking system" / "Custom AI receptionist" in bold.
   - Key benefit phrases in bold (e.g. "up to 2 calls at once", "books appointments").
   - Links as clear buttons or links: "See examples", "How it works", "Prices".
   - "Full refund within 7 days" highlighted.
   - Contact line, Kimmi sign-off, the STOP/unsubscribe line and the footer kept exactly (CASL), in smaller grey text.
3. The editor stays plain text. Bold and highlight are applied by the code to known parts (business name, review numbers, headings, refund line), so the owner's text edits keep working. Escape all lead data (business names) for HTML.
4. Preview: `sampleLeadEmail()` returns html too. Add `scripts/leads/render-sample-email.mjs`, which writes `docs/review/lead-email-sample.html` for the Royal Fades sample (4.7 stars, 86 reviews, Calgary, barbershop, AI only, and both). HQ opens it in a browser.
5. Tests: HTML escaping (a business named `<b>&Co`), the plain-text part unchanged, CASL lines present in both parts, no `<img>`, links correct.

## Rules
- No sends, no network, no deploy.
- Only Read/Grep/Glob/Edit/Write plus `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`, and `node scripts/leads/render-sample-email.mjs`.

## Done means
Everything green, and the sample HTML file is written. Add a Result section at the end of this file.

## Result (16 Dec, unattended)
**Changed**
- `lib/leads/lead-email-html.ts` (new): the HTML design. `lib/leads/info-email.ts`: returns `html` next to `subject` and `text`.
- `lib/email.ts`: optional `html` part plus `appendEmailFooterHtml`. `app/api/leads/email/route.ts`: passes it.
- `scripts/leads/render-sample-email.mjs` (new) writes `docs/review/lead-email-sample.html` (written). `tests/unit/lead-email-html.test.ts` (new, 7 tests).

**Choices made**
- "Bold the business name in the first line": the first mention in the intro, and the first in the personal line. The line "Hi," has no name.
- "See examples", "How it works" and "Prices" are brass buttons; the label replaces the visible web address in the HTML part.
- Sign-off, contact line and unsubscribe line are smaller grey text.
- If the owner rewords things, matching is by pattern: a heading is a block's short first line with no closing punctuation; benefit phrases are bold only while they keep these words.

**Checked**
- `npx vitest run`: 1,507 of 1,508 passed; the one failure was a wrong phone number in the new test, fixed, and that file then passed 7 of 7.
- `npx tsc --noEmit`, `npm run lint` (0 errors, 3 old warnings) and `npm run build` passed.
- The sample HTML source was read. It was not opened in a browser or a real mail app.

**Left**
- Owner or HQ opens the sample; send one test to yourself after deploy to check Gmail and phone display.
- Not deployed, nothing sent. qa-tester not run ($2 cap).
