# R1 · Re-check the 3rd-caller runbook against Retell's current API (before the live test)
- From: owner Tg 1900 (2026-12-10): ready for the 3rd-caller test with 3–4 callers. Card WEB-127, runbook `docs/runbooks/third-caller-test.md` (written 3 Dec from docs; never run).
- HQ pre-check 2026-12-10 18:00 UTC (read-only): `get-phone-number/+18557722650` now returns `inbound_agents: [{weight, agent_id: agent_fd22fd061d8e5870533ec8f934, agent_version: "latest_published"}]`, `phone_number_type: "custom"`, no `inbound_webhook_url`, `fallback_number` or `inbound_fallback_enabled` fields at all. Agent version 20, `is_published: false` on the draft, no `webhook_url` shown. Supabase `ai_lines` and `ai_live_calls` exist and are empty. `AI_CONCURRENCY_APPLY_RETELL` not set on live.

## Steps
- [x] 1. Read Retell's current API docs (update-phone-number, inbound call webhook, call transfer/fallback, custom/SIP numbers, agent webhooks) and our code (`docs/25-ai-concurrency.md`, the concurrency/webhook code it points to). Decide: does our 3rd-caller forwarding still work with today's API for a custom (Twilio SIP) number? If not, what is the smallest change (code or settings) and is there a simpler supported way (e.g. Retell's own concurrency limit + transfer)?
- [x] 2. Update `docs/runbooks/third-caller-test.md`: correct field names and commands, pre-check results above, the exact steps HQ runs (with rollback), and what the owner does (who calls when, what each caller should hear). Mark anything unverifiable. Tick; `## Result` (verdict: ready to test / needs a code change first, with the change listed as small steps).

## Rules
- Read-only: no API writes to Retell or Twilio, no env changes, no deploy. Docs only. Stop and write Result if near the $2 cap.

## Result
**Verdict: ready to test. No code change needed first.** Not proven live.
- Retell's current docs still list `PATCH /update-phone-number/{number}` with `fallback_number`, `inbound_fallback_enabled` and `inbound_webhook_url`, the fields our code sends. The inbound webhook covers imported numbers. Only the retired `inbound_agent_id` family changed (now `inbound_agents`), and our code does not use it.
- No simpler way: Retell's concurrency limit is per workspace, not per number, and the inbound webhook cannot transfer.
- Unverified: that the forward works on this Twilio SIP number; whether call 2 is forwarded too; that `inbound_webhook_url: null` clears the field.
- Settings needed on the day (HQ): account webhook, number's inbound webhook, TEST row in `ai_lines`, `AI_CONCURRENCY_APPLY_RETELL=1`.

**Changed:** `docs/runbooks/third-caller-test.md` (verdict, owner's call script with optional 4th caller, pre-check results, route check, new one-phone forward check 1.0, API commands, rollback, what to do if it fails), this file, `docs/BOARD.md`, `docs/STATUS.md`.

**Checked:** Retell docs read 2026-12-10 against `lib/ai-concurrency/` and both `app/api/retell/` routes. `npm test` 1141 passed, lint and `tsc --noEmit` clean. No Retell, Twilio, env or server calls were made.

**Left:** HQ runs the runbook with the owner and 3–4 callers.

**If it fails** (code change, small steps): call 2 forwarded: (1) turn backup mode on from `call_started` instead of inside the inbound webhook (`handle.ts`), (2) update the three tests, (3) deploy and retest. Forward never works: check the Twilio trunk allows transfers; otherwise ask the owner about a transfer-only agent.
