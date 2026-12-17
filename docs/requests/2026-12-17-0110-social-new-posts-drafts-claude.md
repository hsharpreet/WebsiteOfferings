# Make 8 new Instagram/Facebook post drafts in the current look (to fill 2 a day)
- From: HQ, 17 Dec 2026 01:10 UTC, for the owner's ask (16 Dec): "start posting on a regular basis … two times a day". The existing media gave only 3 posts (WEB-159).
- Agent: media-producer

## Build (drafts only: no posting, no approval, no deploy)
1. Make 8 images, JPEG 1080×1350, current site look (dark background, brass/orange accent as on the live home page). Use real screenshots of the live site (bookfront.ca home, /pricing, /services, /demos, a demo shop booking page), taken now with Playwright.
2. Mix of topics, one idea per image:
   - online booking, so clients book any time it suits them
   - text reminders
   - the custom website
   - we set it up and keep it running
   - the demos page ("see examples")
   - the CHRISTMAS50 offer (at most 2 of the 8)
   - the AI receptionist as backup phone support in the hours the shop picks (use only wording on `/ai-receptionist`)
   - "how it works", based on what `/services` says
3. Every claim must be on the live site now (quote the page in the review doc). Follow `docs/media/AD-RULES.md`. Banned: "day or night", "24/7", "always on", "every call", "never miss", "guarantee". No competitor names, no customer details, English only.
4. Write a caption for each (format as in `docs/review/social-week1.md`: hashtags after "More:", ending with bookfront.ca). Fill the empty slots from 18 Dec 8:30 AM MT: 8:30 AM and 7:00 PM, skipping 17/20/23 Dec 7 PM, which are taken. Add each with `social.mjs add --post-at`. Do NOT approve.
5. Put the files in `public/social/` (new names, under 300 KB each). Append them to `docs/review/social-week1.md` and make `docs/review/social-week2-sheet.jpg`.
6. Lint and tests. Commit. Report in Result.

## Result

## Result
- **Done:** 8 image drafts in `public/social/wk2-*.jpg` (1080×1350, 108–168 KB), built from live Playwright screenshots of bookfront.ca (booking page, /services, /demos, home, /ai-receptionist, a demo shop) in the dark + orange look. Topics: booking, text reminders, custom website, we run it, demos, CHRISTMAS50 (1 of 8), AI backup phone support, how it works.
- **Queued, not approved:** 8 posts via `social.mjs add --post-at`, 18 Dec 8:30 AM to 22 Dec 8:30 AM MT (2 a day, skipping 20 Dec 7 PM). Ids and quoted page text for every claim: `docs/review/social-week1.md` (week 2 section). Sheet: `docs/review/social-week2-sheet.jpg`. Scripts: `scripts/social/week2-*.mjs`.
- **Checked:** lint 0 errors (3 old warnings), 1,521 tests pass. Sheet viewed by eye. No banned words. qa-tester not run (budget cap).
- **Choices:** used true MST (UTC−7) for times; week 1 rows were saved as 01:00Z (6 PM MST), left unchanged. Only one offer post. No minutes quoted (site says 200 and 300 in different places).
- **Left:** owner approves; HQ deploys `public/social/`. Notion sync skipped (budget).
