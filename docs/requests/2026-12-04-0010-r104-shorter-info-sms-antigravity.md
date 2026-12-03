# r104 Shorter, easier-to-read info texts (all 12: EN/FR/ES × website / booking / AI / all)
- From: owner via Telegram, 2026-12-03 23:34 UTC (Tg 1282). Card: WEB-123. Builds on r103 (clean split with (1/N) labels, HQ PASS, not yet live) — ship together.
## Owner's words
"Let's make it three, not just because it's cheaper, but because it's easier to read. We don't want it too long. Trim the text messages, all versions. Remember we have different versions: website-only client, website plus booking system, and the last one is AI receptionist. Let's look at all the SMS wordings and make them easier to read."
## Targets (after r103 splitting, labels included)
- Single-interest texts (website, booking, AI): **2 texts** max.
- "All services": **3 texts** max. Owner-approved start for EN "all" (option B): "Hi, it's Kimmi from Bookfront. We build custom websites, online booking with text confirmations, and an AI receptionist that answers and books calls 24x7."
- Short sentences, one idea each, plain words; each text should read well on its own.
## Must keep (facts from `lib/pricing.ts`, never invent)
Caller name + Bookfront · what that plan does · the right price "from" line for that plan · Christmas codes CHRISTMAS50 (50% off monthly, cancel anytime) / CHRISTMAS60 (60% off, year prepaid), first 100 businesses · 7-day full refund · bookfront.ca/pricing (+ /demos where it fits) · 403-713-1007 · "Reply STOP to opt out" (FR/ES equivalents) whole in the last text. Plain GSM-7 characters only (no accents/curly quotes — keep the existing ASCII rule). FR = Canadian French, ES = Latin American Spanish.
## Deliver
Update the 12 templates in `lib/leads/text-info.ts` + tests (each template's part count meets the target; STOP last; GSM-7 only). Put all 12 final texts, split exactly as sent with (k/N), in the `## Result` so HQ and the owner can read them. Lint, typecheck, tests, build. No deploy, no real texts. STATUS, WEB-123 to Review.
