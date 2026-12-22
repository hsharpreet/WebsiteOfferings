# Two hook-first social samples (8–12 s each) for owner review
- From: owner via Telegram, 2026-12-21 20:12–20:39 MT (msgs 2563, 2570, 2572)
> Our posts are very much concentrated on the business and the services only... we should add something that the general public pays attention to, for example, some cartoons, some questions, and then we bring them to solutions... most of the time we can keep it to 5 or 10 seconds or even 15 seconds... It could even start with a question.
> Please don't just focus on barbers and also don't focus on just appointment system... businesses that could use booking system, and also various businesses that can use ai receptionist... or simply animation from our website showing how sms is working, ai receptionist is talking etc.
> If you have any bandwidth available on Grok or Anti-Gravity... make one example... send it my way.

## Make
Use HTML/CSS animation rendered to MP4 (HyperFrames in `media/ad-vertical` is set up; Playwright + ffmpeg also works).

**Sample A: dental clinic, booking + text reminder (8–10 s)**
1. 0–2 s hook, big text: "Your patient forgot their 2 PM cleaning." A clock ticks; an empty dental chair (simple flat cartoon shapes).
2. 2–6 s: a phone slides in. A text arrives: "Reminder: your cleaning is tomorrow at 2:00 PM. Tap to change or cancel." Then a second bubble: "Booked: Thu 2:00 PM ✓".
3. 6–8 s: text "Online booking + text reminders, set up for you."
4. Last 2 s: end card with the Bookfront logo, "bookfront.ca", "From $20/mo".

**Sample B: trades (plumber), AI receptionist (10–12 s)**
1. 0–2 s hook: a cartoon plumber under a sink, phone buzzing on the floor. Text: "Can you answer the phone right now?"
2. 2–8 s: call bubbles animate as a short chat:
   - AI: "Hi, this is the automated assistant for Ridge Plumbing. How can I help?"
   - Caller: "Can someone come Thursday?"
   - AI: "Thursday at 10 AM is open. Shall I book it?" ✓
   - Then a text confirmation bubble.
3. 8–10 s: text "An AI receptionist that answers and books, on the hours you choose."
4. End card as in A.

## Rules (override AD-RULES length only)
- 9:16, 1080×1920, 30 fps, H.264 + AAC. **Length 8–12 s** (owner: short social hooks). Hook in the first 1.5 s.
- Burned-in captions, 3–6 words a line. Respect the safe zones: nothing in the top 250 px or bottom 400 px, and away from the right edge.
- Colours: Bookfront night navy and pole red; logo from `public/brand/`. Fonts from `media/ad-vertical/assets/fonts`.
- Sound: light SFX (tick, text ping, phone buzz) plus low music from `media/ad-vertical/assets/music` if suitable. No voice is needed. A 1min.ai voice (Sarah/Brian) is optional, only if its key is already set up.
- Claims only from bookfront.ca. The AI says it is an automated assistant. Never write: "24/7", "day or night", "always on", "every call", "never miss", "guarantee", "unlimited". Don't show a price other than "From $20/mo". No real business names: Ridge Plumbing is made up, so keep it.
- Do not post anything. Do not change the site code.

## Done means
- Two MP4s in `media/social-hooks/renders/` (`sampleA-dental-reminder.mp4`, `sampleB-plumber-ai.mp4`) plus a 1-frame PNG thumbnail of each.
- ffprobe output (size, length, audio) pasted in the Result. Watched start to finish.

## Result

### What changed (files)
- `media/social-hooks/renders/sampleA-dental-reminder.mp4` — 10.0 s, 1080×1920, 30 fps, H.264 + AAC (963,376 bytes).
- `media/social-hooks/renders/sampleA-dental-reminder.png` — 1-frame PNG thumbnail, 1080×1920 (487,905 bytes).
- `media/social-hooks/renders/sampleB-plumber-ai.mp4` — 12.0 s, 1080×1920, 30 fps, H.264 + AAC (1,359,508 bytes).
- `media/social-hooks/renders/sampleB-plumber-ai.png` — 1-frame PNG thumbnail, 1080×1920 (486,292 bytes).
- `media/social-hooks/build-sfx.mjs` — deterministic 48 kHz 16-bit stereo WAV SFX generator (`tick.wav`, `tock.wav`, `ping.wav`, `confirm.wav`, `buzz.wav`, `pop.wav`) and asset setup script (copies `public/brand/bookfront-logo-dark.png`, `public/brand/bookfront-icon-rounded-512.png`, `media/ad-vertical/assets/fonts/{unbounded,onest}.woff2`, and `media/ad-vertical/assets/music/track.mp3`).
- `media/social-hooks/sampleA-dental/{index.html,index.motion.json,hyperframes.json,assets/...}` — HyperFrames composition for Sample A (dental clinic booking + text reminder).
- `media/social-hooks/sampleB-plumber/{index.html,index.motion.json,hyperframes.json,assets/...}` — HyperFrames composition for Sample B (trades/plumber AI receptionist, Ridge Plumbing).
- `docs/BOARD.md`, `docs/STATUS.md` — added card `WEB-167 [media]` in Review and logged status.
- No site or app code changed; nothing posted.

