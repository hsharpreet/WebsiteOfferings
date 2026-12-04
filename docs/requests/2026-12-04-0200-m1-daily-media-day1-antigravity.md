# M1 Bookfront daily media — day 1 (set up the routine + first set)
- From: owner via Telegram 2026-12-04 01:44 UTC (Tg 1301): "Start creating some media on a regular basis for BookFront. It could be one video every day and then two images talking about promotions, products, and services. Nothing fancy though, it could be even smaller videos, something that can be generated quick based on how much time and credits and tokens are left."
- Rules: `docs/media/DAILY-MEDIA.md` + `docs/media/AD-RULES.md`. Topic for day 1: **#1 Christmas deal (60% off year prepaid, first 100 businesses)**.
## Do
1. Make a small reusable script `scripts/media/daily-set.mjs` (or reuse what's in `media/ad-vertical/`) that builds the 2 images and a 10–20 s captioned vertical video from a topic + text lines, using local tools only (ffmpeg / HTML-to-image / existing brand kit in `media/brand-kit/`). No paid APIs in this run.
2. Produce day 1 in `media/daily/2026-12-04/` with caption.txt and notes.md; start `docs/media/DAILY-LOG.md`.
3. Write the next 6 days' text lines (topics 2–7) into `docs/media/daily-queue.md` so later days are quick.
## Checks
ffprobe output, image sizes, prices checked against `lib/pricing.ts`, screenshot frames at 0 s / mid / end into `notes.md`. Lint/typecheck if you touch TS. `## Result` with file paths. No posting, no deploy.

## Owner addition (Tg 1305, 01:46 UTC) — PRIORITY for the video
"Let's prioritise the first video showcasing something about our website that is catchy, a phrase, or maybe starts with a question. The one we put for ad was also good because we need people to be curious so they listen to the problem or the question first and then look at the solution."
- Video structure: **hook question / problem (0–3 s) → real bookfront.ca screens as the solution → offer → end card.** Example hooks: "Still taking bookings by phone at 9 pm?" · "How many clients did you miss this week?" Use the existing ad in `media/ad-vertical/` as the reference for tone.
