# WEB-062 Five calls at once per business

Request: docs/requests/2026-11-25-r12-five-calls-per-business.md · Owner said yes 2026-11-24 (ADR 0021 overflow goes to the shop's phone).

Retell's 20 simultaneous calls are shared by every agent in the workspace. One busy shop must not take all of them. Each business gets 5. The 6th call is forwarded to the shop's own phone, or hears a short hold line when no phone is set.

## Steps

- [x] 1. Research Retell docs: can concurrency be capped per agent or per phone number? Quote the pages in `docs/25-ai-concurrency.md`. Do not change the live agent.
- [x] 2. Migration `0008`: `ai_lines` and `ai_live_calls`, RLS on, no policies, claim and release functions. Additive only.
- [x] 3. Decision and in-memory ledger, with a test: 6 calls, the 6th is forwarded. A shop with no phone gets the hold line. Another shop is unaffected. A retry does not take a second slot.
- [x] 4. `POST /api/retell/inbound` and `POST /api/retell/events`. Verify `X-Retell-Signature`. Inbound database errors fail open so a blip does not drop the call.
- [x] 5. Fallback switch (`fallback_number` + backup mode) only when `AI_CONCURRENCY_APPLY_RETELL=1`. This run does not call Retell.
- [x] 6. `docs/25-ai-concurrency.md`, ADR 0025, data model, `.env.example`.
- [x] 7. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Not deployed.

## Acceptance

- Six simulated calls for one business: the first five are accepted, the sixth is forwarded to the shop phone stored on the line.
- No shop phone: the sixth response carries the hold sentence, not a forward.
- A second business with a free line is accepted while the first is full.
- The same `call_id` sent again does not increase the count.
- Unknown numbers (the Bookfront sales line is not in `ai_lines`) are left alone.
- A bad or missing Retell signature is rejected.
