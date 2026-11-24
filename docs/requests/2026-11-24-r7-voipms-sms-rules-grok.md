# Run 7 (Grok): WEB-059 research. Can VoIP.ms carry booking texts for many businesses?

## Context (HQ's clean brief)
Bookfront builds websites with online booking and AI receptionists for small Canadian businesses. We want to send each business's **clients** booking texts (confirmations, reminders, changes, cancellations), e.g.:
"Bookfront: Northline Barbers. Hi Marcus, your booking is confirmed for Nov 24, 9:00 AM. Confirm or change: bookfront.ca/b/x7k2p Reply STOP to opt out."
Twilio approved our toll-free number only for Bookfront's own account texts; texting for other businesses would need each business verified separately (docs/19-twilio-toll-free-resubmission.md).
We now have a **VoIP.ms** account with a local Alberta number (403) and the API (docs/21-voipms-sms-plan.md). The owner wants to know whether we can send all customers' booking texts from VoIP.ms with the "Bookfront: <shop>." prefix instead.

## Questions (write `docs/research/2026-11-24-voipms-sms-rules.md`, under 800 words, with links)
1. VoIP.ms's own rules for SMS: acceptable use, A2P/commercial messaging, sending on behalf of other businesses, rate and volume limits per DID, and any registration they require. Quote voip.ms wiki/ToS pages.
2. Canadian carrier rules for A2P texts on **local 10-digit numbers** (filtering, the CTIA/CWTA guidelines, whether Canada has a 10DLC-style registration). Is toll-free or a local number better for this?
3. CASL: are booking confirmations and reminders "transactional" (consent and STOP rules)?
4. Recommendation: one shared number for all shops vs one number per shop vs staying on Twilio with per-business verification. Give the risks and monthly cost at 5, 20 and 50 shops at about 300 texts per shop per month.

## Rules
Research only, **no code or app changes**. Mark anything you couldn't verify on an official page as "unverified". Append a `## Result` to this file listing the output path.

## Done means
The file answers all 4 questions with official links and ends with a clear recommendation.
