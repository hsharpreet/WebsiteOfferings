# Runbook: 3rd-caller forwarding test on the Bookfront (855) line

Card WEB-127, D-026 = A. **HQ runs this on the live server with the owner present.** Written
2026-12-03, re-checked against Retell's docs and our code on 2026-12-10. No write step here has been
run. Background: `docs/25-ai-concurrency.md`.

**Verdict (2026-12-10): ready to test, no code change needed first.** Retell's
[Update Phone Number](https://docs.retellai.com/api-references/update-phone-number) still takes
`PATCH /update-phone-number/{number}` with the flat fields our code sends (`fallback_number`,
`inbound_fallback_enabled`), plus `inbound_webhook_url`. Only live calls can prove that the forward
works on this Twilio SIP number, so section 1.0 checks that first with one phone.

| Item | Value |
|---|---|
| Number | `+18557722650` (Twilio toll-free, imported into Retell over SIP) |
| Agent | `agent_fd22fd061d8e5870533ec8f934`. **Do not edit or publish it** |
| Forward target | `<OWNER_MOBILE>`, E.164 like `+1XXXXXXXXXX`. Never commit the real number |
| Phones needed | 3 callers, plus the owner's mobile. The owner's mobile must not be one of the callers |
| Time | About 30 minutes, at a quiet hour. Real callers are affected while this is on |

## What the owner does

Have ready: your mobile (it receives the forwarded calls, so it does **not** call in) and 3 other
phones with 3 people. A 4th caller is optional. Allow about 30 minutes at a quiet hour. Give HQ your
mobile number privately.

| When HQ says | Who | Should hear |
|---|---|---|
| "Quick check" (1.0) | Phone 1 calls (855) 772-2650 | Ringing, then **your mobile rings**. Answer, say hello, hang up. No AI |
| "Single call" (section 2) | Phone 1 calls, talks 20 s, hangs up | The normal AI greeting |
| "Go caller 1" | Phone 1 calls and keeps talking | The AI |
| "Go caller 2" (after 1 hears the AI) | Phone 2 calls and keeps talking | The AI |
| "Go caller 3" (after 2 hears the AI) | Phone 3 calls | Ringing, then **your mobile rings** and you talk to each other. No AI |
| "Go caller 4" (optional; first end your call with 3) | Phone 4 calls, while 1 and 2 are still on | Same as phone 3 |
| "3 and 1 hang up", then 10 s later "1 call again" | Phones 3 and 1, then 1 | Phone 1 gets the AI again |
| "Everyone hang up" | All | Done |

Tell HQ what each phone heard, how long it rang, and which caller ID your mobile showed.

## Read first: what could go wrong

1. **The forward may not work on this number.** It is a `custom` number (imported over SIP from
   Twilio). Retell's docs state no restriction on fallback for custom numbers, but do not say how the
   forwarded leg is placed or what the Twilio trunk needs (outbound termination, SIP REFER).
   **Unverified** until 1.0. **Do not change the number's Messaging settings in Twilio.**
2. **Call 2 might be forwarded too.** Backup mode is turned on while call 2 is still waiting on our
   webhook. Retell's docs do not say whether that call is affected. **Unverified** until section 3.
3. **Backup mode can stick on.** Only a `call_ended` event turns it off. If that event is lost, every
   caller goes to the owner's mobile, so no new AI call can end and clear it. The 3-hour stale rule
   does **not** turn it off. See section 4.
4. `AI_CONCURRENCY_APPLY_RETELL=1` applies to **every** row in `ai_lines`, not only this one.

**Why not Retell's own limit?** Its concurrency limit is per workspace (20 by default), not per
number or agent ([concurrency](https://docs.retellai.com/deploy/concurrency)), so it cannot mean "2
calls for one shop". The inbound webhook works on imported numbers and can reject a call, but cannot
transfer it ([inbound webhook](https://docs.retellai.com/features/inbound-call-webhook)). Our number
switch stays the smallest option.

## 0. Pre-checks (change nothing)

**Already seen by HQ, 2026-12-10 18:00 UTC (read-only):**

| Check | Result |
|---|---|
| `phone_number_type` | `custom` |
| `inbound_agents` | `[{agent_id: <the agent above>, agent_version: "latest_published", weight}]` |
| `inbound_webhook_url`, `fallback_number`, `inbound_fallback_enabled` | Not in the response. Read as unset (the docs do not say unset fields are omitted), so rollback empties them |
| Agent | Version 20, draft `is_published: false` (calls use the latest published version; do not publish). No `webhook_url` shown |
| Supabase | `ai_lines` and `ai_live_calls` exist, both empty |
| `AI_CONCURRENCY_APPLY_RETELL` | Not set on live |

The old `inbound_agent_id` field was retired
([notice](https://docs.retellai.com/deprecation-notice/2026/03-31_phone_number_agent_fields));
`inbound_agents` replaces it. Our code does not use either.

Still to check on the day: the **account** webhook (dashboard), and that both routes are live:

```bash
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://bookfront.ca/api/retell/inbound -d '{}'
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://bookfront.ca/api/retell/events -d '{}'
```

Expected `401` twice (unsigned request refused). `404` = the code is not deployed; `501` = no
`RETELL_API_KEY`. Stop on either.

On the VPS. This loads the key without printing it:

```bash
cd /opt/bookfront
KEY=$(grep -E '^RETELL_API_KEY=' .env | cut -d= -f2-)
curl -s https://api.retellai.com/get-phone-number/%2B18557722650 -H "Authorization: Bearer $KEY"
curl -s https://api.retellai.com/get-agent/agent_fd22fd061d8e5870533ec8f934 -H "Authorization: Bearer $KEY" | grep -o '"webhook_url":[^,}]*'
docker exec bookfront printenv AI_CONCURRENCY_APPLY_RETELL || echo "flag not set"
```

Write down, outside the repo, the number's current `inbound_agents` (and `inbound_webhook_url`,
`fallback_number`, `inbound_fallback_enabled` if they now appear), plus the agent's `webhook_url` and
the account webhook (Retell dashboard, system settings, Webhooks tab). Rollback needs them.

In the Supabase SQL editor:

```sql
select to_regclass('public.ai_lines') as ai_lines, to_regclass('public.ai_live_calls') as ai_live_calls;
select business_name, retell_phone_e164, retell_agent_id, max_concurrent, shop_phone_e164 is not null as has_shop_phone from ai_lines;
```

**Stop and report if:**
- either table is missing (apply `0008`, then `0010`, only with the owner's OK);
- a row already exists for `+18557722650`;
- other rows exist that must not start forwarding (risk 4);
- the number already has an inbound webhook, or the account or agent already has a call webhook,
  pointing somewhere else. Do not overwrite it;
- the number has no inbound agent set. If our webhook failed, Retell would then drop the call. With
  an agent set, Retell connects that agent after 3 failed attempts of 10 s each
  ([inbound webhook](https://docs.retellai.com/features/inbound-call-webhook)).

`RETELL_API_KEY` must be the key with the **webhook** badge in Retell, or both routes answer 401
([secure webhook](https://docs.retellai.com/features/secure-webhook)).

## 1. Setup, in this order

### 1.0 Forward check with one phone (about 2 minutes)

This tests risk 1 before anything else is set up. While it is on, every caller goes to the owner's
mobile. Replace `<OWNER_MOBILE>`.

```bash
cd /opt/bookfront
KEY=$(grep -E '^RETELL_API_KEY=' .env | cut -d= -f2-)
URL=https://api.retellai.com/update-phone-number/%2B18557722650
curl -s -X PATCH $URL -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"fallback_number": "<OWNER_MOBILE>", "inbound_fallback_enabled": true}'
```

The reply should show both fields. Phone 1 calls: the owner's mobile should ring. Then, **whatever
happened**, turn it off straight away:

```bash
curl -s -X PATCH $URL -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"inbound_fallback_enabled": false, "fallback_number": null}'
```

Call once more: the AI answers. **If the PATCH was refused or the mobile did not ring, stop here.**
Record the error and the Twilio call log entry. Nothing else needs rolling back.

### 1.1 Call events webhook (first, so slots can be freed)

Set `https://bookfront.ca/api/retell/events` as the **account** webhook (system settings, Webhooks
tab). If the agent already has this exact URL as its own webhook, nothing to do: an agent webhook
replaces the account one for that agent
([register webhook](https://docs.retellai.com/features/register-webhook)). Do not add or change an
agent webhook, because that edits the agent.

### 1.2 Inbound webhook on the number

Retell > Phone Numbers > (855) 772-2650 (for an imported number: the **…** menu, Edit Phone Number
Settings) > Inbound Webhook URL: `https://bookfront.ca/api/retell/inbound` > Save. Leave the agent
selection as it is. (Dashboard labels are from the docs, not seen.) Or by API, with `KEY` and `URL`
from 1.0:

```bash
curl -s -X PATCH $URL -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"inbound_webhook_url": "https://bookfront.ca/api/retell/inbound"}'
```

The reply should show the URL and the same `inbound_agents` as before.

With no row yet, the route answers an empty `call_inbound`, so the line behaves as before.

### 1.3 Add the TEST row

Replace `<OWNER_MOBILE>`. Left unreplaced, the database refuses the insert.

```sql
insert into ai_lines (business_name, retell_phone_e164, retell_agent_id, shop_phone_e164, max_concurrent)
values ('Bookfront TEST', '+18557722650', null, '<OWNER_MOBILE>', 2)
returning id, business_name, retell_phone_e164, shop_phone_e164, max_concurrent;
```

`retell_agent_id` stays **null** on purpose. With the agent id set, web test calls and any other
call using that agent would also be counted against this line.

Matching removal (use it in rollback, **after** backup mode is off; it also deletes this line's call
rows):

```sql
delete from ai_lines
where retell_phone_e164 = '+18557722650' and business_name = 'Bookfront TEST'
returning id;
```

### 1.4 Turn the flag on and restart

`docker restart` does not re-read `.env`; the container must be recreated. First confirm that
`bookfront:latest` is the image that is running, so this does not ship an untested build (the two
IDs must match):

```bash
cd /opt/bookfront
docker inspect -f '{{.Image}}' bookfront
docker image inspect -f '{{.Id}}' bookfront:latest
cp .env .env.bak-web127
grep -q '^AI_CONCURRENCY_APPLY_RETELL=' .env \
  && sed -i 's/^AI_CONCURRENCY_APPLY_RETELL=.*/AI_CONCURRENCY_APPLY_RETELL=1/' .env \
  || printf '\nAI_CONCURRENCY_APPLY_RETELL=1\n' >> .env
docker compose up -d --no-build --force-recreate
docker exec bookfront printenv AI_CONCURRENCY_APPLY_RETELL   # 1
curl -s -o /dev/null -w '%{http_code}\n' https://bookfront.ca/
```

## 2. Single-call check (do not skip)

One phone calls (855) 772-2650, hears the normal greeting, talks for 20 s and hangs up.

```sql
select c.call_id, c.action, c.forward_to is not null as forwarded, c.started_at, c.ended_at
from ai_live_calls c join ai_lines l on l.id = c.line_id
where l.retell_phone_e164 = '+18557722650'
order by c.started_at desc limit 10;
```

Expected: one new row, `accept`, `ended_at` filled within a few seconds of hanging up.

- No row: the inbound webhook is not reaching us. Check `docker logs --since 10m bookfront`, the URL
  and the key.
- Row but `ended_at` stays empty: the events webhook is broken. **Do not run section 3.** With the
  flag on, two such rows would leave backup mode on. Fix it, or roll back.

## 3. The 3-call test

Open the SQL query above, the Retell dashboard (Call History) and
`docker logs -f --since 1m bookfront` before dialling. Callers 1 and 2 keep talking (silence ends a
call after about 30 s) and stay on until step 4.

| Step | When | Do | Expected |
|---|---|---|---|
| 1 | 0 s | Phone 1 calls | AI answers. Row 1 = `accept`, open |
| 2 | about 8 s, after phone 1 hears the AI | Phone 2 calls | **AI answers.** Row 2 = `accept`, open. Reaching 2 turns backup mode on |
| 3 | about 18 s, after phone 2 hears the AI | Phone 3 calls | Rings, then **the owner's mobile rings** and the owner answers. Phone 3 does not hear the AI |
| 3b (optional) | owner has ended the call with 3; 1 and 2 still up | Phone 4 calls | Same as phone 3 |
| 4 | after 3 is confirmed | Phones 3, then 1 hang up. Wait 10 s. Phone 1 calls again | AI answers (one slot was freed) |
| 5 | end | Everyone hangs up | All rows have `ended_at` |

While calls 1 and 2 are up (between steps 3 and 4), run the `get-phone-number` curl from section 0:
`inbound_fallback_enabled` = true and `fallback_number` = `<OWNER_MOBILE>`. After step 5 it must be
`false` (`fallback_number` stays set until rollback).

In step 4, phone 1's new call fills the 2nd slot again, so backup mode goes back on until a call ends.

**What to look at**
- `ai_live_calls`: two open `accept` rows at the peak. Call 3 may have **no row**, because backup
  mode sends it away before our webhook. A `forward` row for call 3 is also fine **if the owner's
  mobile rang**. A `forward` row while phone 3 heard the AI means the switch was too late: record it.
- Retell Call History: two live calls on the Bookfront agent. Retell warns that backup mode can cost
  phone charges without creating a call record, so call 3 may not show. Also check the Twilio call
  log for the leg to the owner's mobile, and what caller ID the owner saw.
- Server logs: any `[retell] could not turn on number fallback`, `[retell] inbound failed open` or
  `[retell] event failed` is a fail. A successful switch logs nothing.
- Bookfront agent behaviour on calls 1 and 2: same greeting, and Cal.com still offers times. Book one
  test slot on one call, then cancel it.

**Pass** = steps 2, 3, 4 and the final `false` all as expected.

| Result | Meaning |
|---|---|
| Phone 3 gets the AI | Backup mode did not apply. Check the logs and the number's fields |
| Phone 3 gets silence, busy or an error | Likely the imported-number / Twilio trunk gap (risk 1). Roll back. Note the Twilio error |
| Phone 2 is sent to the owner's mobile | Risk 2 is real: the switch needs a code change before any shop uses it |
| Phone 3 rings about 40 s first | That is the workspace-cap fallback, not our switch. Record the timing |

## 4. Backup mode stuck on

Symptom: every call to the (855) goes to the owner's mobile with fewer than 2 AI calls live.

```bash
cd /opt/bookfront
KEY=$(grep -E '^RETELL_API_KEY=' .env | cut -d= -f2-)
curl -s -X PATCH https://api.retellai.com/update-phone-number/%2B18557722650 \
  -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
  -d '{"inbound_fallback_enabled": false}'
curl -s https://api.retellai.com/get-phone-number/%2B18557722650 -H "Authorization: Bearer $KEY"
```

Then close leftover rows, only after Retell shows no live call on this number:

```sql
update ai_live_calls set ended_at = now()
where ended_at is null
  and line_id = (select id from ai_lines where retell_phone_e164 = '+18557722650')
returning call_id, action;
```

Without the server: Retell > Phone Numbers > the number > turn backup mode off. If it sticks again,
roll back and find the missing `call_ended` in the logs.

## 5. Rollback (also the normal clean-up after the test)

Keep this order. Deleting the row or unsetting the flag first would leave nothing to turn backup
mode off.

1. All test calls hung up.
2. Turn backup mode off **and** remove the owner's mobile from the number. If section 0 showed an
   earlier `fallback_number`, put that value in place of `null`:
   ```bash
   curl -s -X PATCH https://api.retellai.com/update-phone-number/%2B18557722650 \
     -H "Authorization: Bearer $KEY" -H "Content-Type: application/json" \
     -d '{"inbound_fallback_enabled": false, "fallback_number": null}'
   ```
3. Restore the number's previous Inbound Webhook URL (blank if there was none, as on 2026-12-10).
   By API: the 1.2 command with `{"inbound_webhook_url": null}` (**unverified** that null is
   accepted; if refused, clear the field in the dashboard).
4. Restore the previous account webhook (blank if there was none).
5. Flag off: `sed -i 's/^AI_CONCURRENCY_APPLY_RETELL=.*/AI_CONCURRENCY_APPLY_RETELL=/' .env`, then
   `docker compose up -d --no-build --force-recreate`.
6. Save the output of the section 2 query as evidence, then run the removal SQL in 1.3.
7. Call the (855) once: AI answers. `get-phone-number` shows `inbound_fallback_enabled` false or
   absent, and no `fallback_number`.

**If the test passed** and the owner wants forwarding left ready for the first AI shop: do steps 1–3
and 6–7, and keep the flag and the events webhook. If the owner instead wants the (855) itself to
keep forwarding, that is a new choice: skip the clean-up only on their say-so, knowing risk 3.

## If it fails: what next (not built)

**1.0 passes but phone 2 is forwarded** (risk 2). Code change, in small steps:

1. In `lib/ai-concurrency/handle.ts`, stop turning backup mode on inside the inbound webhook; turn it
   on from the `call_started` event of the call that fills the last slot.
2. Update `lib/ai-concurrency/concurrency.test.ts`, `tests/unit/retell-855-test-row.test.ts` and
   `tests/unit/retell-concurrency-route.test.ts`.
3. Deploy, then repeat section 3.

**1.0 fails** (no forward on this SIP number): first check in Twilio, without changing anything, that
the trunk allows transfers (SIP REFER and PSTN transfer,
[custom telephony](https://docs.retellai.com/deploy/custom-telephony)). The other route is a small
transfer-only agent picked with `override_agent_id` for the 3rd call. That is a new agent, uses AI
minutes and also needs transfer to work, so ask the owner first.

## 6. Record

Write the result (pass or fail per step, timing, caller ID seen, any log lines) in
`docs/test-reports/`, without the owner's number.
