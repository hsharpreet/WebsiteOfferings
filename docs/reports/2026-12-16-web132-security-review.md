# WEB-132 call-back: security review of steps 2–6 (16 December 2026)

Reviewer: main session (Claude), unattended. Scope: `lib/callback/*`, the call-back change in `app/api/retell/events/route.ts`, migration 0018 (read only, not applied), `tests/unit/callback-demo.test.ts`.

**Verdict:** no high or medium problem found. Safe for step 7 (test site, flag unset). One low problem fixed.

## The seven checks
| # | Check | Result |
|---|---|---|
| 1 | Signature before any call-back logic | Pass. A bad or wrong-key signature gets 401: no slot release, no store row, no call. Test strengthened |
| 2 | Flag off, empty list, not allow-listed, number formats | Pass. The flag must be exactly `1`. Only strict E.164 entries are kept and the caller must match exactly, so spaces, dashes or a missing `+` call nobody. The client checks the list again. `CALLBACK_AGENT` is null, so production cannot call yet. Format tests added |
| 3 | Duplicate or concurrent events | Pass. One insert-or-ignore on the `inbound_call_id` primary key, before Retell is called. Plus Retell's idempotency key. Tests added for two events at once and for the real store's request |
| 4 | Quiet hours, Alberta time, DST | Pass. `America/Regina` (UTC-6 all year), as the spec records for Alberta since 1 November 2026. Tests added on the old 2027 clock-change dates |
| 5 | No numbers or keys in logs | Fixed (finding 1) |
| 6 | Migration | Pass. RLS on, no policies, revoked from public, anon and authenticated, granted to `service_role` only, `inbound_call_id` primary key (unique) |
| 7 | Errors never break slot release | Pass. The slot is released first and `handleCallback` catches everything. Test added with a failing store |

## Findings
| # | Severity | Finding | Fixed |
|---|---|---|---|
| 1 | Low | `handle.ts` logged the whole error. A JSON parse error on a Retell or database reply can quote part of that reply, which can hold a phone number. Now only our own error codes, or the error type, are logged | Yes, with a test |
| 2 | Low | The database calls have no timeout. A hung database could delay the webhook reply past Retell's limit and cause a resend. The slot is already released and the unique key stops a second call | No. `lib/db.ts` is shared and outside this review |
| 3 | Low | "7 days" is only enforced when a new row is written, so the last rows stay until the next call-back. Today they can only hold allow-listed numbers | No. Add a scheduled clean-up before any customer number is allowed |
| 4 | Info | No per-number cooldown: each short inbound call gets one return call. A spoofed caller ID of an allow-listed number would ring that phone each time | No. Matches the spec; fine for the owner's phone only. Decide before selling it |

## Not covered
- No live Retell or database call; the migration was not applied, so the SQL is checked by reading it.
- The `security-reviewer` and `qa-tester` agents were not run (small change, $2 cap).
