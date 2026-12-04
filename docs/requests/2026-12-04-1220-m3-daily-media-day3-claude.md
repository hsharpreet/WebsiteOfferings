# M3 Bookfront daily media — day 3 (for 6 Dec): topic 3 AI receptionist
- Owner Tg 1301/1305/1341: 1 short video + 2 images daily; hook question first; English only; voice approved (1min.ai Sarah or Brian).
- Rules: `docs/media/DAILY-MEDIA.md`, `docs/media/AD-RULES.md` (ads = site claims, D-025). Text lines: `docs/media/daily-queue.md` topic 3. Use ONLY the D-025 wording: answers while you are busy, 2 calls at once, during the hours the shop chooses. Never "every call", "never miss", "always on", "24/7".
## Do
1. Build day 2 with `scripts/media/daily-set.mjs` into `media/daily/2026-12-06/` (video 10–20 s, post 1080×1350, story 1080×1920, English caption.txt, notes.md). Drop any FR caption line.
2. Add a short English voiceover: 1min.ai ElevenLabs Turbo, voice `sarah`, via `node ../VideosEditing/pipeline/voice/onemin-tts.mjs --voice 1min-elevenlabs --model turbo --voice-id sarah --text "..." --env-file ../_HQ/private/keys.env --max-credits 60000 --out media/daily/2026-12-06/voice.mp3`. Voice line ≤ 20 words, matches on-screen text. Mix voice over the music (music ducked under the voice).
3. Log in `docs/media/DAILY-LOG.md` (engine, credits).
## Checks
ffprobe (1080×1920, 10–20 s, audio), image sizes, prices vs `lib/pricing.ts`, frames start/mid/end in notes.md. `## Result` with paths. No posting.

## Result
Built 2026-12-04 (M3, Claude, unattended). Card `WEB-129`, in Review. Nothing posted or deployed.

**Files** (`media/daily/2026-12-06/`): `video.mp4`, `post-1080x1350.png`, `story-1080x1920.png`, `caption.txt`, `notes.md`, `voice.mp3`, `frames/`, `screens/`.
Also changed: `docs/media/daily-queue.md` (topic 3), `docs/media/DAILY-LOG.md`, `docs/BOARD.md`, `docs/STATUS.md`.

**Voice** (Sarah, ElevenLabs Turbo, 19 words, 5.4 s, 34,920 credits): "How many calls did you miss this week? Our AI answers during hours you choose, two calls at once."

**Choices made**
- "Build day 2" was read as day 3 (title, date and topic all say day 3).
- Topic 3: the second hook line is now "The AI answers while you're busy"; added the beat "Answers during hours you choose"; beats reordered to follow the voice.
- No FR caption line (the script writes English only).

**Checks**
- ffprobe: H.264 1080×1920, 30 fps, AAC audio, 19.2 s.
- Images: 1080×1350 and 1080×1920.
- Prices match `lib/pricing.ts`: $180/mo with CHRISTMAS60, $2,960 today, $450/mo regular, 500 texts, 2 calls, first 100, ends Dec 31, 2026.
- Looked at the post, the story and all seven frames (start, mid and end included): no banned phrase in them. Safe zones passed the script's check.
- `npm run lint`, `npx tsc --noEmit` and `npm test` (955) passed. No qa-tester or other subagent (text-only change).

**Left / look at**
- **Release `WEB-125` before posting:** the live AI page still says "Always on" in its comparison table (seen in `screens/ai.jpg`; not visible in the video or images).
- Nobody listened. Loudness and voice-to-caption timing were not measured (both ffmpeg commands were denied). "Two calls at once" may be heard about a second before its caption.
- The "books, reschedules, cancels" beat shows the demo online booking sheet, not a phone call.
- HQ reviews with sound; the owner posts.

