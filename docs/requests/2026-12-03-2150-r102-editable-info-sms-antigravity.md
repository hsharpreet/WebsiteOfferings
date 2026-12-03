# r102 "Text them the info": message shown frozen, click to edit, send the edited copy
- From: owner via Telegram, 2026-12-03 19:39 UTC (Tg 1230). Card: WEB-121. Build now; deploy only with owner OK.

## Owner's words
"The SMS that we are sending: let's have the ability to edit that so it would remain as-is, like it's in a frozen state, but when I click on it, it becomes editable."

## What to build (/leads card, "Text them the info")
1. Show the exact message that will be sent (current wording A, chosen interest + language + caller) as a read-only block, with a small "Edit" button (or click on the text).
2. Click → becomes an editable textarea, with live character count + SMS segment count (GSM-7 vs Unicode) and "Reset to standard text".
3. Send uses the edited text if edited, else the standard text. Server: accept optional `message` (trimmed, 1–600 chars, max 4 segments); keep every existing guard (env flag + admin switch, 24 h lock, max 3 numbers, do-not-call, 35 s timeout, no retry). The opt-out line ("Reply STOP to opt out" or the current equivalent) must always be on the final text: append it server-side if the edit removed it.
4. Log that the message was edited (store the sent text on the lead's info-text record if a field exists; if a migration would be needed, don't add one — say so in the Result).
5. EN/FR/ES for every new label.

## Rules
No deploy, no real texts. Don't touch pricing, admin, search.
## Checks
Lint, typecheck, tests (edited text sent; unedited = standard; STOP line enforced; length/segment limits; guards unchanged), build. Screenshots 380 + 1280 (frozen + editing) in `docs/test-reports/2026-12-03-r102/`. `## Result` here, STATUS, WEB-121 to Review.

## Result
- **What changed:**
  - `lib/leads/text-info.ts`: added `INFO_TEXT_MAX_CHARS = 600`, `infoTextOptOutLine(locale)`, `hasInfoTextOptOut(body)` (requires an opt-out verb or phrase with `STOP`, so unrelated words like `"stop by"` cannot bypass it), `ensureInfoTextOptOut(body, locale)`, and `validateCustomInfoText(raw, locale)` (trimmed, 1–600 chars, max 4 SMS segments in GSM-7 or Unicode/UCS-2, with STOP guaranteed). Extended `infoTextNoteLine` with an optional `editedText` parameter to log `(edited)` plus the single-line sent copy in `call_list.notes` while leaving unedited note lines unchanged.
  - `app/api/leads/text-info/route.ts`: accepts optional `message?: string`. When omitted (or equal to the standard text), sends standard wording A unchanged. When provided, trims, enforces the localized STOP opt-out line server-side if removed, validates 1–600 chars and `<= 4` segments (GSM-7 or Unicode), rejects invalid/over-limit messages with `400` (`bad_message`, `message_too_long`, `message_too_many_segments`) before reading the DB or sending, keeps every existing guard intact (leads cookie, verbal-yes consent, `LEADS_TEXT_INFO_ENABLED=1` + `VOIPMS_*` + `/admin` switch, do-not-call, 24 h lock, max 3 numbers, per-number `sms_optouts`, 35 s timeout, no retry), logs edited sends via `console.info("[leads] text-info edited", ...)`, records `(edited)` + the exact sent text in `call_list.notes`, and returns `{ edited, sentMessage }` alongside `{ lead, sid, results }`.
  - `components/leads/LeadsView.tsx`, `lib/i18n/leads-list.ts`, `app/globals.css`: the "Text them the info" message starts frozen as a read-only preview block showing the exact wording A message (for chosen interest, language, and caller) with a small **Edit** button (clicking either the text block or **Edit** unlocks it). Editing switches to an auto-focused textarea with live character count (`chars/600`), live SMS segment count + encoding (`GSM-7` vs `Unicode`), an **Edited** badge, **Reset to standard text** and **Done** buttons, an automatic STOP-append note if the edit removed STOP, and inline validation errors that disable Send when empty or over 600 chars / 4 segments. Every new label is translated in EN/FR/ES. Unedited sends omit `message`; edited sends pass `message`.
  - `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`, `tests/unit/leads-call-lists.test.ts`: +7 tests covering edited send, unedited standard send, EN/FR/ES STOP enforcement (incl. `"stop by"` false positive), 600-char / 4-segment limits (GSM-7 & Unicode), unchanged guards, edit logging, frozen→editable UI transitions, reset, and FR/ES labels.
- **Database note (no migration added):** `call_list` currently has `consent_text_at`, `consent_note`, `info_text_sent_at`, and `notes` (from migrations `0004` and `0014`), with no dedicated `info_text_body` / `info_text_edited` column. Per instructions, no DB migration was added; edited sends are logged on the server console and recorded in `call_list.notes` as `Info text sent (edited): ... Text: <exact sent message>`. If a separate structured column is wanted later, it can be added in a small nullable migration.
- **How it was checked:**
  - `npm run lint`: 0 errors / 0 warnings.
  - `npx tsc --noEmit`: clean.
  - `npm test`: **938 passed (91 files)** (+7 new tests).
  - `npm run build`: green (83 static pages + Proxy).
  - Headless Chrome screenshots at 1280 px and 380 px (frozen + editing, mocked `/api/leads`, 0 px horizontal overflow, 0 console/page errors) saved in `docs/test-reports/2026-12-03-r102/`:
    - `r102-leads-sms-frozen-1280.png`
    - `r102-leads-sms-editing-1280.png`
    - `r102-leads-sms-frozen-380.png`
    - `r102-leads-sms-editing-380.png`
  - Pricing, `/admin`, and search were not touched. No deploy, no real texts sent.
- **What's left:** HQ reviews `WEB-121` and screenshots, and deploys only after owner OK.
