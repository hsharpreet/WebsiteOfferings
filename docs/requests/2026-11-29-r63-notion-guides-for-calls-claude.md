# Run 63 (Claude): Notion guides for the person taking Bookfront calls (the owner's wife)
- From: HQ queue; owner (Telegram 413, 2026-11-28): Notion is the owner's reading surface, "especially the artifacts and guides made for the owner's wife (call scripts, understanding the project)". Markdown stays the source of truth.
- Agent: business-analyst (writing) — docs only, no code.
- Notion hub: https://www.notion.so/3ff25c2ad4f081a5881bd1cda667d140 (WebsiteOfferings). Use the `notion-sync` skill's conventions for where pages go.

## Read first (facts must come from these; the live site wins on any conflict)
- `docs/22-call-cheat-sheet.md` (prices, CHRISTMAS wording, what not to quote), https://bookfront.ca/pricing and https://bookfront.ca (check today).
- `docs/PROJECT.md`, `docs/specs/WEB-089-inhouse-booking.md` (what online booking does), the AI receptionist pages on the site.
- `docs/DECISIONS.md` D-005 (plan names; the wife was confused by the old booking name).

## Make 3 Notion pages under a new "Guides for calls" page in the hub (plain, friendly English, short sentences, no jargon)
1. **How Bookfront works (5-minute read):** what we sell (the 3 offerings), who it's for (salons, barbers, spas, clinics), what the customer gets after they pay, how long setup takes, who to hand to for custom quotes ("I'll have Harpreet quote that").
2. **Call script:** opening line, 4–5 questions to ask the shop owner, which plan fits which answer, how to say the CHRISTMAS offer exactly as the cheat sheet says, how to close (send them to bookfront.ca or book a demo), how to end the call politely.
3. **Common questions and answers:** 10–15 real objections (price vs booking apps, "I already have Instagram", "is the AI receptionist a robot?", contracts/cancelling — only what the site states, texts/consent, French/Spanish support) with a short answer each. Anything the site doesn't state → "Let me check with Harpreet and call you back."
- Each page: a one-line "Last checked against bookfront.ca: <date>" at the top. A copy of each page as markdown in `docs/guides/calls/` (git stays the source of truth).

## Hard rules
- No code, no deploy, no prices or promises that aren't on the live site or in the cheat sheet. Don't share secrets. Don't move board cards.
- Update `docs/STATUS.md` and the Result below with the 3 Notion URLs.

## Result
