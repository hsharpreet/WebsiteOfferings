# 17. Put the Bookfront agent live

_Updated 2026-11-03 from the vendors' current docs. Screens may differ slightly. About 1 to 2 hours._

Passwords, API keys and SIP credentials go straight into each vendor's dashboard. Never paste them
into chat or Git.

## Hold the redeploy until Twilio decides

The live site still shows (855) 772-2650, the number under toll-free review. Last time Twilio
rejected us partly because the site and the number didn't match, so leave the live site as it is
until Twilio approves or replies. Then redeploy (Part 4).

Don't buy or show a second number during the review. The US Voice Integrity, CNAM and Branded
Calling forms don't apply to us (they need a US EIN and address and only change how *outgoing*
calls display), so ignore those emails.

## Before the agent is live: protect your work hours

Check what (855) 772-2650 does now, and make sure it never rings your own phone. In Twilio, open
**Phone Numbers**, then the number, then **Voice Configuration**. If it forwards to your mobile, replace
that with a **TwiML Bin** containing:

```xml
<Response>
  <Say>Thanks for calling Bookfront. Please book a free call at bookfront dot C A, or email hello at bookfront dot C A. Goodbye.</Say>
</Response>
```

Don't touch the number's **Messaging** settings. They belong to the pending review.

## Part 1: Calendar (Cal.com + Google)

Event created: **Free 15-min Bookfront call**, Google Meet: https://cal.com/harpreet-singh-qs7u6a/15min

1. Hours are confirmed: weekdays 5:00 to 7:00 PM, Saturdays 10:00 AM to 2:00 PM, Alberta time.
2. Google Calendar is connected. Book one test call, check that it lands in Google Calendar, and check
   that a Google event blocks that slot. Then cancel it.
3. Booking form: name and email required, with no other required questions, because the agent would
   have to collect them too.

## Part 2: The agent (Retell)

Retell charges per minute. If it asks for a plan or a credit, add a small amount only. Finish its
identity check first; everything below waits on it.

1. In Retell, open **Integrations**, select **Cal.com**, then **Connect** with OAuth. Approve access,
   and confirm it shows under Connected.
2. Create an agent using the settings and prompt in `docs/retell-bookfront-agent.md`, sections 1 and 2.
3. Upload `docs/retell-knowledge-base.md` as the knowledge base.
4. Add the Cal.com tools from section 1. Use the event type's link ID and the America/Edmonton time
   zone.
5. Run a test call in the Retell dashboard, and go through test calls 1 to 10 in section 5.

If the Cal.com connection fails on the free plan, tell me before paying for anything.

## Part 3: The phone number (Twilio to Retell)

Do this only after the test calls pass. Twilio's pending review blocks texts, not voice, and this
keeps the same number, so the site and number still match.

### 3a. Twilio: create the trunk

Twilio Console, then **Elastic SIP Trunking**, then **Trunks**, then **Create new SIP Trunk**.

| Screen | Field | Enter |
|---|---|---|
| General | Trunk name | `bookfront-retell` |
| General | Call recording, Secure trunking, Call transfer | Leave **off** (Retell records the calls itself) |
| General | Everything else | Leave the defaults |
| Termination | Termination SIP URI | Type `bookfront-retell`. Twilio adds `.pstn.twilio.com`. If it says the name is taken, add a suffix, such as `bookfront-retell-ab` |
| Termination | Authentication: IP Access Control Lists | Leave empty |
| Termination | Authentication: Credential Lists | Click **+**, name it `retell`, then add a **username** and a strong **password** (Twilio wants at least 12 characters with upper case, lower case and a number). Save both in your password manager |
| Origination | Origination URI | Click **Add new**. URI `sip:sip.retellai.com`, Priority `10`, Weight `10`, Enabled on |
| Numbers | Add a number | Pick (855) 772-2650 |

Note your termination address. For Retell, use the Oregon edge (`umatilla`), the closest to Alberta:
`bookfront-retell.pstn.umatilla.twilio.com`, with your trunk name in place of `bookfront-retell` if
you added a suffix. If that edge fails the test in 3b, use the plain `bookfront-retell.pstn.twilio.com`.

Once the number is on the trunk, the TwiML Bin stops answering it. Retell answers it instead, so
finish 3b straight away.

### 3b. Retell: import the number

Retell dashboard, then **Phone Numbers**, then **+**, then **Connect to your number via SIP trunking**.

| Field | Enter |
|---|---|
| Phone Number | `+18557722650` (no spaces or brackets) |
| Termination URI | The address from 3a, such as `bookfront-retell.pstn.umatilla.twilio.com` |
| SIP Trunk User Name | The **username** from the credential list (not the list name `retell`) |
| SIP Trunk Password | The password from the credential list |
| Nickname | `Bookfront line` |
| Outbound transport (if shown) | Leave the default, TCP |

Then:

1. Click **Test SIP Connection**. If it fails, check the address for spaces and the username.
2. Save.
3. Open the number and set **Inbound call agent** to the Bookfront agent.
4. Leave **Outbound call agent** empty. We don't make calls.
5. If it shows **Allowed inbound countries**, choose Canada and United States.
6. Leave **Inbound webhook** empty.

### 3c. Check it

Call (855) 772-2650 from your mobile. Check the opening line, the audio and a real booking. Then:

- Confirm in Twilio that the number's **Messaging** settings didn't change.
- To undo at any time, remove the number from the trunk in Twilio. It then goes back to its
  Voice Configuration, so put the TwiML Bin back too.

If Retell asks for other fields not listed here, send me a screenshot before filling them in.

## Part 4: After going live

- Check Retell's **Call History** every day, because messages aren't emailed yet.
- Check spending for the first week, and set a usage limit if Retell offers one.
- Tell me once test calls pass. I'll switch on `aiLineLive`, which invites calls on the site.
- When Twilio approves texts, tell me so I can update the prompt.
- **After Twilio replies**, redeploy the site. That adds the 15-minute booking links, and Privacy
  then lists Retell and Cal.com:

```bash
cd /opt/bookfront && git pull && docker compose up -d --build
```

Stripe setup is in `docs/18-stripe-go-live.md`.
