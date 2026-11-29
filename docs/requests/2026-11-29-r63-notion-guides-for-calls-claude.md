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

**Done (docs only, no code, no board moves).**

Notion (under the hub, new "Guides for calls" page: https://app.notion.com/p/42725c2ad4f081c6be78e5a6df4a74d3):
1. How Bookfront works (5-minute read): https://app.notion.com/p/42725c2ad4f081e5aeabeb6b8ec4d256
2. Call script: https://app.notion.com/p/42725c2ad4f081229c99e888973f6a0c
3. Common questions and answers (18): https://app.notion.com/p/42725c2ad4f08163aee9fca41d260e15

Markdown copies: `docs/guides/calls/01-how-bookfront-works.md`, `02-call-script.md`, `03-common-questions.md`. Each starts with "Last checked against bookfront.ca: 2026-11-28".

How checked: read `docs/22-call-cheat-sheet.md`, PROJECT.md, D-005, and fetched live bookfront.ca, /pricing, /ai-receptionist, /messaging, /what-you-get, /refund and /support. The live site won on conflicts. No tests run (docs only).

Choices made:
- Plan names follow the live site ("Custom Website + Booking"), not D-005's "Online Booking"; the guide describes it as online booking in plain words.
- Calls at once: 2 (live pricing page agrees with the cheat sheet).
- Not stated on the site, so the guides say "check with Harpreet": consent law detail, languages switched mid-call, keeping an existing site, what happens to calls outside AI hours.

Left for the owner:
- Site conflict: the AI receptionist FAQ says callers agree to booking texts by booking; /messaging says it is an empty-by-default checkbox. Guide avoids the claim; please fix the site wording.
- Phone numbers differ by page (home (855) 772-2650, pricing 403-713-1007); both listed.
- Footer address is Laval, QC while copy says Alberta-built.
- The hub's older pages (price sheet, pricing year 1/2) are still out of date; not touched.

**HQ review (2026-11-29): PASS.** Every $ figure in the 3 guides is in the cheat sheet or on the live site (logo "from $49" checked on /what-you-get and lib/pricing.ts). No "cancel anytime"/"24/7"/guarantees. Site conflicts the agent found (texts-consent wording on AI page vs /messaging; two phone numbers; Laval vs Alberta) → HQ queued a site-copy fix run; live deploy needs owner OK.
