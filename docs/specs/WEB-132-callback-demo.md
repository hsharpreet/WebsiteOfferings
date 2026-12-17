# WEB-132 Call-back demo (spec only)

Card stays in **Backlog**. Do not build until it is moved to Ready. This file plans a private demo on Bookfront's own line. It does not sell the feature, change a price, or clear it with a lawyer.

Owner ask (Telegram 1541, 5 December 2026, D-004 = D): add call-back as an add-on later, and first see it work on Bookfront so it is easy to explain.

Checked 5 December 2026. Nothing here was applied to Retell, Twilio, the phone line, or the servers.

## What the demo does

Someone calls Bookfront's own AI line, **(855) 772-2650**, and hangs up before a real conversation. Within about a minute the AI calls that number back **once**. It says it is Bookfront's automated assistant returning the call, and it offers to book a free 15-minute call. It does not try again. It does not text. It does not call the next day.

Until the owner and a lawyer both say otherwise, the demo calls back **only numbers on an allow-list**. The list starts as the owner's mobile. A stranger who calls the 855 is not called back, even if the switch is on.

The demo is the single return call, not a chase. Squirrels sells "keep contacting them until they book" (phone, text, and email). That is a different product and it is out of this card. Source: `BookfrontRedesign/docs/research/2026-12-05-squirrels-ai-receptionist-study.md`, section 3.

### What counts as missed or abandoned

Call back only when all of these are true:

