# Runbook: 3rd-caller forwarding test on the Bookfront (855) line

Card WEB-127, D-026 = A. **HQ runs this on the live server with the owner present.** Written
2026-12-03 from the code and Retell's docs (read the same day). Nothing here has been run.
Background: `docs/25-ai-concurrency.md`.

| Item | Value |
|---|---|
| Number | `+18557722650` (Twilio toll-free, imported into Retell over SIP) |
| Agent | `agent_fd22fd061d8e5870533ec8f934`. **Do not edit or publish it** |
| Forward target | `<OWNER_MOBILE>`, E.164 like `+1XXXXXXXXXX`. Never commit the real number |
| Phones needed | 3 callers, plus the owner's mobile. The owner's mobile must not be one of the callers |
| Time | About 30 minutes, at a quiet hour. Real callers are affected while this is on |

## Read first: what could go wrong

1. **The forward may not work on this number.** It is imported over SIP from Twilio. Retell's docs do
   not say that fallback works on imported numbers, or what the Twilio trunk needs (outbound
   termination, SIP REFER). Only the call test answers this. **Do not change the number's Messaging
   settings in Twilio.**
2. **Call 2 might be forwarded too.** Backup mode is turned on while call 2 is still waiting on our
   webhook. Retell's docs do not say whether that call is affected.
3. **Backup mode can stick on.** Only a `call_ended` event turns it off. If that event is lost, every
   caller goes to the owner's mobile, so no new AI call can end and clear it. The 3-hour stale rule
   does **not** turn it off. See section 4.
4. `AI_CONCURRENCY_APPLY_RETELL=1` applies to **every** row in `ai_lines`, not only this one.

## 0. Pre-checks (change nothing)

On the VPS. This loads the key without printing it:

```bash
cd /opt/bookfront
KEY=$(grep -E '^RETELL_API_KEY=' .env | cut -d= -f2-)
curl -s https://api.retellai.com/get-phone-number/%2B18557722650 -H "Authorization: Bearer $KEY"
curl -s https://api.retellai.com/get-agent/agent_fd22fd061d8e5870533ec8f934 -H "Authorization: Bearer $KEY" | grep -o '"webhook_url":[^,}]*'
docker exec bookfront printenv AI_CONCURRENCY_APPLY_RETELL || echo "flag not set"
```

Write down, outside the repo, the number's current `inbound_webhook_url`, `fallback_number`,
`inbound_fallback_enabled` and inbound agent fields, plus the agent's `webhook_url` and the
account webhook (Retell dashboard, system settings, Webhooks tab). Rollback needs them.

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

### 1.1 Call events webhook (first, so slots can be freed)

Set `https://bookfront.ca/api/retell/events` as the **account** webhook (system settings, Webhooks
tab). If the agent already has this exact URL as its own webhook, nothing to do: an agent webhook
replaces the account one for that agent
([register webhook](https://docs.retellai.com/features/register-webhook)). Do not add or change an
agent webhook, because that edits the agent.

### 1.2 Inbound webhook on the number

Retell > Phone Numbers > (855) 772-2650 (for an imported number: the **…** menu, Edit Phone Number
Settings) > Inbound Webhook URL: `https://bookfront.ca/api/retell/inbound` > Save. Leave the agent
selection as it is.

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
3. Restore the number's previous Inbound Webhook URL (blank if there was none).
4. Restore the previous account webhook (blank if there was none).
5. Flag off: `sed -i 's/^AI_CONCURRENCY_APPLY_RETELL=.*/AI_CONCURRENCY_APPLY_RETELL=/' .env`, then
   `docker compose up -d --no-build --force-recreate`.
6. Save the output of the section 2 query as evidence, then run the removal SQL in 1.3.
7. Call the (855) once: AI answers. `get-phone-number` shows `inbound_fallback_enabled: false`.

**If the test passed** and the owner wants forwarding left ready for the first AI shop: do steps 1–3
and 6–7, and keep the flag and the events webhook. If the owner instead wants the (855) itself to
keep forwarding, that is a new choice: skip the clean-up only on their say-so, knowing risk 3.

## 6. Record

Write the result (pass or fail per step, timing, caller ID seen, any log lines) in
`docs/test-reports/`, without the owner's number.
