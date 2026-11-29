# Retell phone-number fix (run 49): Cal.com phone field verified OPTIONAL 2026-11-29 (public event data). Prompt paste sent to owner (Tg 633), not yet confirmed.

**Why not applied:** this unattended session had no `.env` (only `.env.example` exists in the repo) and the shell could not read environment variables, so the Cal.com and Retell APIs could not be called. Nothing live was read, backed up or changed. No keys are in this file.

## Backup
No live backup exists yet. The last published copy of the prompt is in git: `docs/retell-publish-2026-11-25.md` (agent version 13, flow version 13) and `docs/retell-bookfront-agent.md` section 2. **Before editing live, save the real thing** (HQ, with keys, names only in output):
1. `GET https://api.retellai.com/get-agent/{RETELL_AGENT_ID}` then `GET /get-conversation-flow/{conversation_flow_id}` (flow `conversation_flow_a19a2e701548`). Save both JSON files here as `agent.json` and `flow.json`.
2. Rollback = publish a new version from the saved JSON (or from version 13 in the Retell dashboard: Versions, Version 13, Restore, Publish).

## Step 1 (read-only): the phone field in Cal.com
`GET https://api.cal.com/v2/event-types/{id}` with header `cal-api-version: 2024-06-14`; read `bookingFields`. The phone field is usually `{"type":"phone","slug":"attendeePhoneNumber","required":true}`. Write the real slug here: ______

## Step 2: prompt change (the only edit)
In "BOOKING A CALL WITH HARRY" (global prompt, and the booking node if the flow repeats it), replace steps 3 to 7 with:

```
3. Ask for their full name, then their email address.
4. Spell the email back letter by letter and get a clear yes.
5. Ask for their mobile number. Read it back digit by digit and get a clear yes. (Canadian numbers: add +1.) If they don't want to give a number, that's fine, continue.
6. Repeat the day, the time, the email and the number, and ask them to confirm.
7. Only after that yes, use book_appointment with the exact time they chose, the name, the email and the phone number.
8. Say it is booked only when the tool succeeds. Tell them an email confirmation is on its way.
```
French/Spanish: the prompt is English with "answer in the caller's language", so no separate wording is needed.

**Also add (D-020, owner 2026-11-29):** in the general/company-facts part of the global prompt, add this line:
```
If someone asks where Bookfront is based or where you are, say: "Bookfront is a proudly Canadian business." Don't name a city or province.
```

## Step 3 (owner step): Call-recording notice in the greeting
PIPEDA (Canada) requires telling callers when calls are recorded, and roughly 12 US states (including California, Florida and Washington) require all-party consent. Unattended runs have no Retell API access, so this is an **owner step** to apply in Retell (for Bookfront's own agent and every client AI receptionist):
- The greeting **must start with**: `Hi, you've reached <Shop>. This call may be recorded.`
  - For Bookfront's own `(855) 772-2650` line: `Hi, you've reached Bookfront. This call may be recorded.`
- Update the begin message / greeting node in Retell before publishing the next agent version, and copy the same opening into every client AI receptionist template.

## Tool question (the real risk)
Retell's built-in Cal.com `book_appointment` tool takes name, email, time and timezone. I could not confirm it can send a phone. In the tool's settings look for a phone / extra-fields option; if there is none:
- **Smallest alternative:** replace `book_appointment` with a custom function pointing at our own endpoint (for example `POST /api/retell/book`) that calls Cal.com `POST /v2/bookings` with `attendee.phoneNumber`. About 1 to 2 h with tests, plus a deploy (not done: no code deploy allowed in this run).
- **Zero-code stopgap:** in Cal.com make the phone question optional again on the 15-min event so AI bookings do not fail, and keep the prompt asking for the number only for the text (WEB-084 skips bookings without one).

## Owner 2-minute test (after the change is published)
1. Call (855) 772-2650 (or a Retell web call). Confirm the opening greeting starts with "Hi, you've reached Bookfront. This call may be recorded." Then say: "I'd like to book a call with Harry."
2. Name: "HQ Test". Email: your own. Phone: your own mobile (a real one, so the WEB-084 text can be checked; it texts you only).
3. Confirm the agent asks for the number after the email, reads it back digit by digit, and says "booked".
4. Open Cal.com, Bookings: the booking shows your phone number. A text from the 855 number arrives.
5. Cancel it from the Cal.com email link (or say "cancel my call" to the agent).
If step 3 says "sorry, I couldn't finish" or no booking appears, the built-in tool does not send the phone: use the alternative above.