- The ended call was **inbound** to `+18557722650`.
- The caller's number is on the allow-list, in E.164 form.
- The call lasted **under 45 seconds** (`duration_ms` on Retell's `call_ended` payload). A real conversation does not get a second call.
- If `duration_ms` is missing, do **not** call back.
- The call is not itself a return call (direction outbound, or `from_number` is the 855, or metadata says this call is the call-back).
- The switch is on, and the Alberta clock is inside the quiet hours below.
- We have not already placed a return call for this inbound `call_id`.

The owner's try is: call the line, hang up as soon as the assistant starts speaking, and wait. That is the path this rule covers.

### What the return call says

First words, in this order:

> Hi, this is Bookfront's automated assistant, calling you back. You just rang (855) 772-2650 and we missed you. This call may be recorded. It is from Bookfront, Tru Agentic AI Inc., hello@bookfront.ca. I can answer a question or book a free 15-minute call. Is now a good time?

If the return call runs past 60 seconds, repeat the name, the email, and the 855 before hanging up. Cap the return call at 5 minutes. If a voicemail answers, hang up. Do not leave a message. Do not call again.

Use the same booking tools as the live Bookfront agent (Cal.com: check, book, list, reschedule, cancel). Do not invent prices. Do not offer a text. The live inbound greeting stays as it is.

## How it works with our stack

### What exists today

| Piece | Where it is |
|---|---|
| Number | (855) 772-2650, Twilio toll-free, on an Elastic SIP trunk. Origination `sip:sip.retellai.com`. Record: `docs/17-agent-go-live.md` |
| Inbound agent | "Bookfront.ca agent" `agent_fd22fd061d8e5870533ec8f934`, conversation flow `conversation_flow_a19a2e701548`. The number uses the latest **published** version. Do not edit or publish it for this demo |
| Outbound | The same record says **no outbound calls**. The trunk note lists origination only |
| Events route | `POST /api/retell/events` verifies `X-Retell-Signature`, and on `call_ended` it only frees a concurrency slot (`app/api/retell/events/route.ts`, `parseRetellEvent` in `lib/ai-concurrency/logic.ts`). It currently throws away the caller's number and the duration |
| Inbound route | `POST /api/retell/inbound` runs **before** the call connects. It cannot see a hang-up |
| Webhook may be off | `docs/runbooks/third-caller-test.md` still treats setting the account webhook as a live step that had not been done. Do not assume `call_ended` is reaching us |
| 855 and the cap | Unknown numbers are not in `ai_lines`. The sales line is left alone by the concurrency code |

### Why this is not a Twilio status callback

The task named a Twilio status callback for no-answer. That fits Programmable Voice (`CallStatus` of `no-answer`, `busy`, `failed`, `canceled`, or `completed`). It does **not** fit this number.

Read 5 December 2026:

- The Trunk resource has no status-callback field. Properties are the domain, disaster-recovery URL, recording, transfer, and CNAM. [Trunk resource](https://www.twilio.com/docs/sip-trunking/api/trunk-resource) (page `dateModified` 2026-03-09).
- Twilio's support note says status callbacks are for Programmable Voice and **cannot** be used for Elastic SIP Trunking calls, because those calls do not use Twilio webhooks. Trunk calls still appear in the call log. [Tracking outbound call status](https://support.twilio.com/hc/en-us/articles/223132267-Tracking-the-Status-of-an-Outbound-Twilio-Voice-Call) (support page; a direct fetch was blocked by a browser check on this pass, so the trunk resource above is the page read in full).

Taking the 855 off the trunk so a TwiML status callback could see it would stop Retell answering the line. Do not do that. Do not change the number's **Messaging** settings. Those belong to the toll-free text approval (`docs/19-twilio-toll-free-resubmission.md`).

A hang-up during ringing, before the SIP leg is answered, may never reach Retell. Twilio will have a call log and will not webhook us. The owner's test (hear the assistant, then hang up) is the path Retell does see. Polling the Twilio Calls API is out of this demo.

### The trigger

1. Retell posts `call_ended` to `POST /api/retell/events`. Verify the signature the way the route already does. [Secure the webhook](https://docs.retellai.com/features/secure-webhook). Event types: [webhook overview](https://docs.retellai.com/features/webhook-overview).
2. A new decision, beside the slot release, reads `call.to_number`, `call.from_number`, `call.direction`, `call.duration_ms`, and `call.metadata` from that payload. Leave `parseRetellEvent`'s slot behaviour as it is.
3. If the rules above pass, call Retell once:

`POST https://api.retellai.com/v2/create-phone-call`

[Create Phone Call](https://docs.retellai.com/api-references/create-phone-call) and [Make outbound calls](https://docs.retellai.com/deploy/outbound-call), both read 5 December 2026.

| Field | Value |
|---|---|
| `from_number` | `+18557722650` (imported number; Retell allows this) |
| `to_number` | The allow-listed caller only |
| `override_agent_id` | A **new** call-back agent. Never the published sales agent |
| `override_agent_version` | The published version of that new agent, not "latest" draft |
| `idempotency_key` | Derived from the inbound `call_id`. 5–255 characters, letters, digits, underscore, hyphen. Retell replays the same create for one hour (docs say as of October 2026) |
| `metadata` | `{ "callback": "1", "inbound_call_id": "<id>" }` so the return call's own `call_ended` cannot start another |
| `honor_internal_dnc` | `true` |

Bind that new agent as the number's **outbound** agent only if inbound and outbound are separate settings. The inbound agent on the 855 stays `agent_fd22fd061d8e5870533ec8f934`. The API override is the real lock, so a wrong bind still cannot answer the return call with the sales script.

Place the call as soon as `call_ended` is accepted. No queue and no second job. The target is well under one minute from the hang-up.

### Outbound may not work until termination is on

Retell sends an outbound call from an imported number through the carrier's SIP termination. Our record only has origination. The third-caller runbook already warns that Retell's docs do not say fallback works on an imported number, or what the Twilio trunk needs for outbound. The same gap applies here.

Before any live call, HQ looks up the number with Retell's get-phone-number (read-only) and writes down whether a termination URI (`*.pstn.twilio.com`) and an outbound agent are set. Turning termination on is a live trunk change. It waits for the owner-present step. It is not done in the spec run. Messaging settings stay untouched.

If create-phone-call fails because Retell wants identity checks, or because termination is missing, stop. Write the error on the card under BLOCKED. Do not buy a second number and do not move the 855.

### Voicemail and the new agent

On the call-back agent only: detect voicemail and hang up, no message. [Handle voicemail](https://docs.retellai.com/build/handle-voicemail). Same Standard voice and model family as the live agent, so the cost below stays the estimate. Max length 5 minutes. No transfer.

Creating that agent is a later step, with the owner present. This spec does not call the Retell API.

### Switch

- `CALLBACK_DEMO_ENABLED=1` turns the decision on. Unset or any other value means off. A deploy with the variable missing places no calls.
- `CALLBACK_DEMO_ALLOW_E164` is a comma-separated list of E.164 numbers. Never commit a real number. Empty list means call nobody.
- Both are required. Document them in `.env.example` with a comment when the code is written. No new paid vendor.

The test site gets the code with the switch **off**. The 855 demo is the second stage, still behind the switch, and only while the owner is trying it. Turn the switch off again when the try is finished.

### Data stored (minimal)

One row per inbound call we considered, so a retried webhook cannot place a second call. Retell's one-hour idempotency key is not enough on its own: the docs say the same key can create another call after that hour.

Proposed table `callback_attempts` (Bookfront's own line, not a shop tenant, so no `tenant_id`):

| Column | Why |
|---|---|
| `inbound_call_id` | Unique. The one-attempt lock |
| `to_e164` | Who we may call (the allow-listed caller) |
| `from_e164` | Always the 855 |
| `decided_at` | When we decided |
| `outbound_call_id` | Retell's id, null if we decided not to call |
| `outcome` | `placed`, `skipped`, or `error`. No transcript, no recording, no name |

RLS on, no policies for `anon` or `authenticated`, grants to `service_role` only. Same pattern as `ai_lines`. The events route is already a service-role path listed for that style of work (`docs/04-data-model.md`).

Draft the migration in the build. **Do not apply it** to the live database until the owner says yes (schema already in use). Keep rows 7 days, then delete them, so a same-day retry still hits the unique key and we do not build a call archive. The lawyer can shorten that.

Insert the row **before** calling Retell. If the insert hits the unique key, do not call. If Retell errors, store `error` and do not retry.

## Rules

This is not a legal clearance. A lawyer reads the script before we call any number that is not the owner's, and before we sell the add-on.

Voice calls are under the CRTC Unsolicited Telecommunications Rules, not CASL. CASL's examples are email, text, and similar electronic messages. Sources read 5 December 2026: [what the calling rules are](https://crtc.gc.ca/eng/phone/telemarketing/tobligations.htm), [CASL's rules](https://crtc.gc.ca/eng/internet/anti/reg.htm). This demo places a call only. It sends no text.

### Is one return call telemarketing?

The rules define the words this way ([the rules text](https://crtc.gc.ca/eng/trules-reglest.htm), read 5 December 2026):

- **Solicitation** is selling or promoting a product or service, directly or indirectly.
- **Telemarketing** is an unsolicited telecommunication for the purpose of solicitation.
- The Telemarketing Rules do not apply to a call that is **not** solicitation (the page lists emergencies, account collection, surveys, and market research).

Our return call offers to book a free sales call and can answer questions about a paid service. That is promoting a service. A person who rang and hung up has not asked to be called. The CRTC's "existing business relationship" needs a **voluntary two-way** communication, such as an inquiry about a product in the last 6 months ([rules text](https://crtc.gc.ca/eng/trules-reglest.htm); [register page](https://crtc.gc.ca/eng/phone/telemarketing/tobligations/register-inscrire.htm)). A hang-up with no conversation is not that.

So the safe reading is: **yes, this return call can be telemarketing**, and a missed call does not create consent or a do-not-call exemption. The clean versions are a caller who asked for a call, or who agreed on a call we did answer ("if we get cut off, may we ring you straight back?"). The demo is neither of those for a stranger. It is allowed here only because the only destination is the owner's own phone, which the owner asked us to use for the test.

A chase (call again tomorrow, add a text, add an email) is a campaign. It needs the full list machinery. It is not this card.

### Automatic dialer (Notice of Consultation CRTC 2026-132)

An ADAD is "any automatic equipment incorporating the capability of storing or producing telecommunications numbers used alone or in conjunction with other equipment to convey a pre-recorded or synthesized voice message." Notice of Consultation [CRTC 2026-132](https://crtc.gc.ca/eng/archive/2026/2026-132.htm) (11 June 2026; comments due 27 July 2026) asks, in question 2, whether that definition catches software that uses a synthesized or AI voice. The notice does not answer it.

Until the Commission does, follow the ADAD rules anyway.

For **telemarketing** made with an ADAD, the rules require express consent to that kind of call, and the consent has to name the telephone number that will be called. Written, oral, and electronic consent can count, and the caller has to be able to prove it ([rules text](https://crtc.gc.ca/eng/trules-reglest.htm), Part IV). A hang-up does not name a number and is not consent. That is the point the lawyer has to clear before any customer number is dialled.

### National DNCL

If the call is telemarketing:

- Register with the National DNCL even when an exemption applies. Registration is free. Subscription (the paid download) is for non-exempt campaigns. [Register](https://crtc.gc.ca/eng/phone/telemarketing/tobligations/register-inscrire.htm), [who must register](https://crtc.gc.ca/eng/phone/telemarketing/reg.htm).
- A non-exempt campaign uses a list copy no more than 31 days old and skips numbers on it. [Business checklist](https://crtc.gc.ca/eng/phone/telemarketing/biz.htm).
- Calls to a business number are outside the National DNCL rules. Hours, identification, and the ADAD consent rule are not waived. [Calls to a business](https://crtc.gc.ca/eng/phone/telemarketing/tobligations/register-inscrire.htm).
- An exemption from the list is not permission to ignore an internal do-not-call request. Exempt callers still keep their own list. [Who can still call](https://www.crtc.gc.ca/eng/info_sht/t1031.htm).

The demo does **not** register, download the list, or call anyone but the owner. Do not treat the demo as the registration step. Set `honor_internal_dnc` so Retell's own do-not-call flag is respected. [Retell do-not-call](https://docs.retellai.com/build/do-not-call).

### Identification

Say it at the start, in the script above:

- who is calling (Bookfront, Tru Agentic AI Inc.) and that the voice is automated
- why (returning their call to the 855)
- a real email (`hello@bookfront.ca`) and the toll-free number, both still valid 60 days
- the purpose in one line (answer a question or book a free 15-minute call)
- that the call may be recorded

The ADAD identification clause asks for that name, purpose, email or mailing address, and a local or toll-free number. If the message is longer than 60 seconds, repeat the identification at the end. [Rules text](https://crtc.gc.ca/eng/trules-reglest.htm). Showing the 855 as the caller ID matters: the person must be able to call back. Do not hide the number.

Question 10 of notice 2026-132 asks whether callers should have to say the voice is not a live person. It is not decided. We say it anyway, matching the live inbound line.

### Quiet hours

Use the recipient's local time. For this demo that is Alberta, and this repo keeps Alberta on the `America/Regina` clock because Retell's Edmonton data was an hour behind after Alberta stopped changing clocks (1 November 2026). See `docs/retell-bookfront-agent.md`.

Do not place the return call outside:

- weekdays (Monday to Friday) 9:00 a.m. to 9:30 p.m.
- weekends (Saturday and Sunday) 10:00 a.m. to 6:00 p.m.

Those are the ADAD hours in the rules, in the recipient's time. [Rules text](https://crtc.gc.ca/eng/trules-reglest.htm). The same page says a tighter provincial hour wins when a provincial law governs the activity. No tighter Alberta statute was confirmed in this pass. The lawyer checks that.

Outside those hours: do **not** call, and do **not** retry later. One attempt means the chance is gone. The owner's try has to be inside the window. Bookfront's office hours (Monday to Friday, 9 to 5) are tighter than this legal floor. The demo uses the legal floor so an evening test still works. A sold version should also stay inside the hours that shop chose. That is not built here.

### What the lawyer checks before we sell it

1. Does this one return call, with this script, count as telemarketing?
2. While 2026-132 is open, do we treat the AI voice as an ADAD and refuse to dial without express consent that names the destination number?
3. Does a missed call ever count as the 6-month inquiry? The two-way-communication wording says no. Confirm.
4. Must Tru Agentic AI Inc. register on the National DNCL before any non-owner call, even an exempt one?
5. Are Alberta's hours tighter than the CRTC clock?
6. Is the script's identification enough, including the recording line?
7. How long may we keep the caller's number? The build default is 7 days.
8. Healthcare: do not offer this to a clinic, or call a healthcare facility, until that is a separate review. The ADAD rules restrict calls to healthcare facilities.

No price goes on `/pricing` in this card. No claim on the website. The master prompt still says the AI line answers and books; it does not promise to call people back (`BookfrontRedesign/MASTER-PROMPT.md`).

## Costs

Our cost, not a price to charge. US dollars on the vendor pages. Converted at the Bank of Canada rate for 4 December 2026, the latest business day: **1 USD = 1.4213 CAD**. 5 December is a Saturday, so there is no newer rate. [Daily digest](https://www.bankofcanada.ca/rates/daily-digest/), read 5 December 2026 (USD row 1.4266 on 3 December, 1.4213 on 4 December).

| Piece | Published rate | About, in CAD |
|---|---|---|
| Retell voice, estimator with our own phone line (custom telephony) | US$0.11 / min (US$0.04 model + US$0.055 voice engine + US$0.015 voice + US$0 telephony). Page range US$0.07 to US$0.31 | C$0.16 |
| Twilio, Canada, make a call to a Canadian or US number, including toll-free | US$0.0140 / min. Page says current as of October 2026 | C$0.02 |
| One connected return minute, both of those | US$0.124 | **C$0.18** |
| Twilio SIP interface, if it bills on top of the leg above | US$0.0040 / min | under C$0.01. US$0.128 is still about **C$0.18** |
| Twilio inbound to the toll-free, the original missed call | US$0.0220 / min | about C$0.03. Already how the 855 is billed. A hang-up of a few seconds is cents |

Sources, read 5 December 2026: [Retell pricing](https://www.retellai.com/pricing) (estimator showed US$0.11 with custom telephony), [Twilio Canada voice](https://www.twilio.com/en-us/voice/pricing/ca). Our own note in `lib/pricing.ts` still says about C$0.16 a Standard minute. That matches the Retell piece. The extra C$0.02 is Twilio's outbound leg. Use the Standard voice on the call-back agent. A premium voice is a different rate (our file says about C$0.22 before Twilio) and is not this demo.

The 855's monthly number fee (US$2.15) is already paid. This demo adds no new number and no new vendor.

| Use | Minutes | About |
|---|---|---|
| Demo month: 10 connected return calls of 2 minutes, owner's phone only | 20 | **C$4** |
| Light, if we later sold the study's example (16 calls × 2 minutes) | 32 | **C$6** |
| Heavy: 80 connected return minutes in a month | 80 | **C$14** |
| The whole 200-minute pool, if every minute were a return call | 200 | **C$36** |

Unanswered return calls should cost less, because both bills are per connected minute. Confirm on the first live test and write the real cents on the card. A chase of three attempts is out of scope; the study put that near 100 minutes, about half a shop's pool.

These figures are vendor cost. They are not a customer price. Whether a sold return call eats the shop's 200 minutes is an open question below, not a decision.

## Steps

Each step is about 15 to 30 minutes. Do them in order. Do not start until this card is in Ready. Spec run: no box is ticked.

- [x] 1. (HQ 16 Dec: termination URI set to the Twilio trunk, outbound allowed CA, no outbound agent on the number; notes in _HQ/HANDOFFS.md) Read-only check. On the server, load `RETELL_API_KEY` without printing it and GET `https://api.retellai.com/get-phone-number/%2B18557722650`. Write down, outside the repo, whether a termination URI and an outbound agent are set, and where the call webhook points. Do not change Retell or Twilio. Stop if the only fix would touch Messaging settings.
- [x] 2. Pure decision function and unit tests. Inputs: flag, allow-list, direction, to, from, `duration_ms`, metadata, Regina clock. Outputs: call back, or skip with a reason. Cover: flag off, empty list, stranger, outbound, missing duration, 44 seconds, 45 seconds, Saturday 6:01 p.m., Monday 8:59 a.m., our own return call. No network.
- [x] 3. Idempotency-key helper and tests. Same inbound `call_id` always yields the same legal key. A second id yields a different key.
- [x] 4. Draft migration `callback_attempts` as specified above (RLS on, no public policies, unique `inbound_call_id`). Unit-test the "second event does not call" rule with a fake store. Do **not** apply the migration to the live database.
- [x] 5. Wire the decision into `POST /api/retell/events` behind the flag, without changing slot release. Flag off: the route behaves as it does now and does not call Retell. Add the two variables to `.env.example` with a comment. Tests only.
- [x] 6. Mocked create-phone-call client. Assert `from_number` is the 855, `to_number` is allow-listed, `override_agent_id` is the call-back agent and not `agent_fd22fd061d8e5870533ec8f934`, `honor_internal_dnc` is true, and the metadata is set. No live HTTP.

Note (16 Dec): the call-back agent is read from the server's env, not the code. Step 9 puts the new agent's id in `CALLBACK_AGENT_ID` and its published version in `CALLBACK_AGENT_VERSION` (optional) in the server's env, then restarts the app. While the id is unset or badly formed, no call is placed. The code that reads these must be released once before step 10.
- [x] 7. (HQ 16 Dec 20:40Z: on test, flag unset, smoke 22/22, unsigned POST refused) Deploy to the **test** site with the flag unset. Confirm the events route still rejects a bad signature and still frees a slot in tests. Place no call.
- [x] 8. Owner says yes to the table. Apply the migration on the live database only then. Confirm a duplicate `inbound_call_id` is rejected.
  - Done 16 Dec 22:58 UTC: owner (terminal) "Apply callback table". Applied 0018 on live; RLS on; duplicate inbound_call_id rejected (tested in a rolled-back transaction).
- [ ] 9. Owner present. Create the separate call-back agent with the script in this spec (voicemail hangs up, 5-minute cap, same booking tools, Standard voice). Do not publish a new version of the sales agent. If the read-only check found no termination, turn on trunk termination for Retell only. Do not touch Messaging.
- [ ] 10. Owner present. Set the allow-list to the owner's mobile only. Set `CALLBACK_DEMO_ENABLED=1` on the server that answers the 855. Confirm the account webhook is `https://bookfront.ca/api/retell/events`. If a webhook is already set to a different URL, stop and do not overwrite it.
- [ ] 11. **Owner try.** Inside the quiet hours (weekday 9:00 a.m. to 9:30 p.m. Alberta, or weekend 10:00 a.m. to 6:00 p.m.). Call (855) 772-2650, hang up as soon as the assistant starts, and wait up to one minute. Answer the return call once. Hang up. Confirm there is no second call. Then call the line and talk for more than 45 seconds, and confirm it does **not** call back. Turn `CALLBACK_DEMO_ENABLED` off when finished.
- [ ] 12. Write the real vendor cents from that one call on this card. Send this spec's Rules section to the lawyer before any number outside the allow-list is added, and before the add-on is priced or shown on the site.

## Open questions for the owner

1. The return call offers to book, which is the part a lawyer has to clear before we call anyone but you. Are you happy to hear it on your own phone first, and to leave every other number off until the lawyer says yes?
2. We will call back only if the first call lasted under 45 seconds, so a real conversation does not get a second call. Is that the right cut-off for your try?
3. When this is eventually sold, should those minutes come out of the shop's included 200, or be a separate pack? No need to answer before the demo. Nothing goes on the pricing page either way until you decide.

## Not in this card

- WhatsApp (WEB-133).
- A second or third attempt, a next-day call, or a follow-up text.
- Calling a shop's customers, or putting call-back on a shop's number.
- Any change to the published sales agent, the 855 messaging settings, or `/pricing`.
