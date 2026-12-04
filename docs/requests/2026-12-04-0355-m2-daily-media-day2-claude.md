# M2 Bookfront daily media — day 2 (for 5 Dec): topic 2 "Online booking 24/7"
- Owner Tg 1301/1305/1341: 1 short video + 2 images daily; hook question first; English only; voice approved (1min.ai Sarah or Brian).
- Rules: `docs/media/DAILY-MEDIA.md`, `docs/media/AD-RULES.md` (ads = site claims, D-025). Text lines: `docs/media/daily-queue.md` topic 2. Online booking really works day or night, so "book any time, day or night" is true for the booking form; do NOT say the AI answers 24/7.
## Do
1. Build day 2 with `scripts/media/daily-set.mjs` into `media/daily/2026-12-05/` (video 10–20 s, post 1080×1350, story 1080×1920, English caption.txt, notes.md). Drop any FR caption line.
2. Add a short English voiceover: 1min.ai ElevenLabs Turbo, voice `brian` (day 1 had none), via `node ../VideosEditing/pipeline/voice/onemin-tts.mjs --voice 1min-elevenlabs --model turbo --voice-id brian --text "..." --env-file ../_HQ/private/keys.env --max-credits 60000 --out media/daily/2026-12-05/voice.mp3`. Voice line ≤ 20 words, matches on-screen text. Mix voice over the music (music ducked under the voice).
3. Log in `docs/media/DAILY-LOG.md` (engine, credits).
## Checks
ffprobe (1080×1920, 10–20 s, audio), image sizes, prices vs `lib/pricing.ts`, frames start/mid/end in notes.md. `## Result` with paths. No posting.

## Result
Day 2 is built (card `WEB-126`, Review). Nothing posted or deployed.

**Outputs** (`media/daily/2026-12-05/`): `video.mp4`, `post-1080x1350.png`, `story-1080x1920.png`, `caption.txt`, `voice.mp3`, `notes.md`, `frames/`, `screens/`.

**Changed:** `scripts/media/daily-set.mjs` (mixes `voice.mp3` over sidechain-ducked music; rejects voice lines over 20 words; no FR caption line), `docs/media/daily-queue.md` (topic 2 `voice` line), `docs/media/DAILY-MEDIA.md`, `docs/media/DAILY-LOG.md`, `docs/BOARD.md`, `docs/STATUS.md`.

**Voice:** "Do clients try to book after you close? Online booking stays open. Pick a time, day or night." (18 words, Brian, ElevenLabs Turbo, 5.8 s, 33,480 credits).

**Checks**
- ffprobe: H.264 1080×1920, 30 fps, 19.2 s, AAC audio.
- Images: post 1080×1350, story 1080×1920.
- Prices vs `lib/pricing.ts`: filled from it by the script; $52/mo, $1,024 today, then $130/mo, 500 texts.
- Frames (start, two screens, mid, deal, offer, end) and both images looked at; listed in `notes.md`.
- No claim that the AI answers 24/7; "day or night" is only about online booking.
- `npm run lint`, `npx tsc --noEmit`, `npm test` (951) passed.

**Choices made:** done in the main session without subagents or qa-tester (small script change). The voice starts at 0.2 s.

**Left**
- Listen to the video: voice level, ducking, pronunciation and timing against the captions are unverified. Direct `ffmpeg` loudness and pause measurements were denied (no one to approve).
- The owner posts. Day 1's `caption.txt` still has a FR line; leave it out when posting.
