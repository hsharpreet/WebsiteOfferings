# Instagram + Facebook Page poster with an owner-approval gate (no real posts)
- From: HQ, 2026-12-16 21:40 UTC. Owner approved auto-posting "1–2 posts a day with your approval" (card bf-ig-autopost). The owner is making a non-expiring system-user token now (Unified login). Build the code so "ig token in" can go live quickly.
- Engine: claude · cap $2

## Build (Node ESM script, built-in fetch, no new dependencies; outside the Next.js app)
1. `scripts/social/queue.mjs`: queue file `media/social-queue.json` (gitignored). Item fields:
   - `id`, `kind: "image"|"reel"|"carousel"`, `mediaUrls[]` (public HTTPS URLs), `caption`
   - `targets: ["instagram","facebook"]`, `postAt?`
   - `status: "waiting"|"approved"|"posted"|"failed"`, `approvedBy`, `approvedAt`, `results{}`
   - `add`, `approve`, `list` and `next` (approved only), the same pattern as VideosEditing `pipeline/youtube/queue.mjs`.
2. `scripts/social/meta-publish.mjs`, using Graph API v24.0 (make the version one constant).
   - Reads `IG_TOKEN` from env, or from `C:/Users/Harpreet/Coding/_HQ/private/meta-ig.env` if present. Never log it.
   - `whoami`: `GET /me/accounts?fields=id,name,instagram_business_account{id,username}`. Print only names, usernames and ids.
   - Instagram image: `POST /{ig-id}/media` (`image_url`, `caption`) → `POST /{ig-id}/media_publish` (`creation_id`).
   - Instagram reel: `media_type=REELS` with `video_url`. Poll `GET /{container}?fields=status_code` until FINISHED (max 5 min), then publish.
   - Carousel: up to 10 children.
   - Facebook Page image: `POST /{page-id}/photos` (`url`, `message`) using the page access token from `/me/accounts`.
3. CLI `scripts/social/social.mjs`: `add`, `approve <id>`, `list`, `whoami`, `run [--dry-run]`.
   - `run` posts approved items only, at most 2 per run, and stops on the first error.
   - With no token it says "Instagram not connected yet" and exits 0.
4. Claim guard:
   - Refuse captions with the banned phrases "day or night", "24/7", "always on", "every call", "never miss" (case-insensitive).
   - Refuse captions over 2,200 chars or with more than 30 hashtags.
5. Tests `tests/unit/social-publish.test.ts` (vitest, mocked fetch):
   - approval gate, dry-run makes no calls, the two-step IG publish, reel polling, FB photo, banned phrase refused, token never in output.
6. Runbook `docs/runbooks/social-publish.md`: how HQ adds, gets the owner's 👍 on Telegram, approves, runs, and where images get a public URL. Use the existing public folder of the live site only if it already serves files; otherwise list options and recommend one. Don't change deploy setup.

## Rules
- No network calls, no posts. Don't read .env or `_HQ/private` files (the code may read them at runtime; tests mock that).
- Only Read/Grep/Glob/Edit/Write plus `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.
- Don't touch app routes or the site.

## Done means
Typecheck, lint, tests and build are green. Add a Result section at the end of this file.

## Result (16 Dec, unattended, WEB-156)

**Changed:** `scripts/social/{queue,meta-publish,social}.mjs`, `tests/unit/social-publish.test.ts` (qa-tester), `docs/runbooks/social-publish.md`, `.env.example` (`IG_TOKEN`, `META_PAGE_ID`), `.gitignore` (queue file), board and status. No app routes, site, dependencies or deploy setup touched.

**Checked:** `npx vitest run` 1,489 passed; `npx tsc --noEmit` and `npm run build` clean; `npm run lint` 0 errors (3 old warnings in `media/`). All fetch calls mocked. Nothing posted, no network calls to Meta, no secret files read.

**Choices made (change if wrong):**
- Editing an item after it was added voids the approval. `approve` records "owner" unless `--by` is given.
- Instagram images must be JPEG. Facebook gets images only; reels and carousels (images only) go to Instagram.
- A partly failed item can be re-approved; targets already posted are skipped. A lock file stops two runs at once.
- With more than one Page linked to Instagram it refuses to guess: set `META_PAGE_ID`.
- "At most 2" is per run, not per day: schedule one run a day.
- Public media: `public/social/` on the live site (needs a deploy for each new batch).

**Left:** put the token in `_HQ/private/meta-ig.env`, run `whoami`, then one owner-approved test post. The real Graph API has not been called. If a post times out it is marked failed even though it may be live: check the account before re-approving.
