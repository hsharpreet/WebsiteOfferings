# Fix for the 3rd-caller forward: show our number (Twilio 32204)

- From: test 2026-12-10 (docs/test-reports/2026-12-10-third-caller-forward-check.md). Owner chose option 1 (Tg 1966).
- Cause: Retell backup mode sends the forwarded leg out through our Twilio Elastic SIP trunk with From = the original caller. Twilio termination needs From = a number we own or a verified caller ID, so it refuses with 32204.

## Fix (Twilio Console, about 5 minutes; Twilio documents this as Console steps, no API found)
Source: https://www.twilio.com/docs/sip-trunking/sip-header-manipulation (checked 2026-12-11).
1. Elastic SIP Trunking > Settings > SIP Header Manipulations > Create. Friendly name: `bookfront-forward-callerid`.
2. Add a Request Rule with **no conditions** (the docs: a rule without conditions runs on every INVITE).
3. Action: target **From Number**, operation **Replace with** `+18557722650`. Twilio changes the From user first and copies it to P-Asserted-Identity, Remote-Party-ID and Contact. Use the Console "test" to check it. Save.
4. Elastic SIP Trunking > Manage > Trunks > our trunk (termination URI `bookfront-retell.pstn.twilio.com`) > **Termination** > Header Manipulation: pick `bookfront-forward-callerid` > Save.

## Effects
- Every call our trunk sends out shows (855) 772-2650. Today that is only forwarded calls (no outbound AI calls exist). A future call-back feature (WEB-132) would show the same number, which is what we want.
- The shop sees the 855 number, not the client's. Later: text the shop "Forwarded call from <client number>" (needs the client number from the Retell event).
- Undo: Trunk > Termination > Header Manipulation > none > Save.
- Later option to keep the client's number: Twilio "Immutable Call Forwarding" with X-Twilio-CallToken (public beta, 23 Jun 2026); needs Retell to send the token back. Ask Retell support before relying on it.

## Retest (5 minutes, with the owner)
`/root/third-caller.sh fwd_on` → caller dials the 855 → target phone rings showing 855 → `fwd_off`. Then the full runbook from 1.1.
