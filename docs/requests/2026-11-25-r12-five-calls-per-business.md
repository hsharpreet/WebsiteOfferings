# Run 12: enforce "5 calls at once per business" for Custom AI Receptionist agents

## Context (HQ's clean brief)
The pricing page promises **5 calls at once per business**. Retell's limit is **20 concurrent calls per workspace**, shared by every agent; each extra slot is **$8/month** (`docs/research/2026-11-24-pricing-checkout-research.md` §5). Today nothing stops one busy shop from using all 20 and starving the others. The owner said yes to enforcing it (2026-11-24).

## Do
1. **Research first** (Retell docs, quoted with links; mark anything unverified): can concurrency be capped **per agent or per phone number** in Retell itself? If yes, document the setting and use it.
2. If not, design our own guard: Retell call webhooks (`call_started` / `call_ended`, or the inbound webhook that can reject or transfer) keep a live count per business in Supabase. The 6th simultaneous call **forwards to the shop's own phone number** (ADR 0021 says overflow forwards to the shop's phone), or plays a short "please hold or call back" message if no number is set.
3. Build it with tests (simulate 6 calls → the 6th is forwarded). Additive migration only.
4. Add `docs/25-ai-concurrency.md`: how it works, and the cost rule for the owner: free 20 slots per workspace, +$8/month per extra slot, so buy more slots only when the busiest-hour total exceeds 20 (example table at 4, 8 and 20 shops).

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Don't deploy; don't change the live Retell agent. Append a `## Result`.

## Result

Retell cannot cap concurrency per agent or per phone number. The 20 slots are per workspace. The inbound webhook can reject a call. It has no transfer field. Quoted in `docs/25-ai-concurrency.md` (checked 2026-11-25).

Built WEB-062. Each business in `ai_lines` gets 5 simultaneous AI calls. The 6th is a forward to `shop_phone_e164`. No shop phone: the agent’s first line is “Please hold, or call back in a few minutes. All of our lines are busy.” A retry of the same `call_id` does not take a second slot. Another shop is not blocked. Numbers that are not in the table (the 855 sales line) are left alone.

The real Retell forward is backup mode on that number (`fallback_number` + `inbound_fallback_enabled`). It runs only when `AI_CONCURRENCY_APPLY_RETELL=1`. That flag is off. This run did not call Retell and did not edit the live agent. The call already inside the webhook is not transferred by that PATCH. That limit is written in `docs/25`.

Changed: `supabase/migrations/0008_ai_concurrency.sql`, `lib/ai-concurrency/` (`logic.ts`, `memory-ledger.ts`, `supabase-ledger.ts`, `fallback.ts`, `handle.ts`, `server.ts`, `concurrency.test.ts`), `app/api/retell/inbound/route.ts`, `app/api/retell/events/route.ts`, `tests/unit/retell-concurrency-route.test.ts`, `lib/db.ts`, `.env.example`, `docs/25-ai-concurrency.md`, `docs/decisions/0025-five-calls-per-business.md`, `docs/specs/WEB-062-ai-concurrency.md`, `docs/04-data-model.md`, `docs/06-pricing.md`, `docs/tickets/parking-lot.md`, `docs/BOARD.md`, `docs/STATUS.md`.

Checked: `npm run lint` (0 errors, 1 pre-existing img warning in `CarScrollScene.tsx`), `npm run typecheck` (clean), `npm test` (312/312), `npm run build` (green, 47 routes). No page changed, so no browser pass. Not deployed.

Left: HQ runs migration 0008, inserts one `ai_lines` row per shop, sets the inbound webhook to `https://bookfront.ca/api/retell/inbound` and the events webhook to `https://bookfront.ca/api/retell/events`, then sets `AI_CONCURRENCY_APPLY_RETELL=1`. Buy extra Retell slots at $8 USD each only when the busiest hour across shops goes over 20. Four shops at 5 fill the free 20.
