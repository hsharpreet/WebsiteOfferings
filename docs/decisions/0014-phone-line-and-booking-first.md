# 0014 — Book a call first; the phone line is AI only

Date: 2026-11-01 · Status: accepted (Harry)

- **Why:** Harry works 9 AM to 5 PM and can't take business calls then, and ads will raise call volume.
- **Decision:** the site's main route to Harry is the Cal.com booking link. Weekdays 5-7 PM and Saturdays 10 AM-2 PM, set only in Cal.com.
- **Header:** "Free 15-minute call / Book a time" replaces "Call for details" and the number.
- **Phone line:** (855) 772-2650 never rings Harry's own phone. No call transfer. The Retell agent answers, books or takes a message.
- **Stays visible:** the number remains on About, Privacy, Terms and Messaging, because Twilio verification checks that the business identity and number are consistent.
- **Switch:** `PRICING.aiLineLive` stays false until the agent passes its test calls. Then the site invites calls as a live demo on the AI page, Home and About.
- **Ads:** send clicks to the site or booking link, not call-only ads. Calling the AI is the demo for people who want to try it. Watch per-minute spend and keep the 10-minute call limit.
