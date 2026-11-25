# Can a Retell receptionist work only during business hours?

_Run 15, 2026-11-25. Research only. No code and no Retell change. Docs checked 2026-11-25 against [docs.retellai.com/llms.txt](https://docs.retellai.com/llms.txt) and the phone-number API spec revision `2026-11-25-2a1c087`._

**Short answer.** No. Retell has no business-hours or weekly schedule on an agent or on a phone number. The agent is on whenever a call reaches it. We can still limit it, in three ways that already exist: our inbound webhook decides per call, a conversation-flow branch reads Retell's clock, or we turn on number fallback (every call, not a clock). A rejected call is a hangup, not voicemail, and Retell creates no call. For appointment shops, keep the agent able to book after hours unless the shop opts out.

## 1. No built-in schedule

The docs index has no page for business hours, office hours, or an inbound schedule. [Update Phone Number](https://docs.retellai.com/api-references/update-phone-number) (spec `2026-11-25-2a1c087`) accepts agents, webhooks, country allow-lists, SIP trunk fields, `fallback_number`, and `inbound_fallback_enabled`. It has no hours, days, or timezone field.

What looks like a schedule is something else:

- [Dialer sequences](https://docs.retellai.com/dialer/sequences) have a calling window (default 9:00–18:00, 15-minute steps, per contact timezone). That window is for **outbound campaigns**. It does not gate a shop's inbound number.
- [Update Agent](https://docs.retellai.com/api-references/update-agent) has `timezone` (IANA, default `America/Los_Angeles`). That sets the agent's clock. It does not refuse calls outside a range.
- [Handle voicemail](https://docs.retellai.com/build/handle-voicemail.md) detects voicemail on **outbound** calls (hang up, or leave a message). It is not an inbox for callers who reach us after hours.

[Receive calls](https://docs.retellai.com/deploy/inbound-call) is explicit that the way to stop AI on a number is to leave the inbound agent unset, or to turn on Backup mode. Both are on/off, not a weekly timetable.

## 2. The three ways to limit hours

### (a) Inbound webhook — our server, per call

[Inbound call webhook](https://docs.retellai.com/features/inbound-call-webhook), set **per phone number**. Retell POSTs before the call connects (10 second timeout, up to 3 tries). Allowed response fields: `reject`, `override_agent_id`, `override_agent_version`, `dynamic_variables`, `metadata`, `agent_override`. There is no transfer target.

`reject: true` hangs up before any agent or voice setup. No call object is created. The docs name this use: "block traffic outside business hours." Only the boolean `true` rejects. If all 3 tries fail and the number has an inbound agent, Retell connects that agent anyway (fail open).

`dynamic_variables` can carry `office_open`, `open_label`, or the shop's open and close hours for this call. [Agent workflow](https://docs.retellai.com/agent/agent-workflow) pre-call tools can also look up the caller before the agent speaks and inject variables. They do not replace the webhook's `reject`.

Our route `app/api/retell/inbound/route.ts` (run 12) already runs on this webhook. It only counts live calls. At the cap it sets `bookfront_action` to `forward` or `hold`. It does not check the clock, and the webhook still cannot send **this** call to the shop phone. Forwarding today waits on `inbound_fallback_enabled`, which sends **every** new call, and `AI_CONCURRENCY_APPLY_RETELL` is off. A hours check belongs in the same route later. This run did not add it.

**Effort.** Small, in code we own, one shared route for every shop. Alberta time is computed here, including holidays, which Retell's clock variables do not know. The published agent must already read the variables (or we only `reject`). A variable the flow ignores does nothing.

### (b) Conversation-flow branch on the clock — the agent still answers

Retell fills these with no setup ([Dynamic variables](https://docs.retellai.com/build/dynamic-variables)):

| Variable | Meaning | Example in the docs |
|---|---|---|
| `{{system_timezone}}` | Zone for the names that omit a zone. Agent timezone, else `America/Los_Angeles` | `America/Los_Angeles` |
| `{{current_time}}` | Clock in that zone, as words | `Thursday, March 28, 2024 at 11:46 PM PDT` |
| `{{current_time_America/Regina}}` | Same words, zone fixed in the name | same shape, that zone |
| `{{current_hour}}` | Hour as a fraction in `system_timezone` | `3.5` |
| `{{current_hour_America/Regina}}` | Hour as a fraction in that zone | `3.5` |
| `{{current_calendar}}` | Next 14 days, words | includes `(Today)` |

A name with a zone always uses that zone. Passing `system_timezone` on one call (for example `America/Regina`) moves the unzoned names. Our sales prompt already says `{{current_time_America/Regina}}` (`docs/retell-bookfront-agent.md`).

A [logic split node](https://docs.retellai.com/build/conversation-flow/logic-split-node) evaluates as soon as the call enters it and does not speak. Put it first. [Equation conditions](https://docs.retellai.com/build/conversation-flow/transition-condition) are deterministic (no model). `>` `>=` `<` `<=` compare numbers; a blank or non-number is **false**, not an error. `Contains` is a case-insensitive substring.

Use the hour, not the sentence. The docs' own sample `{{current_time}} > 9 AND {{current_time}} < 18` compares the sentence `Thursday, March 28, 2024 at…`. That is not a number, so the equation is false and the call takes the else branch. The safe shape is:

- Open: `{{current_hour_America/Regina}} >= 9` AND `{{current_hour_America/Regina}} < 17` (9:00 up to but not including 17:00).
- Weekend: `{{current_time_America/Regina}} Contains Saturday` OR `Contains Sunday` (the documented sentence starts with the weekday).

The docs' example value is `3.5` (half past 3). [Retell's after-hours blog](https://www.retellai.com/blog/after-hours-calls-ticket-not-transfer) (16 Oct 2026) says `17.5` is 5:30pm. Confirm a PM value on a test call before publishing. Do not use equation edges in [Flex mode](https://docs.retellai.com/build/conversation-flow/flex-mode); that mode tells you to avoid them.

The closed branch can say "We're closed. We open at {{opens_at}}. I can still book you." That call is a normal agent call. Holidays and each shop's own hours are not in `current_hour`. Pass them from the webhook (`opens_at`, `open_now`) and branch on those. One flow can serve every shop.

**Effort.** A Retell publish (the sales agent is conversation flow `conversation_flow_a19a2e701548`). No new vendor cost. Per shop, the hours live in our data, not in a copy of the flow. WEB-054 is already waiting on a publish for the new prices. A hours line can ride that publish. It should not be a second publish.

### (c) Fallback and forwarding — not a clock

[Receive calls](https://docs.retellai.com/deploy/inbound-call):

- `fallback_number` is where a call goes when **workspace concurrency** is full and no slot opens in about 40 seconds.
- `inbound_fallback_enabled` (Backup mode) sends **every new** inbound call to that number before an agent is chosen. It is how you pause AI on one number. It is not a timetable. Turning it on and off from a timer would fake a schedule, and the call already inside the webhook is not documented to follow that switch (`docs/25-ai-concurrency.md`).

Leaving the inbound agent unset disables AI at all hours. Country allow-lists filter by country, not by time.

Our (855) number is a Twilio trunk aimed at `sip:sip.retellai.com` (`docs/17-agent-go-live.md`). A schedule in Twilio would keep the call from reaching Retell. That is a carrier change, not a Retell setting, and this run did not design it.

## 3. What an after-hours caller gets, and what it costs

Rates below are Retell's published examples as of November 2026 ([How usage is billed](https://docs.retellai.com/accounts/billing-exceptions)): about **$0.11/min agent** before telephony, and **$0.015/min** telephony on a Retell-managed number. The (855) line is custom telephony, so Retell adds **no** telephony fee; Twilio bills the connection. A shop on a Retell number pays Retell's telephony too.

| Choice | Caller hears | Voicemail? | Agent minutes? |
|---|---|---|---|
| `reject: true` | Hangup. No greeting. | No. Retell does not take a message. | No call object, hangup before agent or voice setup. Billing is on recorded duration, so this should be $0 agent. The docs do not print a "rejected call" line. Unverified: a few seconds of Twilio SIP before the hangup. |
| Webhook fails (our server down) | The bound agent answers. | No | Yes. Fail open. |
| Backup mode or concurrency fallback | The shop phone, if it answers | Only if **the shop's carrier** answers with its own voicemail | No agent fee. On a Retell number, telephony runs from when the destination answers until hangup. If the destination does not connect, the call ends. |
| Closed script, still booking | "We're closed, we open at …, I can book you" | No. The agent did answer. | Yes. Full call. This spends the shop's included minutes and the $29 / 100-minute packs. |
| Agent answers, then transfers | Greeting, then the shop phone | Shop voicemail only after a transfer that reaches it | Agent minutes until the agent leaves, then telephony until the transferred call ends ([same billing page](https://docs.retellai.com/accounts/billing-exceptions)). Our sales agent has transfer **off**. |

There is no Retell setting that plays our voicemail and skips the agent. "Do not answer" is a hangup or a forward. "Take a message" means the agent answers and we pay for the minutes.

## 4. Clock: use Regina, not Edmonton, until a test call proves otherwise

[Alberta Time](https://www.alberta.ca/albertas-new-time-system) is permanent UTC−6 from November 2026 (the old Mountain Daylight Time, all year). `America/Regina` is UTC−6 all year and does not depend on a timezone-database update. `America/Edmonton` was an hour behind on Retell's side when this was last checked (`docs/retell-bookfront-agent.md`, 2026-11-13). Any hours branch, webhook, or Cal.com tool for an Alberta shop should use `America/Regina` until a live test call shows `America/Edmonton` matching alberta.ca. Do not use the default `America/Los_Angeles`.

## 5. Recommendation

**Shops.** Default is always on. People book barbers, nails, dental, and auto from the couch after close. The site already says "on the hours you choose" (WEB-063) and nothing enforces it yet. When we build it, the shop picks one of three, stored on their line and applied in the inbound webhook:

1. **Always on** (default). Agent books at 9pm the same as at 10am.
2. **Closed message, still books.** Webhook sets `open_now` and `opens_at`. The flow's first logic split says the hours and offers the next open slot. Uses minutes. This is the useful "off" switch.
3. **Do not answer.** Webhook `reject`, or Backup mode to the shop phone so their voicemail rings. No agent minutes. A bare reject is a dead line, so offer it only as "send after-hours calls to my phone," not as a silent hangup.

Do not give each shop its own Retell schedule. There isn't one. One flow plus the webhook covers holidays and each shop's hours. Build this later. It is not required for the first paying shop, and this run did not start it.

**Our line, (855) 772-2650.** Keep it answering. It is the demo and the way someone books Harry. Do not reject, and do not forward (transfer stays off). The trial worth doing, on the **next** publish with the WEB-054 price text, is option 2: outside a window we pick, the first line is that the office is closed and the agent can still book the 15-minute call. That is a prompt publish with the owner, not a code change. D-011 asks whether to include that line.

## Sources

- [Docs index](https://docs.retellai.com/llms.txt), fetched 2026-11-25
- [Update Phone Number](https://docs.retellai.com/api-references/update-phone-number), spec `2026-11-25-2a1c087`
- [Update Agent `timezone`](https://docs.retellai.com/api-references/update-agent)
- [Dynamic variables](https://docs.retellai.com/build/dynamic-variables)
- [Inbound call webhook](https://docs.retellai.com/features/inbound-call-webhook)
- [Receive calls / Backup mode / fallback billing](https://docs.retellai.com/deploy/inbound-call)
- [How usage is billed](https://docs.retellai.com/accounts/billing-exceptions)
- [Logic split](https://docs.retellai.com/build/conversation-flow/logic-split-node) and [transition conditions](https://docs.retellai.com/build/conversation-flow/transition-condition)
- [Flex mode](https://docs.retellai.com/build/conversation-flow/flex-mode)
- [Dialer calling window](https://docs.retellai.com/dialer/sequences) (outbound only)
- [Voicemail detection](https://docs.retellai.com/build/handle-voicemail) (outbound only)
- [Agent workflow](https://docs.retellai.com/agent/agent-workflow)
- [Alberta Time, UTC−6](https://www.alberta.ca/albertas-new-time-system)
- Retell blog, not the API: [after-hours calls](https://www.retellai.com/blog/after-hours-calls-ticket-not-transfer) (`current_hour` 17.5 = 5:30pm)
