# Social posting with the owner's OK (WEB-156)

Posts to Instagram and the Facebook Page. Nothing posts without an approved queue item. Owner's limit: 1–2 posts a day.

## Connect (once)
1. The owner makes a non-expiring **system-user token** (Meta Business settings), with the Page and Instagram account assigned to that system user. It needs `instagram_basic`, `instagram_content_publish`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `business_management`.
2. Put one line in `C:/Users/Harpreet/Coding/_HQ/private/meta-ig.env` (outside the repo): `IG_TOKEN=...`. Never paste it in chat or commit it.
3. Check: `node scripts/social/social.mjs whoami`. It prints Page names, Instagram usernames and ids.
4. If it shows more than one Page with Instagram, set `META_PAGE_ID=<id>` in the shell that runs the script.

## Each post
1. **Give the media a public URL** (see below). Open it in a private window to check.
2. **Add:** `node scripts/social/social.mjs add --kind image --url https://bookfront.ca/social/x.jpg --caption "..."`
   - Reel: `--kind reel --url .../x.mp4`. Carousel: `--kind carousel --url a.jpg --url b.jpg` (2–10).
   - Reels and carousels go to Instagram only. Images go to both unless `--targets instagram` or `--targets facebook`.
   - Optional `--post-at 2026-12-20T17:00:00-07:00`.
3. **Ask the owner on Telegram:** send the image or video, the full caption, where it goes, when, and the item id. Wait for 👍 on that message.
4. **Approve only after the 👍:** `node scripts/social/social.mjs approve <id> --by owner`. Silence is not a yes.
5. **Preview:** `node scripts/social/social.mjs run --dry-run` (no network calls).
6. **Post:** `node scripts/social/social.mjs run`. At most 2 items per run; it stops at the first error.

`list` shows the queue (`media/social-queue.json`, not in git, so run everything from the same checkout).

The 2-item limit is per run, not per day: schedule one run a day. `--post-at` only holds an item back until a run happens after that time.

## When something fails
- The item is marked `failed` with the reason in the queue file. **Look at the Page and Instagram first** (a timeout can hide a post that did go out), then `approve` it again. Targets already recorded in `results` are not posted twice.
- To change a caption or image, add a new item and get a new 👍. Editing the queue file voids the approval.
- "Another run holds ...lock": if nothing is running, delete `media/social-queue.json.lock`.
- A killed run can leave that lock behind.

## Refused captions
"day or night", "24/7", "always on", "every call", "never miss" (any case), over 2,200 characters, or over 30 hashtags.

## Where media gets a public URL
The live site already serves files from `public/` (for example `https://bookfront.ca/og.png`), so **use `public/social/`**:
1. Copy the file to `public/social/` with a new name each time. Instagram images must be JPEG.
2. Commit, then deploy the usual way (the deploy setup is unchanged; HQ deploys with the owner's OK).
3. Check the URL opens, then `add`.

These files are public and stay in git, so use only marketing media with no customer details. Keep videos small.

If a deploy per batch gets slow, the next option is a public Supabase Storage bucket (no deploy needed, but it is a new setting on the live project, so ask the owner first). Google Drive share links do not work: Meta needs a direct file URL.
