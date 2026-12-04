# M2 Bookfront daily media — day 2 (for 5 Dec): topic 2 "Online booking 24/7"
- Owner Tg 1301/1305/1341: 1 short video + 2 images daily; hook question first; English only; voice approved (1min.ai Sarah or Brian).
- Rules: `docs/media/DAILY-MEDIA.md`, `docs/media/AD-RULES.md` (ads = site claims, D-025). Text lines: `docs/media/daily-queue.md` topic 2. Online booking really works day or night, so "book any time, day or night" is true for the booking form; do NOT say the AI answers 24/7.
## Do
1. Build day 2 with `scripts/media/daily-set.mjs` into `media/daily/2026-12-05/` (video 10–20 s, post 1080×1350, story 1080×1920, English caption.txt, notes.md). Drop any FR caption line.
2. Add a short English voiceover: 1min.ai ElevenLabs Turbo, voice `brian` (day 1 had none), via `node ../VideosEditing/pipeline/voice/onemin-tts.mjs --voice 1min-elevenlabs --model turbo --voice-id brian --text "..." --env-file ../_HQ/private/keys.env --max-credits 60000 --out media/daily/2026-12-05/voice.mp3`. Voice line ≤ 20 words, matches on-screen text. Mix voice over the music (music ducked under the voice).
3. Log in `docs/media/DAILY-LOG.md` (engine, credits).
## Checks
ffprobe (1080×1920, 10–20 s, audio), image sizes, prices vs `lib/pricing.ts`, frames start/mid/end in notes.md. `## Result` with paths. No posting.
