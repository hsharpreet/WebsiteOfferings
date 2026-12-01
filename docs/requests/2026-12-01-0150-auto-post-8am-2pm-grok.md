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

## Result
- Wrote `docs/research/2026-12-01-auto-posting.md`. Pick: Graph API on the VPS, Business app, Standard access, system-user token. Facebook scheduled (10 min–30 days). Instagram sent at 08:00 and 14:00 `America/Edmonton` because the Content Publishing guide has no schedule field and containers expire in 24 hours. No App Review for our own Page (Instagram overview 29 Oct 2026; App Review table 30 Jun 2026; access levels 30 Jun 2026).
- Bridge: Meta Business Suite, one post at a time, 20 minutes to 29 days ([Facebook Help](https://www.facebook.com/help/389849807718635)). No CSV for photo posts. Bulk upload reels is Facebook-only.
- Skipped as the daily path: Buffer free (10 queued per channel), Later (14-day trial, no $0 plan; 30 posts per profile per month on Starter), Metricool free (20 posts a month), Postiz (AGPL, still needs our own Meta app).
- Card `WEB-108` added to the Backlog. No `D-0xx`: the owner’s rule was to pick the fastest allowed free path, and the logged-out test has a written fallback.
- No app, no token, no post, no sign-up, no app code. Docs only: this request, `docs/research/2026-12-01-auto-posting.md`, `docs/research/README.md`, `docs/BOARD.md`, `docs/STATUS.md`.
- Checks: `npm run lint` 0, `npm run typecheck` clean, `npm test` 795 passed (77 files). No app code changed. Sources were opened in this session, not assumed from memory.
- Left: owner does the ten clicks in the note, puts the token in the server environment (not Telegram), and confirms one logged-out test post. HQ builds the cron only after `WEB-108` is in Ready.
