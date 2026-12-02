# Leads: tailored "Text them the info" per interest (Website / Booking / AI / All)
- From: owner via Telegram, 2026-12-02 19:07 UTC (msg 1154)
- Agent: frontend-dev + backend-dev (small)

## Owner's words
"If they're interested only in a website, or a website plus booking system, or an AI receptionist, or all of them, our message could change. It would save us on SMS tokens and keep it to one text, and it would be more directed and tailored."

## Do
Builds on WEB-110 (r90, r92, r92b) and WEB-114 (r93, two codes CHRISTMAS50 / CHRISTMAS60).
1. On each `/leads` card, in "After the call", next to the consent box: a 4-way choice "They want: Website · Website + Booking · AI receptionist · All" (EN/FR/ES), default "All". Show a live preview of the text and its segment count under the choice.
2. `lib/leads/text-info.ts`: `leadInfoMessage(locale, prices, interest)` with interest `website | booking | ai | all`.
   - Single-plan texts: who we are, that plan's regular price, CHRISTMAS50 monthly price (cancel anytime), CHRISTMAS60 one line, demo link, 403-713-1007, Reply STOP. Aim for **1 segment (≤160 GSM-7 chars) in EN**; hard cap 2 segments in every language. Use the shortest demo link from `lib/short-links.ts` if one fits.
   - `all`: the existing ≤4-segment text.
   - All prices from `lib/pricing.ts`; FR/ES plain GSM-7 (no accented letters).
3. `POST /api/leads/text-info` accepts `interest` (validated; default `all`) and records it on the lead's notes line ("Info text sent: website").
4. Tests: every interest × locale stays inside its cap; prices come from constants; invalid interest → 400; default is `all`.
5. Put all 12 texts (4 interests × EN/FR/ES) with character and segment counts in `## Result`.

## Rules
No deploy, no real texts, no migration change if avoidable (notes field is enough). Lint, typecheck, full tests. Update `docs/STATUS.md` and the WEB-110 spec, add `## Result` here.
