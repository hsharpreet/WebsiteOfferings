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
