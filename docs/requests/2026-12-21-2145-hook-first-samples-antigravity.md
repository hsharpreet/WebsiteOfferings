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

## Addendum (owner Tg 2575, 20:40 MT)
> Also Use blender, free tools if you have to
- Blender 5.3 is installed on the laptop (free). Use it for the cartoon characters/props if it helps (render stills or short clips, then animate in HTML/ffmpeg). Free tools only.
