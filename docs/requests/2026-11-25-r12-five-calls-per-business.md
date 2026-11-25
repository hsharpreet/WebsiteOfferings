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
