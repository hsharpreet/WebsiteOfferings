# Research: free way to auto-post Bookfront's daily posts at 8 AM and 2 PM
- From: owner via Telegram, 2026-12-01 (msgs 915, 947): "We need to work on the automatic scheduling part and maybe schedule the posts every day in the morning at 8:00 AM, then 2:00 PM, or so."
- Agent: market-researcher (research only, no app code)

## Context
- Bookfront has a Facebook Page and an Instagram business account (Page 1531466693386139, IG 17841480887252306). Meta business verification is likely done (an ad is live).
- Today the owner schedules each post by hand in Meta Business Suite. HQ sends the pictures and captions on Telegram.
- Pictures are made on the RTX 5090 PC (`scripts/daily-picture.mjs` in VideosEditing). Times are owner local (Alberta, MST).
- Owner rule: speed to market. Pick the fastest path that's allowed and free; drop anything with weeks of approval.

## Do
1. Compare, with current sources checked now (links + dates):
   - A) the Meta Graph API: scheduled Page posts (`scheduled_publish_time`) + Instagram Content Publishing (does IG allow scheduling, or do we publish at the time from a job?). Which permissions, whether an app review is needed for our OWN page (Standard vs Advanced access), and which token type lasts (a long-lived Page token / system user).
   - B) Meta Business Suite bulk scheduling (CSV upload), done by hand once a week.
   - C) free tiers of third-party schedulers (Buffer, Later, Metricool, Postiz open-source self-hosted): limits, and whether they post Reels/carousels.
2. For each option: setup time, owner clicks, the cost, risks (token expiry, app review, account flags), and whether HQ can run it unattended.
3. One recommendation with step-by-step owner setup (click by click, checked against Meta's current help pages) and the HQ side: where the job runs (laptop task vs VPS cron), how it reads the week's posts, and a failure alert to Telegram.
4. Write `docs/research/2026-12-01-auto-posting.md`. Add a `D-0xx` to `docs/DECISIONS.md` only if a real choice remains.

## Rules
- No sign-ups, no tokens created, no app made, no posts. Research only.
- Never print or store secrets.
- Plain language in the summary at the top (the owner reads it on a phone).

## Checks HQ will run
- Every claim about Meta access/review has a current link.
- The recommendation says exactly what the owner must click and what HQ automates.
