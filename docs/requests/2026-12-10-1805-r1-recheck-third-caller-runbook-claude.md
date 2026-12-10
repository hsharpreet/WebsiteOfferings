# R1 · Re-check the 3rd-caller runbook against Retell's current API (before the live test)
- From: owner Tg 1900 (2026-12-10): ready for the 3rd-caller test with 3–4 callers. Card WEB-127, runbook `docs/runbooks/third-caller-test.md` (written 3 Dec from docs; never run).
- HQ pre-check 2026-12-10 18:00 UTC (read-only): `get-phone-number/+18557722650` now returns `inbound_agents: [{weight, agent_id: agent_fd22fd061d8e5870533ec8f934, agent_version: "latest_published"}]`, `phone_number_type: "custom"`, no `inbound_webhook_url`, `fallback_number` or `inbound_fallback_enabled` fields at all. Agent version 20, `is_published: false` on the draft, no `webhook_url` shown. Supabase `ai_lines` and `ai_live_calls` exist and are empty. `AI_CONCURRENCY_APPLY_RETELL` not set on live.

## Steps
- [ ] 1. Read Retell's current API docs (update-phone-number, inbound call webhook, call transfer/fallback, custom/SIP numbers, agent webhooks) and our code (`docs/25-ai-concurrency.md`, the concurrency/webhook code it points to). Decide: does our 3rd-caller forwarding still work with today's API for a custom (Twilio SIP) number? If not, what is the smallest change (code or settings) and is there a simpler supported way (e.g. Retell's own concurrency limit + transfer)?
- [ ] 2. Update `docs/runbooks/third-caller-test.md`: correct field names and commands, pre-check results above, the exact steps HQ runs (with rollback), and what the owner does (who calls when, what each caller should hear). Mark anything unverifiable. Tick; `## Result` (verdict: ready to test / needs a code change first, with the change listed as small steps).

## Rules
- Read-only: no API writes to Retell or Twilio, no env changes, no deploy. Docs only. Stop and write Result if near the $2 cap.
