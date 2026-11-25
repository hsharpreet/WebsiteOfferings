# Run 22 (Claude): fix VoIP.ms replies (STOP got no reply) and bring docs 23/24 up to date

- From: owner via Telegram, 2026-11-25 16:21 UTC. Small, urgent; goes to test then live.

## Owner's words (for the record)
> moving on to the file number 23 and 24 on VOIPMS, I'm not sure if it has up-to-date information or steps in it because I have already enabled API and gave you the API password day before yesterday. And I did the new steps that you mentioned on the callback URL, and I changed the secret only, and I did not put anything in the from or to field and message and ID. I left as is and I put it there, and I tried sending stop from my phone. It did not return anything back from me. This secret that I'm using is taken from the environment file [...] Could you please take a look at that and make sure the files and the steps for me are updated at the same time?

## What HQ found (verified on the server, 2026-11-25 16:25 UTC)
- The callback works: VoIP.ms called `GET /api/sms/voipms?secret=…&from=…&to=…&message=STOP&id=…` at 16:18 and we answered `ok` (200). The owner's setup is correct (the `{FROM}`, `{TO}`, `{MESSAGE}`, `{ID}` placeholders stay as they are; VoIP.ms fills them).
- The **reply** failed. Log: `[sms] voipms unreachable SyntaxError: Unexpected token '<', "<?xml vers"...`. Cause: `sendSmsVoipms` in `lib/sms.ts` POSTs `application/x-www-form-urlencoded`. VoIP.ms's `rest.php` answers that with a **SOAP XML fault**. HQ tested from the server with `getBalance`: urlencoded POST → SOAP XML; **multipart/form-data POST → JSON success**; GET with query string → JSON success.

## Do
1. `lib/sms.ts` `sendSmsVoipms`: send the body as `FormData` (multipart), no manual Content-Type header (fetch sets the boundary). Keep the password out of the URL and logs. Read the response as text first, then `JSON.parse` in a try; if it is not JSON, log `"[sms] voipms non-JSON reply"` with the first 80 characters (never the password) and return `{ ok: false, error: "bad_reply" }`.
2. Check any other VoIP.ms call in the codebase (grep `rest.php`, `VOIPMS_URL`) for the same issue and fix it the same way.
3. Tests: mock fetch; assert the body is a `FormData` with `method=sendSMS`, `did`, `dst`, `message`; a non-JSON (XML) reply returns `bad_reply` and does not throw.
4. Docs, written for the owner, short and true **as of today**:
   - `docs/23-voipms-setup.md`: mark what is done (API enabled, server IP allowed, API password set, callback URL set with the secret from `/opt/bookfront/.env`, `VOIPMS_DID` on live since 2026-11-25). Section d): the exact URL shape, and say plainly: paste it as is, replace only `YOUR_SECRET`, leave `{FROM}`, `{TO}`, `{MESSAGE}`, `{ID}` exactly as written. How to test: text STOP → you get "Bookfront: You're unsubscribed…", text START → "You're opted back in…". Remove steps that are already done or move them under "Done".
   - `docs/24-voipms-email-and-api-login.md`: mark section 1 (email) as sent 2026-11-25 and section 2 (API login) as fixed 2026-11-24; keep them as history, short.
5. Note for the owner in the Result: after this ships, text START (they are currently opted out because their STOP was recorded), then STOP again to test both replies.

## Hard rules
- Don't touch Twilio code paths. Don't change the opt-in wording. Don't deploy. Never print secrets.
- Card WEB-070 in Review on `docs/BOARD.md`.

## Checks
`npm run lint`, `npm run typecheck`, `npm test`, **`npm run build`**. Append `## Result`.

## Result
- `lib/sms.ts` `sendSmsVoipms`: body is now multipart `FormData` (no manual Content-Type). Reply is read as text, then parsed; non-JSON logs `[sms] voipms non-JSON reply` (first 80 chars, password masked) and returns `bad_reply`. No other VoIP.ms call exists (grep `rest.php`/`VOIPMS_URL`: only this one).
- `lib/sms-voipms.test.ts`: asserts `FormData` with method/did/dst/message, no headers, and XML reply gives `bad_reply` without throwing.
- Docs: `docs/23-voipms-setup.md` (exact callback URL, test steps, Done list) and `docs/24-...` (email sent 2026-11-25, API login fixed 2026-11-24, history only).
- Checks: lint 0 errors, typecheck clean, 337/337 tests, build green. Twilio paths untouched. Not deployed.
- Left: HQ deploys. Then text START (you are opted out), then STOP, to test both replies. Balance top-up and low-balance alert still open (doc 23 e).
- Notes: the first multi-step doc edit via a script was blocked by permissions; done with plain edits. Notion sync skipped (no approval surface for it this run).
