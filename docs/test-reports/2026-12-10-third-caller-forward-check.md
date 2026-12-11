# 3rd-caller test: forward check (runbook section 1.0), 2026-12-10 evening MT

**Result: FAIL at 1.0. Sections 1.1–3 not run. Everything rolled back.**

## What happened
- Account webhook set by the owner (was empty). First Save → 401 (signed with the other API key); owner moved the Webhook badge to the Bookfront key → Retell test OK. Kept (harmless: only frees slots on `call_ended`).
- 03:49–04:04 UTC: `fallback_number` = owner's VoIP.ms line, `inbound_fallback_enabled` = true. Owner called (855) 772-2650 from a mobile: caller heard "the customer you are calling is unavailable". VoIP line did not ring.
- Owner checks: AI answers normally with fallback off; VoIP line rings on a direct call.
- 04:08–04:09 UTC: retried with a mobile number as the target. Same result.
- Fallback turned off and number removed after each try (`inbound_fallback_enabled` false, no `fallback_number`). No `ai_lines` row, no inbound webhook, `AI_CONCURRENCY_APPLY_RETELL` never set.

## Cause (Twilio evidence, read-only)
- Twilio call log: each try = `trunking-originating` completed (caller → Retell), then `trunking-terminating` **failed**, 0 s, From = the original caller's number, To = the forward target.
- Twilio Monitor alerts: **32204 "Invalid Caller ID"** on every terminating leg (5 alerts, 04:04–04:09 UTC).
- So Retell's backup mode places the forwarded leg out through our Twilio Elastic SIP trunk (`termination_uri` bookfront-retell.pstn.twilio.com) presenting the **caller's** number. Twilio termination only accepts a caller ID that is a number on our Twilio account (or a verified caller ID), so it rejects it. Risk 1 in the runbook, now confirmed with a reason.

## Options (not done; research next)
1. Make the forwarded leg show our own number (the (855) or another Twilio number): check whether Retell's fallback / number settings can set the outbound caller ID, or a Twilio trunk setting can rewrite it.
2. Forward through Twilio itself instead of Retell backup mode (e.g. a Twilio-side fallback/TwiML for the 3rd call), which can set `callerId` to our number.
3. Transfer-only agent with a transfer tool that shows our number (runbook "If it fails"), uses AI minutes, owner OK needed.
Downside of 1–2: the shop sees our number, not the client's, unless the text/whisper says who is calling.

## Left behind on purpose
- Retell account webhook → https://bookfront.ca/api/retell/events (Bookfront key). Remove if the owner prefers.
- `/root/third-caller.sh` and `/root/.third-caller.env` (forward number) on the VPS: delete when the test is finished.
