# Bookfront daily media (owner Tg 1301, 2026-12-04)
Every day: **1 short vertical video + 2 images** about promotions, products or services. "Nothing fancy... smaller videos, something that can be generated quick." HQ picks engines by credits/time left (free/local first, then 1min.ai credits; no new subscriptions).

## Every video: hook first (owner Tg 1305)
Open with a question or catchy problem line (0–3 s), then show the solution on real bookfront.ca screens, then the offer and end card. People should be curious before they see the answer.

## Same true claims everywhere (D-025, owner Tg 1341)
Ads, posts, texts and the site must make the **same true claims**. AI receptionist: 2 calls at once per line, answers during the hours the shop chooses, with the plan's minutes (`lib/pricing.ts`). Never "never miss a call", "answers every call", "always on", "24/7" / "24x7" or "unlimited calls" for the AI. If a claim is not on the site, don't post it; if it changes, change both.

## Formats
- Video: follow `docs/media/AD-RULES.md` (9:16, 1080×1920), but daily clips may be **10–20 s**. Captions burned in. Voice optional (1min.ai ElevenLabs or PC voice once r50 picks one); music optional.
- Images: one **1080×1350** (feed post) + one **1080×1920** (story). Bookfront colours (night navy, pole red), logo, "bookfront.ca", one call to action. Big text, ≤ 12 words.
- Text must be true and match `lib/pricing.ts` (New Year codes 50NY2027 / 60NY2027, ends 31 January 2027, first 100 businesses, 7-day refund, prices). AI line takes 2 calls at once.
- Each set gets an English caption file with 3–5 hashtags. English only (owner Tg 1341): no French or Spanish media until we find a suitable audience.
- Voice (owner Tg 1341): 1min.ai ElevenLabs, Sarah (woman) or Brian (man), Turbo model for daily clips; Multilingual v2 Sarah for bigger ads. Tool: `VideosEditing/pipeline/voice/onemin-tts.mjs`, key from `_HQ/private/keys.env`. Claims must match the website exactly (D-025).

## Topic rotation (14 days, then repeat with fresh angles)
1 New Year deal (60% off year) · 2 Online booking 24/7 · 3 AI receptionist answers while you're busy · 4 Text reminders cut no-shows · 5 Custom website from $20/mo · 6 7-day full refund · 7 Demo sites (bookfront.ca/demos) · 8 Salons/barbers · 9 Chiro/physio/clinics · 10 Trades & home services · 11 Restaurants & cafes · 12 Rescheduling and cancelling by text · 13 French & Spanish sites · 14 "Set up in days, not weeks"

## Output
`media/daily/YYYY-MM-DD/` → `video.mp4`, `post-1080x1350.png`, `story-1080x1920.png`, `caption.txt`, `notes.md` (engine, credits/time used, topic). Log the day in `docs/media/DAILY-LOG.md` (date · topic · engine · credits).

## Build a day
`node scripts/media/daily-set.mjs --topic <n> --date YYYY-MM-DD` with text from `daily-queue.md` (`--check` tests every queued topic without making video). A `voice.mp3` already in the day's folder is mixed over the ducked music; keep its text in the topic's `voice` field (20 words at most). Topics 8–14 still need their text lines.

## Done means
ffprobe 1080×1920 and 10–20 s; images open at the exact sizes; texts checked against pricing; nothing in the video safe zones. HQ reviews before the owner sees it. Nothing is posted anywhere — the owner posts.
