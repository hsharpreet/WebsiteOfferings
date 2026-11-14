# 17. The Bookfront phone agent: how it is set up

_Rewritten 2026-11-13. The set-up steps are done; this is the record of what exists and how to undo
it. Prompt and settings: `docs/retell-bookfront-agent.md`. Facts the agent uses:
`docs/retell-knowledge-base.md`._

## What exists

| Part | Detail |
|---|---|
| Number | (855) 772-2650, Twilio toll-free |
| Twilio | Elastic SIP trunk with the number on it; origination `sip:sip.retellai.com` |
| Retell | Number imported over SIP; inbound agent "Bookfront.ca agent" (`agent_fd22fd061d8e5870533ec8f934`), a conversation-flow agent (`conversation_flow_a19a2e701548`) |
| Calendar | Cal.com "Free 15-min Bookfront call", Google Meet, connected to Retell. Hours live in Cal.com: weekdays 5-7 PM, Saturdays 10 AM-2 PM, Alberta time |
| Knowledge base | `knowledge_base_48f0bcacabe3c743`, one text source: "Bookfront facts and prices 2026-11-13" (a copy of `docs/retell-knowledge-base.md`) |
| Limits | 5-minute calls, hang up after 30 seconds of silence, no call transfer, no outbound calls |

The number answers with the **latest published** version. Edits made through the API land in a
draft, and Harry presses **Publish** in Retell.

## Changing what the agent says

1. Edit `docs/retell-knowledge-base.md` (and the prompt in `docs/retell-bookfront-agent.md` if needed).
2. Update the draft's global prompt and the knowledge-base text through Retell's API from the VPS
   (the key is in `/opt/bookfront/.env`; `/root/retell_update.py` is the last script used).
3. Harry tests the draft in Retell (web call) and presses Publish.

## Rules

- Never change the number's **Messaging** settings in Twilio. They belong to the toll-free approval.
- The US Voice Integrity, CNAM and Branded Calling forms do not apply (they need a US EIN).
- Messages the agent takes appear only in Retell's **Call History** until an alert is built.

## To undo

Remove the number from the trunk in Twilio. It then follows its own Voice Configuration, so put a
TwiML Bin there that says to book at bookfront.ca or email hello@bookfront.ca.
