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
