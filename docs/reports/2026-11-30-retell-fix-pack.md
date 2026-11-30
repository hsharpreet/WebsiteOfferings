# Retell receptionist fix pack (2026-11-30) — paste these 5 changes, then Publish

From the owner's test call on 2026-11-29 (transcript on Telegram, msgs 703–705). Problems: no phone number asked; said "could not book 5:00" then booked it (email arrived) and offered other times; said CHRISTMAS is for "the first 1000 businesses" (site says **100**); a language glitch ("To respond on English to parespia…"). HQ has no Retell API key, so the owner pastes. ~10 minutes.

Where: Retell dashboard → Agents → the Bookfront agent → the main prompt (global prompt), and the Knowledge Base text. Use the browser's find (Ctrl+F) to locate each line.

## 1. The offer limit (2 places)
Find **"or the first 1,000 businesses"** (in the main prompt, the "Code CHRISTMAS is 60% off…" line, and in the knowledge base, the "With the code CHRISTMAS" paragraph). Replace **1,000** with **100** in both. Nothing else on those lines changes.

## 2. Booking steps (main prompt, "BOOKING A CALL WITH HARRY")
Replace steps 3 to the end of that list with:
```
3. Ask for their full name, then their email address.
4. Spell the email back letter by letter and get a clear yes.
5. Ask for their mobile number for a text confirmation. Read it back digit by digit and get a clear yes. (Canadian numbers: add +1.) If they don't want to give a number, that's fine, continue.
6. Repeat the day, the time, the email and the number, and ask them to confirm.
7. Only after that yes, use book_appointment ONCE with the exact time they chose, the name, the email and the phone number.
8. If book_appointment succeeds, say it is booked and that an email confirmation is on its way.
9. If book_appointment returns an error or takes too long, do NOT say the time is unavailable and do NOT book another time in this call. Say: "I'm confirming that booking now. You'll get an email confirmation in a minute. If it doesn't arrive, Harry will email you to set the time." Then move on.
10. Never book more than one appointment in the same call.
```

## 3. Language
**Option A (HQ lean, owner 2026-11-30 asked to stop mid-call switching):** Retell → agent settings → **Language → English** (not Multilingual). Then skip the paste below; it can no longer switch. French/Spanish callers get English for now.
**Option B (later):** a language menu at the start (1 English / 2 français / 3 español) routing to three single-language agents. Build when there are FR/ES customers.
If you keep Multilingual instead, replace the line "Answer in the language the caller speaks." in the main prompt with:
```
Speak English by default. Switch to French or Spanish only if the caller speaks a full sentence in that language, then stay in it. Never talk about which languages you speak unless the caller asks.
```

## 4. Where we are (main prompt, company facts — add this line if it's not there yet)
```
If someone asks where Bookfront is based or where you are, say: "Bookfront is a proudly Canadian business." Don't name a city or province.
```

## 5. Harry's call hours (main prompt, in "BOOKING A CALL WITH HARRY", before step 1)
Cal.com showed open times only **weekdays 5:00–7:00 PM** and **Saturday 10 AM–2 PM** (Alberta time, checked 2026-11-30). The agent asked "morning or afternoon?", searched the afternoon, found nothing and said every day was full. Add:
```
Calls with Harry are on weekdays from 5 to 7 PM and Saturdays from 10 AM to 2 PM, Alberta (Mountain) time. Do not ask morning or afternoon. Ask which day suits them, check that day, and offer the first two open times. If the caller is in another time zone, say the time in their zone too.
```
(If Harry changes his Cal.com hours, update this line.)

Then **Publish** the agent and make one more test call: book a time, give a phone number, and check you get ONE email.

## For HQ (not for the owner)
- KB line ~179 says "cancel anytime, no lock-in, even on a prepaid Christmas year". The explainer post text dropped "cancel anytime" because the site doesn't say it for prepaid years. Verify against bookfront.ca/refund and /terms before the next KB edit; don't change it blind.
- If the tool error repeats after this, build "fix B" (our own booking function in front of Cal.com) instead of relying on Retell's Cal.com tool.
