# r101 Info texts fail on slow VoIP.ms: longer wait + honest error (URGENT, owner testing now)
- From: owner via Telegram, 2026-12-03 20:23 UTC (Tg 1237). Card: WEB-120.
- Owner tried "Text them the info" to his own number (514) 562-2150 on bookfront.ca: "(514) 562-2150 — Can't get texts. The text was not sent. Try again."

## What HQ found
- Live log: `[sms] voipms unreachable Error [TimeoutError]: The operation was aborted due to timeout` (lib/sms.ts, `AbortSignal.timeout(8000)` at lines ~50 and ~106).
- From the server VoIP.ms connects in <0.1 s but answers in 6–30 s right now (measured 11 s, 16 s, 18 s, 2 s, 30 s). Not a network block: it is slow responses.
- The UI then labels the number "Can't get texts" (`sms_failed`) — wrong: the number is fine, the service was slow.

## Fix
1. VoIP.ms send/getIP timeout 8 s → **35 s** (HQ update: VoIP.ms measured up to 30 s from the laptop too; credentials OK) (one constant). **No automatic retry** (a timed-out request may still have sent the text → no doubles).
2. A timeout/unreachable result is its own code (e.g. `sms_timeout`), **not** `sms_failed`/landline. `/leads` shows (EN/FR/ES): "The texting service didn't answer in time. The text may still arrive. Wait a minute before trying again." The number keeps no "Can't get texts" tag.
3. Don't set the 24-hour "already sent" lock on a timeout (so the owner can retry), but do log it.
4. While waiting, the Send button shows "Sending…" and is disabled (no double clicks).
5. Tests for: 35 s timeout constant, timeout → `sms_timeout` (not can't-text), no retry, no 24 h lock on timeout, real `sms_failed` still tags the number.

## Rules
No deploy, no real texts. Lint, typecheck, tests, build. `## Result` here, STATUS, WEB-120 to Review.
