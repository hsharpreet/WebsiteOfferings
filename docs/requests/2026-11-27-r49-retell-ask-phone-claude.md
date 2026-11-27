# Run 49 (Claude): make the 855 AI receptionist ask for a mobile number and pass it to Cal.com (the phone is now required on the 15-min event)

- From: owner in the terminal, 2026-11-26 20:20 (Calgary). Follows "4 phone yes" (r45 gap). HQ wrote this request.

## Owner's words
> calcom_text_events - table created
> Phone number should now be a required field on Cal.com.

## Why it's urgent
The owner made "Phone number" a **required** booking question on the 15-minute Cal.com event. The Retell agent books through Cal.com, and r45 found that its prompt collects only name + email. **Bookings made by the AI may now fail** because the required phone is missing. Fix that first.

## Do
1. **Check (read-only first):**
   - Using the Cal.com and Retell API keys from the project `.env` (names only, never print values), read the 15-min event type's booking fields: the phone field's slug and type.
   - Read the live Retell agent(s) used by the 855 number: LLM prompt + the Cal.com booking tool config.
   - Save the current prompt and tool config to `docs/reports/2026-11-27-retell-backup/` (no keys in them).
2. **Fix:**
   - Update the Retell LLM prompt: after the email step, "Ask for their mobile number, read it back digit by digit, and confirm."
   - Make the booking tool send it in the field Cal.com expects (`attendeePhoneNumber` or the booking-field slug found in step 1).
   - If Retell's built-in Cal.com tool can't send a phone, say so and propose the smallest alternative (e.g. a custom function to our own `/api` endpoint that books via the Cal.com API). Don't build that alternative in this run unless it is under ~1 h and fully tested.
   - Keep everything else in the prompt the same. Use EN/FR/ES wording if the prompt is multilingual.
3. **Verify:**
   - Use Retell's test or simulation features (web call / LLM playground / simulation API) if the API allows it without a real phone call, and book a test slot with a fake test phone.
   - Then cancel that booking right away. **Use an obviously test name like "HQ Test".** Don't text real customers.
   - If no safe automatic test is possible, write the exact 2-minute test-call script for the owner.
4. Write the result into the WEB-084 card text and `docs/STATUS.md`, and the rollback steps (restore the backup) into the Result.

## Hard rules
- Change only the 855 receptionist agent's prompt/tool for phone collection. Don't touch numbers, billing, voices, or other agents. Don't buy anything.
- Never print secrets. Back up before changing. No code deploy in this run (if code is needed, stop and describe it).

## Done means
- [ ] The prompt + tool are updated with a backup saved; a test booking shows the phone in Cal.com (or the owner test script is written). Fill in `## Result` below.

## Result
**Not applied live. Docs only.** This unattended session had no `.env` (only `.env.example` exists) and could not read environment variables, so the Cal.com and Retell APIs were not reachable. Nothing live was read, backed up or changed; no keys were printed.

Written: `docs/reports/2026-11-27-retell-backup/README.md` with (1) how to back up the live agent and flow, (2) the exact replacement for booking steps 3 to 7 (asks for the mobile after the email, reads it back digit by digit, passes it to `book_appointment`), (3) the tool risk: Retell's built-in Cal.com book tool may not send a phone; if not, the smallest fix is a custom function to our own `/api` endpoint calling Cal.com `POST /v2/bookings` with `attendee.phoneNumber` (about 1 to 2 h plus a deploy), or make Phone optional in Cal.com as a stopgap, (4) the owner's 2-minute test script.

**Urgent:** until this is done, AI phone bookings may fail because Phone is required on the 15-min event. Fastest safe step: make the phone question optional in Cal.com, or run the steps in the README.

**Rollback:** restore the saved `agent.json` / `flow.json` (or Retell Versions, version 13, Restore, Publish).

Lint, typecheck and tests not run (docs only).
