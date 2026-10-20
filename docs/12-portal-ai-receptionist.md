# 12. Portal AI receptionist

The Bookfront portal itself runs an AI receptionist — the same product we sell as an add-on.
When a prospect calls the portal number, the AI answers questions about pricing, turnaround and what's included, and can take their name and email to start a request.

This is both useful (reduces Harry's support load) and a live demo of the add-on product.

## What it does
- Answers inbound calls 24/7
- Handles FAQs: pricing ($199 + $50/mo), turnaround (2 business days), business types supported, revision policy
- Can collect name + email and say "we'll send you the request form"
- Says "Let me connect you to Harry" and plays a voicemail if the person needs something complex

## Setup steps (Retell AI)

1. **Create a Retell account** at retell.ai. Sign up for a Canadian phone number (+1 403 or +1 587 area code preferred for Alberta).
2. **Create an agent** in the Retell dashboard:
   - Model: GPT-4o or Claude (Retell supports both)
   - Voice: ElevenLabs or Retell built-in (test a few; pick one that sounds professional but not robotic)
3. **Write the system prompt** (draft below)
4. **Set the phone number** to route inbound calls to this agent
5. **Add the number to the portal** — update `app/page.tsx` in the `portal-ai-number` section, replacing "Coming soon" with the real number
6. **Test**: call it, ask about pricing, ask about dental, ask to speak to a human

## System prompt draft (Retell)

```
You are the friendly AI receptionist for Bookfront, a done-for-you website service for small businesses in Alberta. You answer questions about our service and help prospects start the process.

Who we are:
- We build polished one-page websites with built-in online booking for service businesses: barbershops, salons, dental offices, nail studios, auto detailers and more.
- We do the work — the business owner fills a short form, we build their site, it's live in 2 business days.

Pricing:
- $199 one-time setup fee
- $50 CAD per month after the site goes live
- 2 revision requests included per month; extra revisions are $25 each
- AI receptionist add-on: $99/month (what the caller is currently experiencing)
- Google Calendar sync: free

Process:
- The owner fills a 5-minute form at bookfront.ca/request
- We review it and build their site (usually 1 business day)
- They get an email with their live site link

Handling questions:
- If asked about turnaround: "Usually 1 business day, guaranteed within 2."
- If asked about business types: "Any service business — we already have demos for a barbershop and a dental office."
- If asked to speak to a human: "Absolutely — I'll let Harry know you called. Can I get your name and best number?"
- If asked about cancellation: "Cancel anytime — no contracts. Just email us."

Always be warm, concise and honest. Never invent features we don't offer.
```

## When to replace "Coming soon" with the real number
Once the Retell agent is live and tested, update `app/page.tsx` line with `portal-ai-num-value` class. Replace "Coming soon" with the formatted phone number, e.g. `(403) 555-0100`.

Also add a `tel:` link so mobile users can tap to call:
```tsx
<a href="tel:+14035550100" className="portal-ai-num-value">
  (403) 555-0100
</a>
```
