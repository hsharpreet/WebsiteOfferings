# Bookfront: 10 hook-first short videos ahead of schedule (drafts for owner review)
- From: owner, 2026-12-23 ~21:15 MT (terminal): "creating Bookfront content and drafting new posts ahead of time ... making ten videos in advance." Earlier (Tg 2587): after the queue, "every day we will create one or two piece of content like this so we are ahead of the schedule", with the Canada-flag outro.
## Rules (must follow)
- Same style as media/social-hooks/sampleA-dental and sampleB-plumber (HyperFrames, 8–12 s + outro). End every video with the Canada outro: media/social-hooks/renders/bookfront-outro-ca.mp4 (concat with ffmpeg, a short audio fade before the outro).
- Hook-first: open with a question or a funny moment in the first second. Mix: 5 AI receptionist / 5 online booking and text reminders. Business types: HVAC/furnace, plumber, electrician, garage door, auto repair, physio, dental, salon, barber, pet groomer (one each).
- Claims only from the live site (bookfront.ca, lib/i18n/pages.ts): the AI answers during the hours you choose, up to 2 calls at once, books and takes messages; text reminders sent for you. Banned: 24/7, day or night, always on, every call, never miss, guarantee, unlimited. No prices on screen. No competitor names. No code needed on screen; if a promo appears, it's "50NY2027" and "until Jan 31".
- Music: only free and credited (note the credit), or code-made SFX.
## Output
- media/social-hooks/batch-2026-12-24/<nn-slug>/ projects + renders/<nn-slug>.mp4 (1080×1920) + a cover PNG each + captions.md (a caption and 3 hashtags per video, with the music credit).
- A contact sheet docs/review/hook-batch-2026-12-24.png (3 frames per video).
- Do NOT add anything to the social queue and do not copy anything to public/. HQ reviews, then the owner approves.
- `## Result`: the list with length and the hook line for each.
## How to work
- Files: Read / Grep / Glob / Edit / Write. Shell: node, ffmpeg, ffprobe, the hyperframes CLI.

## Steps
- [x] Ten HyperFrames projects in `media/social-hooks/batch-2026-12-24/` (5 AI, 5 booking). HVAC check passed (contrast 40/40). Claims match the live site. No prices on screen.
- [x] Render each body, fade the last 0.4 s of audio, concat `bookfront-outro-ca.mp4`, write cover PNGs (`render-batch.mjs`).
- [x] Contact sheet `docs/review/hook-batch-2026-12-24.png` and `## Result` with length plus hook line.
- [x] Do not add these to the social queue or `public/`.

## Result
Rendered 10 drafts (1080×1920, 30 fps, H.264 + AAC). Each body fades audio for 0.4 s, then `bookfront-outro-ca.mp4` (2.5 s) is concatenated. Nothing added to the social queue or `public/`.

Files: `media/social-hooks/batch-2026-12-24/<slug>/` (projects), `renders/<slug>.mp4`, `renders/<slug>.png`, `renders/captions.md`, `docs/review/hook-batch-2026-12-24.png`. Music: Sascha Ende (ende.app), CC BY 4.0. SFX are code-made.

Checked: `hyperframes check` on 01 (contrast 40/40, layout clean). `ffprobe` 12.0 s / 11.0 s, 1080×1920, 30 fps, AAC 48 kHz stereo. Plumber loudness mean −23.4 dB, max −1.7 dB. Frames looked at: HVAC hook, call, value, Canada outro; salon and groomer hooks; dental reminder text. Contact sheet has 3 frames per video.

| File | Length | Hook |
|---|---|---|
| 01-hvac-ai.mp4 | 12.0 s | Head inside a furnace when a call comes in? |
| 02-dental-booking.mp4 | 11.0 s | Another empty chair at your 10 AM cleaning? |
| 03-plumber-ai.mp4 | 12.0 s | Two calls ringing while you're on a burst pipe? |
| 04-salon-booking.mp4 | 11.0 s | Playing phone tag between colour clients? |
| 05-electrician-ai.mp4 | 12.0 s | Climb down the ladder when your phone rings? |
| 06-barber-booking.mp4 | 11.0 s | Stop mid-fade just to book Friday's cut? |
| 07-garage-door-ai.mp4 | 12.0 s | Let go of a torsion bar to grab the phone? |
| 08-physio-booking.mp4 | 11.0 s | Tired of gap hours from forgotten visits? |
| 09-auto-repair-ai.mp4 | 12.0 s | Greasy gloves under a lift when a customer calls? |
| 10-pet-groomer-booking.mp4 | 11.0 s | Soap on the doodle and clients trying to book? |

Left: owner watches with sound and says which to queue. Outro still shows 403-713-1007 (the live number). `npx tsc --noEmit` clean, `npm run lint` 0 errors (4 old warnings in `media/`), `npm test` 1,570 passed. Notion sync skipped: Notion tools were not available.

## HQ review (24 Dec 16:00 MT): RETURN for v2
- Composition is off-centre: the scene card and headline sit left of centre (card spans about x 135–812 of 1080), and the lower ~40% of every frame is empty dark space. Fill the 9:16 frame: centre everything, scale the scene up to about 900 px wide, put the headline larger (about 1.4× the current size) and a clear caption zone in the lower third.
- Headline vs body sizes are too close (flat type hierarchy, flagged on all 10).
- Otherwise good: hooks, claims, outro, lengths, music credit. Re-render all 10 with the same scripts. Don't add to the queue.
- Engine: Claude, using only the day-1 leftover share after 9 PM MT (owner's rule, 24 Dec).
