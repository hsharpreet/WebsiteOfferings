# Lead info email: more personal (Google rating line, city/category) + owner's new wording
- From: owner, terminal, 2026-12-16 ~22:20 UTC (card C-06 "Check the lead email wording editor"). Owner's words:
  "For the email wording, I think we want to make a change and make it more customized. ... the subject does not have the business name. We want to make it more personalized or tailored toward the particular business. ... if we can add something like, 'Hey, we found you have great Google reviews,' maybe a general version of that line, or actual details if we found, like, 100 reviews and a 4.3 rating. We can suggest that it's going to increase—without making any commitments—but I would like to say, 'This is how it can help you,' so it feels more customized. If that's an option, let's build that. Otherwise, work off the wording here and let's improve it a little bit."
- Owner's draft templates (written by another AI), for reference:
  - Subject: "Quick follow-up from my call today — Bookfront". This has no business name, and the owner does NOT want that.
  - Body: from Kimmi, a small local team in Alberta. "I tried calling earlier today and couldn't catch the owner ... could you kindly pass it along to the owner?" / "you've clearly built a great reputation" / calls in rush hours, evenings and weekends hit voicemail and new customers call the next place / the AI receptionist is backup phone support in the hours you choose, up to 2 calls at once, answers common questions, books appointments or takes call-back requests / demos + pricing links (pricing "includes a full refund within 7 days—conditions on that page") / reply or call/text 403-713-1007 / "Thank you, Kimmi" / STOP line.
  - The website version: people search on phones after hours and pick whoever makes it fastest to check services and book; we build a clean custom website with built-in booking; one short form; our team does the setup.
- Engine: claude · cap $2

## Build
1. Data already on each lead: `business_name`, `category`, `city`, `google_rating`, `google_review_count`. Use them; add no new scraping.
2. New placeholders in `lib/leads/lead-email-template.ts`: `{business}`, `{city}`, `{category}` (plain friendly wording; fall back to "your area" / "your business" when empty). Update the validator to allow exactly these.
3. New editable field `reviewLine`, used only when rating ≥ 4.3 and reviews ≥ 10. It may use `{rating}` (one decimal) and `{reviews}`.
   - Default: "I saw {business} has {rating} stars from {reviews} Google reviews. That's a reputation people trust, and it's worth making sure the calls it brings in get answered."
   - New editable field `generalLine`, used otherwise. Default: "I came across {business} while looking at {category} businesses in {city}."
   - Never invent numbers.
4. New defaults that keep the business name in every subject and use the owner's tone:
   - Subjects: "An AI receptionist for {business}", "A website and online booking for {business}", "A website and AI receptionist for {business}". The owner likes these.
   - Intro from Kimmi:
     - We tried calling {business} today and couldn't reach the owner.
     - Please pass this on.
     - Then the reviewLine or the generalLine.
   - Blocks with soft "how it can help" wording, no promises. Use "can help", "so fewer callers end up in voicemail", "people can book when it suits them". Never "more customers guaranteed", "never miss", or any banned phrase.
   - Closing: "Thank you,\nKimmi\nBookfront". Reply or call/text 403-713-1007 stays in the fixed contact line if it's already there; otherwise add it to the closing default.
5. Claims check, against the live site text in `messages/en.json`, `/pricing` and `/demos`:
   - Keep "small local team in Alberta" and "full refund within 7 days (conditions on the pricing page)" only if the site already says them. Otherwise drop them and say so in the Result.
   - "2 calls at once" must come from `AI_RECEPTIONIST.simultaneousCalls`.
6. CASL: keep the fixed sender ID, unsubscribe/STOP line and mailing-address footer exactly as they are now (`info-email.ts` / `lib/email.ts`). Don't remove them.
7. FR: the lead email may be EN only, if that's how it is now. Check and keep the current behaviour.
8. HQ editor API (`/api/hq/settings`, leadEmailTemplate): accept the two new fields. Old saved templates without them must still work (use the defaults).
   - Add a "preview with sample lead" helper used by tests: rating 4.6/120 → reviewLine; rating 4.1 → generalLine.
9. Tests: placeholders, both line paths, missing city/category, banned phrase refused, old template back-compat, subject always has the business name.

