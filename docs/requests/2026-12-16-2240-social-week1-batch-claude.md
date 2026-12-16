# First week of Instagram + Facebook posts from existing media (2 a day)
- From: owner via terminal, 16 Dec 2026 22:40 UTC
- Agent: media-producer (curation + captions), lead (public/social files + queue)

Owner, word for word: "Let's use existing media that we have developed for our project, including any photos or videos, and start posting on a regular basis. My suggestion is at least two times a day: one in the morning and one in the evening, when we can expect more usage of Instagram."

## What to build (no posting, no deploy)
1. Go through Bookfront's own marketing media only: `media/daily/*`, `media/ads/2026-12-meta-lead/*`, `media/ad-vertical/renders/*`, `media/home-videos/renders/*`, `media/bookfront-ai-demo/renders/*`. Do not use VideosEditing media; that is a different channel.
2. Keep only what is fit to post today:
   - Matches the current site look (the redesign went live 9 Dec; drop anything showing the old look).
   - Every claim is on the live site now (prices: Website $400 + $40/mo, Booking $400 + $50/mo; check `/pricing`). Follow `docs/media/AD-RULES.md`.
   - Banned: "day or night", "24/7", "always on", "every call", "never miss", "guarantee". No competitor names, no customer details.
   - Any claim you can't check on the live site gets dropped, not reworded into a guess.
3. Plan up to 14 posts (7 days × morning 8:30 AM MT and evening 7:00 PM MT, Alberta = UTC−6), starting 17 Dec evening. Mix reels and images, and don't repeat the same piece twice in 3 days. If there aren't enough good pieces, plan fewer and say how many are missing. Don't pad.
4. For each post:
   - Copy the media to `public/social/` with a new name. Images must be JPEG 1080×1350 or 1080×1080; reels mp4 9:16 under 15 MB.
   - Write an English caption: short, plain, 3–6 hashtags, ending with "bookfront.ca". Keep it under 2,200 characters.
   - Add it with `node scripts/social/social.mjs add ... --post-at <ISO with -06:00>`. Do NOT approve anything.
5. Write `docs/review/social-week1.md`: a table of id, date/time, kind, file, full caption and a why-it-is-OK note (which site page backs each claim). Also make a contact sheet `docs/review/social-week1-sheet.jpg` (thumbnails with day/time labels).
6. Run `node scripts/social/social.mjs run --dry-run` and paste the output in the Result.
7. Commit. Do not deploy and do not post. HQ deploys `public/social/` with the owner's OK, then sends the batch for approval.

## Checks
- Lint and tests pass.
- `list` shows the items as pending (not approved).
- Each `public/social` file is under the size limits.

## Result
