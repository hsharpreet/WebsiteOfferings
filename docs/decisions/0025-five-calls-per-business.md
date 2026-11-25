# 0025 Five calls at once, enforced in our app

Date: 2026-11-25 · Owner already said yes (2026-11-24). ADR 0021: overflow goes to the shop's phone.

- Retell cannot cap concurrency per agent or per phone number. The 20 slots are per workspace ([docs](https://docs.retellai.com/deploy/concurrency)). The inbound webhook can reject, not transfer.
- We count live calls ourselves (`ai_lines`, `ai_live_calls`, migration 0008). The 6th call is a forward to `shop_phone_e164`. No shop phone: a short hold line.
- Turning on Retell's number fallback (`inbound_fallback_enabled`) waits for `AI_CONCURRENCY_APPLY_RETELL=1`. That edits the number, not the saved agent.
- Code: `lib/ai-concurrency/`, `app/api/retell/inbound`, `app/api/retell/events`. How it works and the $8 slot rule: `docs/25-ai-concurrency.md`.