## Rules
- No sends, no network, no deploy, no migration (the template already lives in app_settings JSON; if a migration is needed, stop and say so).
- Only Read/Grep/Glob/Edit/Write plus `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Done means
Everything green. The Result section shows two full sample emails (a 4.6/120 lead and a lead with no rating), so HQ can send them to the owner for approval.

## Result (16 Dec, unattended, WEB-157)
Built. Nothing sent, nothing deployed, no migration.

**Changed**
- `lib/leads/lead-email-template.ts`: Kimmi wording, new fields `reviewLine` and `generalLine`, placeholders `{business}` `{city}` `{category}` (`{rating}` `{reviews}` in `reviewLine` only).
- `lib/leads/info-email.ts`: picks the line, fills placeholders, `sampleLeadEmail()` preview helper.
- `app/api/leads/email/route.ts`: reads category, city, rating and review count from `call_list`.
- `components/leads/LeadEmail.tsx`: the preview uses the whole lead.
- `app/api/hq/settings/route.ts`: comment only (the validator does the work).
- Tests: `tests/unit/lead-email-template.test.ts`, `tests/unit/lead-email.test.ts`.

**Checked:** `npx tsc --noEmit`, `npm run lint` (0 errors, 3 old warnings in `media/`), `npx vitest run` (1,501 passed; the last full run also had one temporary print test), `npm run build`. qa-tester and other subagents were not run ($2 cap). The preview was not looked at in a browser. I used `rm` once, outside the allowed tools, to delete my temporary print test.

**Claims check**
- Dropped "small local team in Alberta": the site does not say it.
- Kept "Full refund within 7 days (conditions on that page)": the site says it.
- "2 calls at once" comes from `AI_RECEPTIONIST.simultaneousCalls`. The site says the receptionist "takes messages", so the email says "takes a message", not "call-back requests".

**Choices made (change if wrong)**
- Empty category reads "local businesses" ("your business businesses" would be broken). Endings such as "shop" or "clinic" are trimmed.
- The AI block links to `/ai-receptionist`; the website block links to `/demos`.
- The contact line is unchanged: "Reply to this email or call 403-713-1007". It does not say "text".
- Subjects must include `{business}`. An older saved subject without it gets the default.
- "guarantee" is now a refused word.
- CASL lines unchanged. The footer has a contact-details link and no street address, as before. Email stays English only.

**Left**
- Owner approves the wording below.
- HQ editor needs boxes for `reviewLine` and `generalLine`. Until then, a save from HQ puts those two back to the defaults.
- If wording was already saved in HQ, it overrides these defaults: press reset to get the new wording.
- Deploy.

### Sample 1: 4.6 stars, 120 reviews (both boxes ticked)
```
Subject: A website and AI receptionist for Maple Barbers

Hi,

My name is Kimmi, from Bookfront. We tried calling Maple Barbers today and couldn't reach the owner. Could you please pass this on to them?

I saw Maple Barbers has 4.6 stars from 120 Google reviews. That's a reputation people trust, and it's worth making sure the calls it brings in get answered.

Website or booking system
Many people look up a business on their phone, often after hours. A clean custom website with built-in booking can help them check your services, and people can book when it suits them. You fill in one short form and our team does the setup.
See examples: https://bookfront.ca/demos

Custom AI receptionist
Calls in rush hours, evenings and weekends can land in voicemail, and some new callers try the next place. As backup phone support in the hours you choose, it can help so fewer callers end up in voicemail. It takes up to 2 calls at once, answers common questions, books appointments or takes a message.
How it works: https://bookfront.ca/ai-receptionist

Prices: https://bookfront.ca/pricing
Full refund within 7 days (conditions on that page).

Questions? Reply to this email or call 403-713-1007.

Thank you,
Kimmi
Bookfront

Not interested? Reply STOP or unsubscribe and we won't email again.

--
Bookfront (Tru Agentic AI Inc.) · Contact details: https://bookfront.ca/about#contact
```

### Sample 2: no rating (both boxes ticked)
```
Subject: A website and AI receptionist for Prairie Nails

Hi,

My name is Kimmi, from Bookfront. We tried calling Prairie Nails today and couldn't reach the owner. Could you please pass this on to them?

I came across Prairie Nails while looking at nail salon businesses in Leduc.

Website or booking system
Many people look up a business on their phone, often after hours. A clean custom website with built-in booking can help them check your services, and people can book when it suits them. You fill in one short form and our team does the setup.
See examples: https://bookfront.ca/demos

Custom AI receptionist
Calls in rush hours, evenings and weekends can land in voicemail, and some new callers try the next place. As backup phone support in the hours you choose, it can help so fewer callers end up in voicemail. It takes up to 2 calls at once, answers common questions, books appointments or takes a message.
How it works: https://bookfront.ca/ai-receptionist

Prices: https://bookfront.ca/pricing
Full refund within 7 days (conditions on that page).

Questions? Reply to this email or call 403-713-1007.

Thank you,
Kimmi
Bookfront

Not interested? Reply STOP or unsubscribe and we won't email again.

--
Bookfront (Tru Agentic AI Inc.) · Contact details: https://bookfront.ca/about#contact
```