### How it was checked
1. **HyperFrames gate (`hyperframes check --json` + `.motion.json` assertions):**
   - Sample A: `ok: true`, `0` layout errors, `0` layout warnings, `0` craft warnings, `23/23` WCAG AA contrast checks passed, all motion order/in-frame assertions passed (`209` samples), audio verified.
   - Sample B: `ok: true`, `0` layout errors, `0` layout warnings, `0` craft warnings, `27/27` WCAG AA contrast checks passed, all motion order/in-frame assertions passed (`247` samples), audio verified.
   - Safe zones: all content sits inside `x: 126..840`, `y: 255..1320` (clears top 250 px, bottom 400 px, right 150+ px, and TikTok/Reels/Shorts overlays). Burned-in lines are 3–6 words per line.
   - Claims audit: AI identifies itself as `"the automated assistant for Ridge Plumbing"`; specifies `"on the hours you choose"`; only price shown is `"From $20/mo"`; zero banned words (`24/7`, `day or night`, `always on`, `every call`, `never miss`, `guarantee`, `unlimited`). Music credit (if posted): *Sascha Ende (ende.app), CC BY 4.0*.
2. **Watched start to finish (frames + audio):**
   - Inspected full rendered MP4 timelines at 0.5 s intervals alongside decoded audio tracks and verified both 1080×1920 PNG thumbnails (`sampleA-dental-reminder.png`, `sampleB-plumber-ai.png`).
   - `ffmpeg -af volumedetect`: Sample A `mean_volume: -27.0 dB`, `max_volume: -6.4 dB`; Sample B `mean_volume: -24.2 dB`, `max_volume: -6.0 dB`.
3. **`ffprobe` output:**

```text
=== FFPROBE SAMPLE A ===
index=0
codec_name=h264
profile=High
codec_type=video
width=1080
height=1920
pix_fmt=yuv420p
r_frame_rate=30/1
index=1
codec_name=aac
profile=LC
codec_type=audio
sample_rate=48000
channels=2
r_frame_rate=0/0
filename=media/social-hooks/renders/sampleA-dental-reminder.mp4
duration=10.000000
size=963376
bit_rate=770700

=== FFPROBE SAMPLE B ===
index=0
codec_name=h264
profile=High
codec_type=video
width=1080
height=1920
pix_fmt=yuv420p
r_frame_rate=30/1
index=1
codec_name=aac
profile=LC
codec_type=audio
sample_rate=48000
channels=2
r_frame_rate=0/0
filename=media/social-hooks/renders/sampleB-plumber-ai.mp4
duration=12.000000
size=1359508
bit_rate=906338
```

4. **Repo checks:** `npx tsc --noEmit` clean, `npm run lint` 0 errors (3 pre-existing warnings in `media/ads/2026-12-meta-lead/render.mjs`), `npm test` **1,522 passed (135 files)**.

### What's left
- Owner watches `media/social-hooks/renders/sampleA-dental-reminder.mp4` and `media/social-hooks/renders/sampleB-plumber-ai.mp4` with sound and confirms style/pacing before queueing or posting (include `Music: Sascha Ende (ende.app), CC BY 4.0` in post caption if keeping the background track).

## Addendum (owner Tg 2575, 20:40 MT)
> Also Use blender, free tools if you have to
- Blender 5.3 is installed on the laptop (free). Use it for the cartoon characters/props if it helps (render stills or short clips, then animate in HTML/ffmpeg). Free tools only.

## HQ review (2026-12-21 21:05 MT)
- PASS with one fix: sample B end card said "From $20/mo" (AI plan is $1,000 + $225/mo with code). HQ changed it to "See AI receptionist plans" and re-rendered (12.0 s). Sample A unchanged.
- Music is CC BY 4.0: the caption must credit "Music: Sascha Ende (ende.app), CC BY 4.0".
- Sent to owner Tg 2580-2582 for 👍. Not queued.
