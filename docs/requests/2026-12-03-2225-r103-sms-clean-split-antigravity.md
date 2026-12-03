# r103 Info texts: split long messages cleanly with (1/3) (2/3) (3/3)
- From: owner via Telegram, 2026-12-03 22:22 UTC (Tg 1258). Card: WEB-122. Deploy only with owner OK.

## Owner's words + what arrived on his phone (VoIP.ms cut every 160 chars, mid-sentence)
"I received three SMS which were broken down in a weird way. Can we break it down a little bit nicely, because we know the SMS character limit, and maybe add something like 1/3, 2/3 and 3/3."
SMS 1: "Hi, it's Kimmi from Bookfront. We build a custom website, online booking with text confirmations, and an AI receptionist that answers and books calls for you"
SMS 2: "24x7. Christmas deal for the first 100 businesses: CHRISTMAS60 = 60% off, websites from $20/mo (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime."
SMS 3: "7-day full refund. Pricing: bookfront.ca/pricing Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out."

## Build
1. Before sending (both standard and edited texts), if the text is longer than one SMS, split it ourselves into parts that each fit ONE SMS including the label (GSM-7: ≤160 chars per part incl. label; Unicode: ≤70). Split at sentence ends first, then at a space; never inside a word, link, phone number, or code (CHRISTMAS50).
2. Label each part at the start: "(1/3) ", "(2/3) ", "(3/3) ". Single-part messages get no label.
3. Send parts in order to each number, one VoIP.ms call per part, sequential (await each). If a part fails/times out, stop the remaining parts for that number and report which part failed (no auto-retry). 35 s timeout per part.
4. The "Reply STOP to opt out" line must be in the LAST part, whole.
5. The editor's counter (r102) shows "3 texts" using the same split function so what you see = what is sent. Show a small preview of the parts.
6. Same for FR/ES texts. Keep all guards from r100–r102.
## Checks
Lint, typecheck, tests (the exact owner sample above splits into 3 clean parts at sentence boundaries with labels, each ≤160; STOP in last part; Unicode case; failure mid-way stops), build. No deploy, no real texts. `## Result`, STATUS, WEB-122 to Review.

## Result
### What changed
- `lib/leads/text-info.ts`: Added shared `splitInfoText()`, `infoTextPartUnits()`, `infoTextPartLimit()`, and optional `partsSent` / `partsTotal` / `failedPart` fields on `InfoTextRecipientResult`. Splits any multi-part standard or edited SMS before sending so each part fits ONE standalone SMS including its `(1/N) ` label (GSM-7 `<= 160` septets; Unicode `<= 70` UTF-16 units). Single-part texts get no label. Breaks at sentence ends first, then clause punctuation / spaces (never inside a word, link, phone number, or promo code like `CHRISTMAS50`), and isolates the trailing EN/FR/ES STOP opt-out line as an atomic final unit so it always stays whole in the last part.
- `app/api/leads/text-info/route.ts`: Splits the final message with `splitInfoText()` and sends parts sequentially (`await sendSmsVoipms(e164, part)` — one VoIP.ms call per part, 35 s timeout per part, zero auto-retries). On mid-way failure or timeout, stops remaining parts for that number, reports `failedPart`, `partsSent`, and `partsTotal` (`504 sms_timeout` or `502 text_failed`; `422 not_sms` only when part 1 fails as non-SMS), and skips the 24-hour lock. Returns `parts` on 200 success. All r100–r102 guards untouched.
- `components/leads/LeadsView.tsx`, `lib/i18n/leads-list.ts`, `app/globals.css`: Wired `splitInfoText()` directly into the `/leads` SMS box so the live counter shows `"N texts"` (FR/ES `"N textos"`) matching the exact parts sent, renders a compact parts preview list showing every `(k/n)` text with `units/limit` when split into 2+ parts, and shows localized mid-way part failure/timeout messages.
- `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`, `tests/unit/leads-call-lists.test.ts`: Added +7 tests covering the exact owner sample, all 12 standard EN/FR/ES texts, single-part no-label behavior, Unicode `<= 70` splitting with STOP whole in the last part, strict sequential sending order, mid-way failure/timeout stop + `failedPart` reporting (no retry, no 24 h lock), and `/leads` counter + parts preview UI.

### Exact split of the owner sample (note on 4 parts vs 3 parts)
In the exact approved 435-char EN "All" text, sentences 1 + 2 alone are **163 chars** (`+ 6` for `(1/3) ` = 169 > 160), and sentence 3 is **154 chars** (`+ 6` = 160), so clean sentence-boundary splitting with `<= 160` chars per part produces **4 clean texts** (wording A kept verbatim; all 9 single-interest EN/FR/ES texts split into **3 clean texts** `(1/3)`–`(3/3)`):
1. `[36/160]` `(1/4) Hi, it's Kimmi from Bookfront.`
2. `[138/160]` `(2/4) We build a custom website, online booking with text confirmations, and an AI receptionist that answers and books calls for you 24x7.`
3. `[160/160]` `(3/4) Christmas deal for the first 100 businesses: CHRISTMAS60 = 60% off, websites from $20/mo (year prepaid), or CHRISTMAS50 = 50% off monthly, cancel anytime.`
4. `[122/160]` `(4/4) 7-day full refund. Pricing: bookfront.ca/pricing Demos: bookfront.ca/demos Call 403-713-1007. Reply STOP to opt out.`

*(If you want EN "All" to arrive as 3 texts instead of 4, trimming 9 chars from sentences 1–2 — e.g. shortening `"Hi, it's Kimmi from Bookfront. We build a custom website..."` by 9 chars — will make it `(1/3)`–`(3/3)` automatically.)*

### How it was checked
- `npm run lint` — 0 errors, 0 warnings
- `npx tsc --noEmit` — clean
- `npm test` — **945 passed (91 files)** (+7 tests)
- `npm run build` — green (83 static pages + Proxy)
- No deploy, no real SMS sent, no DB migration needed.

### What's left
- `WEB-122` moved to **Review** in `docs/BOARD.md` and logged in `docs/STATUS.md`. Deploy only with owner OK.
