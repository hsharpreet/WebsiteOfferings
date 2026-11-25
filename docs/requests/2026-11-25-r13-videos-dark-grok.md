# Run 13 (Grok, low priority): re-make the home videos in the new dark colours + a 9:16 ad

## Context (HQ's clean brief)
The home page player (`components/portal/HomeVideos.tsx`) shows two videos: `public/videos/ai-call.mp4` and `public/videos/demo-sites.mp4` (posters `.jpg` beside them). They look great, but they use the **old colours** (night navy and pole red). The site's main colours are now **palette B, "Townhome stone" (dark mode)**: background `#14110E`, surface `#2A2118`, text `#F6F0E6`, muted `#CBBBA6`, button `#C4A265` (dark label `#14110E`), accent `#E8D5B0`. See `docs/research/2026-11-24-palette-options.md` §B and the dark-mode CSS in `app/globals.css`.
Their source project isn't in the repo, so rebuild them.

## Do
1. **Re-make both home videos** with HyperFrames (use the `reverse-any-video` / `hyperframes` skills): the same story, timing, size and length as the current files, with palette B colours, and the new wording ("Custom AI Receptionist", "5 calls at once", never "20 calls", no old prices). Output `ai-call.mp4` + `.jpg` and `demo-sites.mp4` + `.jpg` into `media/home-videos/renders/`. **Do not overwrite `public/videos/` yet**: HQ swaps them after the owner approves.
2. **9:16 vertical ad (WEB-021):** follow `docs/media/AD-RULES.md` exactly (1080×1920, 15–30 s, hook in the first 2 s, captions burned in, safe zones, fast cuts, palette B, "5 calls at once"). Use real bookfront.ca screenshots in dark mode. Output `media/ad-vertical/renders/ad-9x16.mp4`.

## Done means
`ffprobe` confirms the sizes and durations; you watched each video start to finish; nothing says "20 calls" or the old prices; files are in the paths above. Append a `## Result` with paths and checks.

## Result

Rebuilt both home videos and the WEB-021 ad in palette B (Townhome stone dark). `public/videos/` was not overwritten. Not deployed.

**Files**
- `media/home-videos/renders/ai-call.mp4` and `ai-call.jpg` — 720×1280, 30 fps, 31.900 s, H.264 High yuv420p + AAC LC stereo 48 kHz, 1,402,246 bytes. Poster is the "Your Custom AI Receptionist picks up" frame.
- `media/home-videos/renders/demo-sites.mp4` and `demo-sites.jpg` — 720×1280, 30 fps, 16.900 s, H.264 High + AAC LC stereo, 1,365,651 bytes. Poster is the Northline barber card.
- `media/ad-vertical/renders/ad-9x16.mp4` — 1080×1920, 30 fps, 22.000 s, H.264 High yuv420p + AAC LC stereo 48 kHz, 1,678,155 bytes. HyperFrames 0.9.42. 1080 masters of the home cuts are beside the 720 files (`ai-call-1080.mp4`, `demo-sites-1080.mp4`).

**Checks**
- ffprobe matches the numbers above (2026-11-25).
- Watched by reading a frame from every beat: AI call at 0.4, 5.2, 14, 30.2 and 30.6 s (calendar shows "Takes 5 calls at once" and "Speaks more than one language"); demo sites at 0.6, 4.6, 8.0 and 15.5 s (mosaic, Northline, Velvet Nails, Brentwood Dental; no offer card); ad at 0.5, 3.2, 5.8, 8.4, 10.8, 13.2, 15.6, 18.0 and 20.8 s. Hook is on screen at 0.5 s. End card (BOOKFRONT, bookfront.ca, "Get your booking site") is on screen at 20.8 s. Captions sit in the middle, clear of the top 250 px and bottom 400 px.
- Compositions have no "20 calls", no CHRISTMAS card, and no Bookfront plan prices ($199, $99.60, $249, $119.60). Demo menu dollars ($35/$42/$52, $30/$50/$65, $50/$180/$280, $180/$350/Free) are the shops' own sample services and stay, as in the current home video.
- `npm run lint`: 0 errors, 5 warnings (pre-existing: `<img>` in `CarScrollScene.tsx`, unused args in the WEB-062 tests). `npm run typecheck` clean. `npm test` 312/312. No app code changed.

**How they were made**
The brag projects are in the repo (`brag-output-ai-voice`, `brag-output-demos`). The home cuts are those ads with the price card removed, recoloured, and reworded, then scaled 1080→720. A pixel reverse would have kept the old navy and pole red, so that path was not used. Shop category colours stay (nails pink, auto orange, dental teal). The PNG logo is still navy and pole red, so the ad wordmark is typeset (BOOK cream, FRONT brass).

Voice wavs are the existing Kokoro clips, so the chat timing matches. On-screen labels say "Custom AI Receptionist". The spoken line still says "This is the AI receptionist". The ad uses that one AI sample plus captions, not a second narrator. Music is the same bed: Sascha Ende, ende.app, CC BY 4.0. Live dark-mode screenshots (2026-11-25, 390 px) are cropped so the "60% off / CHRISTMAS" strip is out of frame. The Northline "Book" button stays red because that is the real shop screenshot.

**Left**
Owner watches the three files. HQ copies the home mp4 and jpg into `public/videos/` only after approval. WEB-062 migration 0008 is still waiting on HQ. Notion was not updated (the connector needs a sign-in).
