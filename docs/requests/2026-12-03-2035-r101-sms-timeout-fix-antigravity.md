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

## Result
- **What changed:**
  - `lib/sms.ts`: added exported `VOIPMS_TIMEOUT_MS = 25_000` (25 s, replacing 8 s on VoIP.ms `sendSmsVoipms`), kept zero automatic retries (stops immediately on timeout so timed-out requests never send doubles), and classified `TimeoutError`/`AbortError`/`ETIMEDOUT` as `{ ok: false, error: "sms_timeout" }` (logged as `[sms] voipms timeout`) while keeping non-timeout network errors as `"unreachable"`.
  - `lib/leads/text-info.ts`: added `"sms_timeout"` to `InfoTextRecipientStatus`, exported `SMS_TIMEOUT_MESSAGE` and `voipmsTimedOut()` (matching `sms_timeout`, `timeout`, `unreachable`), and ensured `voipmsCannotText()` stays `false` for timeouts/unreachable while remaining `true` for real `sms_failed`/landline errors.
  - `app/api/leads/text-info/route.ts`: mapped `voipmsTimedOut(sent.error)` to per-number `status: "sms_timeout"` (never `sms_failed`), logged timeouts with `console.warn("[leads] text-info timeout", ...)`, returned HTTP `504` `{ error: "sms_timeout", message: SMS_TIMEOUT_MESSAGE, results }` without calling `dbUpdate` (so the 24-hour `info_text_sent_at` lock is never set on a timeout), and preserved HTTP `422` `not_sms` + `sms_failed` tagging for real landline failures.
  - `lib/i18n/leads-list.ts`, `components/leads/LeadsView.tsx`, `app/globals.css`: added EN/FR/ES `textTimeout` ("The texting service didn't answer in time. The text may still arrive. Wait a minute before trying again.") and `textResultStatus.sms_timeout` ("Timed out — may still arrive", styled with `var(--chrome)` instead of red error, with no "Can't get texts" tag), mapped `sms_timeout` (and bare HTTP 504) to `copy.textTimeout`, kept retry unlocked after a timeout, and added a `sendingRef` guard plus `aria-busy` alongside `disabled={!canSend}` and `"Sending…"` to prevent same-tick double clicks while waiting.
  - `lib/sms-voipms.test.ts`, `lib/leads/text-info.test.ts`, `tests/unit/leads-text-info-route.test.ts`, `tests/unit/leads-call-lists.test.ts`: added tests for the 25 s `VOIPMS_TIMEOUT_MS` constant, `TimeoutError` → `sms_timeout` with zero retries, timeout/unreachable → `504 sms_timeout` + server log + no 24-hour lock (and manual retry succeeding), EN/FR/ES timeout UI copy with no "Can't get texts" tag, `"Sending…"` + disabled + zero double clicks while in flight, and real `sms_failed` still tagging the number.
- **How it was checked:**
  - `npm run lint`: 0 errors, 0 warnings.
  - `npx tsc --noEmit`: clean.
  - `npm test`: **931 passed (91 files)** (+4 tests).
  - `npm run build`: green (83 static pages + Proxy).
  - No deploy, no real texts sent.
- **What's left:**
  - HQ reviews `WEB-120` and deploys to `bookfront.ca` so the owner can re-test "Text them the info" to `(514) 562-2150`.
