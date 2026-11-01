# 17. Put the Bookfront agent live

_Written 2026-11-01 from the vendors' current docs. Screens may differ slightly. About 1 to 2 hours._

Passwords, API keys and SIP credentials go straight into each vendor's dashboard. Never paste them
into chat or Git.

## Before the agent is live: protect your work hours

Check what (855) 772-2650 does now, and make sure it never rings your own phone. In Twilio, open
**Phone Numbers**, then the number, then **Voice Configuration**. If it forwards to your mobile, replace
that with a **TwiML Bin** containing:

```xml
<Response>
  <Say>Thanks for calling Bookfront. Please book a free call at bookfront dot C A, or email hello at bookfront dot C A. Goodbye.</Say>
</Response>
```

## Part 1: Calendar (Cal.com + Google)

Event created: **Free 15-min Bookfront call**, Google Meet: https://cal.com/harpreet-singh-qs7u6a/15min

Still to confirm on Cal.com:

1. Hours are confirmed: weekdays 5:00 to 7:00 PM, Saturdays 10:00 AM to 2:00 PM, Alberta time.
2. Google Calendar is connected. Book one test call, check that it lands in Google Calendar, and check
   that a Google event blocks that slot. Then cancel it.
3. Booking form: name and email required, with no other required questions, because the agent would
   have to collect them too.

## Part 2: The agent (Retell)

Retell charges per minute. If it asks for a plan or a credit, add a small amount only. Finish its
identity check first; everything below waits on it.

1. In Retell, open **Integrations**, select **Cal.com**, then **Connect** with OAuth. Domain: Cal.com.
   Approve access, and confirm it shows under Connected.
2. Create an agent using the settings and prompt in `docs/retell-bookfront-agent.md`, sections 1 and 2.
3. Upload `docs/retell-knowledge-base.md` as the knowledge base.
4. Add the Cal.com tools from section 1. Use the event type's link ID and the America/Edmonton time
   zone.
5. Run a test call in the Retell dashboard, and go through test calls 1 to 10 in section 5.

If the Cal.com connection fails on the free plan, tell me before paying for anything.

## Part 3: The phone number (Twilio to Retell)

Do this only after the test calls pass. Twilio's pending approval blocks texts, not voice.

In Twilio, under **Elastic SIP Trunking**:

1. Create a trunk named `bookfront-retell`.
2. **Termination:** set a URI, and create a credential list with a username and password. Your
   address for Retell is `{your-trunk-domain}.pstn.{edge}.twilio.com`. Use the closest edge.
3. **Origination:** add `sip:sip.retellai.com`.
4. **Numbers:** move (855) 772-2650 onto this trunk.

In Retell, under **Phone Numbers**:

5. Choose **Connect via SIP Trunking**. Enter the number and termination address, plus the credential
   username and password.
6. Click **Test SIP Connection**, then save.
7. Assign the Bookfront agent as the number's inbound agent.

Then call (855) 772-2650 from your mobile. Check the opening line, the audio and a real booking.
Afterward, confirm in Twilio that the number's text-message settings didn't change, since Retell's
guide covers voice only. To undo, move the number off the trunk in Twilio.

## Part 4: After going live

- Check Retell's **Call History** every day, because messages aren't emailed yet.
- Check spending for the first week, and set a usage limit if Retell offers one.
- Tell me once test calls pass. I'll switch on `aiLineLive`, which invites calls on the site.
- When Twilio approves texts, tell me so I can update the prompt.
- Redeploy the site so Privacy lists Retell and Cal.com:

```bash
cd /opt/bookfront && git pull && docker compose up -d --build
```
