# Research: how to get Bookfront its first paying clients — ads plan, daily posting steps, and every other channel
- From: owner via Telegram 2026-12-02 04:44 UTC (msg 1082)
- Agent: market-researcher (research only)

## Owner's words (excerpt)
"Please also do research on how we can promote the Bookfront website. There are two methods we are using. One is Meta ads. I understand I'm not investing much, but it's not generating any impressions, or very few impressions. ... The ad needs to be interesting, and you have already given me a couple of ads before, so I want to know the plan for how we're going to be posting those ads. Also, we wanted to post something daily on the website and on the Instagram channel, and I don't see the steps anywhere. Especially in Notion, in a to-do, I don't see the steps for the social media connection: whether you can post it, or if you cannot post it, then how I can post it myself manually. ... we need to know more ways of promoting the website. ... We're already doing meta ads and cold calling, but it's really hard to find clients."

## Facts HQ pulled from Meta (all-time, account "bookfront ads", 2026-12-02)
3 ads, all "Ryan explainer Reel" variants, result = landing page views. Total spent about CA$16.66. Impressions about 1,003, reach about 941, link clicks 25, landing page views 23. CTR 1.3–4.8% (good; typical is about 1%). CPM CA$16–19, about CA$0.66–1.32 per landing page view.
So the ad is NOT failing on interest: impressions are low because spend is tiny. The open question is why 23 visits made no sign-ups (offer, page, trust, follow-up).

## Do (sources checked today, with links)
1. **Meta ads plan:** budget ladder (e.g. CA$5–10/day for 7–14 days), objective (leads/messages vs landing page views), local targeting (Calgary + radius, small-business owners), which existing ads to run (`docs/media/`, VideosEditing explainer v3/v3.1, daily pictures), A/B of 2–3 hooks, a weekly review routine, stop/scale rules. What to change on the landing page for ad visitors (one offer, one button, proof).
2. **Daily posting:** read `docs/research/2026-12-01-auto-posting.md` and turn it into: what HQ can post automatically today, and the owner's manual steps (Meta Business Suite, click by click, checked against Meta's current help pages). A weekly content calendar. Write the owner steps as `docs/guides/social/daily-posting.md` so HQ can copy them into Notion "Owner To-Do".
3. **More channels**, ranked by "first client fastest, lowest cost": Google Business Profile for Bookfront itself, local SEO pages per trade/city, Calgary Facebook groups and Nextdoor, LinkedIn, partnerships (accountants, bookkeepers, trade associations, BNI/chamber), referral offer, cold email (CASL rules), walk-ins with a demo on a phone, marketplaces (Kijiji, Bark etc. in Canada), Reddit/Quora answers, YouTube/TikTok how-to content. For each: cost, weekly hours, expected results, owner vs agent work.
4. **Funnel fixes from the cold calls:** the owner's 3 recent calls (opener too long, product list, easy "no"). Tie in the new opener and the "Text them the info" button (WEB-110).
5. One 30-day plan: week by week, owner hours per week, budget, and what HQ/agents do. Write `docs/research/2026-12-02-growth-plan.md` with a 10-line plain summary on top.

## Rules
Research only. No posting, no ad changes, no sign-ups. Add `## Result`.

## Result

Wrote the plan and the owner steps. Nothing was posted, no ad was edited, and no account was created.

### What changed
- `docs/research/2026-12-02-growth-plan.md`: 10-line summary, the $8/day ladder, which Reel to keep, day-7 stop and scale rules, the one-offer page (not built), the channel ranking, the 25-second call, and the 30-day weeks.
- `docs/guides/social/daily-posting.md`: Meta Business Suite clicks from the Page help page opened this session, the week calendar, the AI label on the Ryan Reel, and the two pictures not to post (day 09, day 11).
- `docs/BOARD.md`: `WEB-111` and `WEB-112` in the Backlog. `WEB-108` now points at the posting guide.
- `docs/research/README.md` and `docs/STATUS.md`: this run.

### How it was checked
Sources are linked in the plan. Meta's schedule page, learning-phase pages, landing-page-view page, and AI-label page were opened, as were Google's Business Profile steps, Kijiji's Services fee page, the Chamber and BNI fee pages, Nextdoor's Canada business page, and the CASL overview. The Reel files were listed on disk: v3 and v3.1 are in `VideosEditing/media/renders/drafts/reels/`. v3.2 is not. Ads Manager was not opened. The $17 figures are the ones HQ pulled, not a new export. Docs only, so the app was not exercised in a browser. `npm run lint` 0, `npm run typecheck` clean, `npm test` 845 passed (83 files). Notion was not updated: the Notion connector is not signed in. HQ can paste the posting guide into Owner To-Do.

### Left
The owner sets $8 a day and the $180 limit, and schedules the first week. HQ does not press Schedule and does not edit the live ads. `WEB-110` still needs migration `0014`, a deploy, and the text flag, after the drafts are accepted. `WEB-111` stays in the Backlog until the owner moves it. The call guide was not rewritten. The short opener is ready to use from the lead card. Putting it into the written guide still needs the yes already asked for.
