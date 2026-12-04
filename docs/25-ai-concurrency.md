# 25. Two calls at once

Checked against Retell's docs on 25 Nov 2026. The live agent was not changed.

WEB-062 (the cap, then set at 5) went live on bookfront.ca on 2026-11-25 at 15:51 UTC. WEB-069 changed the default to 2. That change is in this file and in `lib/pricing.ts`, and it is not deployed. Migrations `0008` and `0010` were not applied by the build runs. `AI_CONCURRENCY_APPLY_RETELL` stays off.

## What Retell allows

Concurrency is **per workspace**, not per agent and not per phone number.

> "Concurrency limits apply per workspace, not per account." Pay-as-you-go workspaces get "20 concurrent calls by default." "Each agent can handle an unlimited number of calls, as long as total concurrency stays within your quota."
> [Understand concurrency](https://docs.retellai.com/deploy/concurrency)

There is no per-agent cap and no per-number cap in the phone-number API. [Update Phone Number](https://docs.retellai.com/api-references/update-phone-number) (spec revision 2026-11-25) has no concurrency field. The closest knobs are:

- `fallback_number` — "When inbound call concurrency is reached and a slot does not free up after extended ringing, the call will fall back to this number." That is the **workspace** cap (about 40 seconds), not 2 calls for one shop.
- `inbound_fallback_enabled` — backup mode. "When enabled, inbound calls are transferred to the fallback number." That is **every** new call on that number, not a count of 2. [Receive calls](https://docs.retellai.com/deploy/inbound-call).

Dialer campaigns can cap themselves, and the docs say the limit "applies to the campaign, not to a phone number." Those calls are outbound. They are not a shop's inbound agent. [Caller ID and pacing](https://docs.retellai.com/dialer/phone-numbers).

The inbound webhook can reject a call. It cannot name a transfer target. Allowed response fields are `reject`, `override_agent_id`, `override_agent_version`, `dynamic_variables`, `metadata`, and `agent_override`. `reject: true` "hangs up before any agent or voice setup" and creates no call. [Inbound webhook](https://docs.retellai.com/features/inbound-call-webhook).

**Unverified:** whether Retell applies `fallback_number` to the call that is already inside the inbound webhook. Nothing on the pages above says it does. Backup mode is for calls that have not been handed to the agent yet.

The pricing FAQ says "account" where the concurrency page says "workspace". Follow the concurrency page. Quoted earlier in `docs/research/2026-11-24-pricing-checkout-research.md`.

## What we do

One row in `ai_lines` per business (migration `0008`). The Retell number and, when we have it, the shop's own phone. `max_concurrent` defaults to 2 after migration `0010` (the column default only; existing rows are not changed). That is the same number as `AI_RECEPTIONIST.simultaneousCalls` in `lib/pricing.ts`.

`POST /api/retell/inbound` runs before Retell connects the caller. It claims a slot in `ai_live_calls`:

| Already on the AI | Shop phone set | Result |
|---|---|---|
| Fewer than 2 | either | The call is answered by the agent |
| 2 or more | yes | **Forward.** The response names the shop number. It does not take an AI slot |
| 2 or more | no | **Hold.** The first thing the agent says is "Please hold, or call back in a few minutes. All of our lines are busy." |

A number that is not in `ai_lines` is left alone. That includes Bookfront's own (855) line. A second shop with a free line is not blocked by a full one. The same `call_id` (Retell retries up to 3 times) keeps the first decision and does not take another slot.

`POST /api/retell/events` listens for `call_ended` and frees the slot. `call_started` counts a call the inbound webhook did not see (including an outbound call from that shop's number). Both routes check `X-Retell-Signature` ([secure the webhook](https://docs.retellai.com/features/secure-webhook)). If the database errors on an inbound call, we fail open and let Retell answer, so a blip does not hang up on a customer. A missed `call_ended` stops counting after 3 hours. Retell's longest call is 2 hours.

### The forward switch

Retell's inbound response cannot transfer. When `AI_CONCURRENCY_APPLY_RETELL=1`, reaching the cap PATCHes that number: `fallback_number` = the shop phone, `inbound_fallback_enabled` = true. New calls then go to the shop before the agent starts. When an AI call ends and the line is under 2, we turn backup mode **off** and leave `fallback_number` in place, so a full workspace can still overflow to the shop. The saved agent is not edited.

Until that flag is on, the 3rd call is recorded as a forward and the webhook says so, but Retell will still connect it to the agent. The call already inside the webhook is not transferred by the PATCH. That gap is the unverified point above.

Burst stays off (parking lot, 2026-11-19). This run did not open the live workspace, so the live burst switch was not checked.

## Cost rule

Free **20** slots per workspace. Each extra slot is **$8 USD a month**.

> "Each concurrent call above your included limit costs $8.00 per month (as of October 2026)." [Caller ID and pacing](https://docs.retellai.com/dialer/phone-numbers)
> Pricing page, quoted 2026-11-24: "Free for first 20 concurrency", then "$8.00/Concurrency/month". [retellai.com/pricing](https://www.retellai.com/pricing)

That $8 is our cost, in USD. It is not a customer charge. Customer prices stay on `/pricing` in CAD.

Buy more slots only when the **busiest hour, added across shops**, goes over 20. Do not buy because "shops times 2" is over 20. Ten shops each at 2 at the same moment fill the free 20. Twenty shops only need more if they are actually busy together.

| Shops on the AI plan | If each shop hits its 2 at the same time | Free 20 enough? | Extra slots | Extra cost |
|---|---|---|---|---|
| 4 | 8 | Yes | 0 | $0 |
| 8 | 16 | Yes | 0 | $0 |
| 10 | 20 | Yes | 0 | $0 |
| 20 | 40 | No | 20 | $160 USD / month |

A softer hour: 20 shops with one call each still fit in the free 20. Check the Retell concurrency chart for a real week before paying for slots.

## What HQ does before the cap of 2 is live

Live test on the (855) line with a temporary row (WEB-127): `docs/runbooks/third-caller-test.md`.

The 15:51 UTC deploy already includes the WEB-062 code. Do not treat this section as "nothing is on the server".

1. Run migration `0008` on Supabase if it is not applied yet, then `0010` so new rows default to 2. `0010` does not change rows that already exist. Deploy WEB-069 only after `0008` is applied.
2. For each shop, insert one `ai_lines` row: `business_name`, `retell_phone_e164`, `retell_agent_id`, `shop_phone_e164` (the shop's own phone), `max_concurrent` 2. E.164, like `+14035550100`. After `0010`, leaving `max_concurrent` out also stores 2.
3. On that Retell number, set Inbound Webhook URL to `https://bookfront.ca/api/retell/inbound`. This is a phone-number setting, not an agent edit.
4. Point the account webhook, or that agent's call webhook, at `https://bookfront.ca/api/retell/events` so `call_ended` frees a slot. Events are `call_started` and `call_ended`.
5. Set `AI_CONCURRENCY_APPLY_RETELL=1` in the server env only after steps 1 to 4. Leave it unset until then.
6. Do not enable concurrency burst. Do not publish a new agent version for this.
