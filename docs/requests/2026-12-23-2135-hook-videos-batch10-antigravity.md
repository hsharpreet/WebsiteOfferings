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
