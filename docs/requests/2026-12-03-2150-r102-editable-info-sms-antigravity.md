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
