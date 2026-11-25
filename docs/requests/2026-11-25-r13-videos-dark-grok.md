# Run 13 (Grok, low priority): re-make the home videos in the new dark colours + a 9:16 ad

## Context (HQ's clean brief)
The home page player (`components/portal/HomeVideos.tsx`) shows two videos: `public/videos/ai-call.mp4` and `public/videos/demo-sites.mp4` (posters `.jpg` beside them). They look great, but they use the **old colours** (night navy and pole red). The site's main colours are now **palette B, "Townhome stone" (dark mode)**: background `#14110E`, surface `#2A2118`, text `#F6F0E6`, muted `#CBBBA6`, button `#C4A265` (dark label `#14110E`), accent `#E8D5B0`. See `docs/research/2026-11-24-palette-options.md` §B and the dark-mode CSS in `app/globals.css`.
Their source project isn't in the repo, so rebuild them.

## Do
1. **Re-make both home videos** with HyperFrames (use the `reverse-any-video` / `hyperframes` skills): the same story, timing, size and length as the current files, with palette B colours, and the new wording ("Custom AI Receptionist", "5 calls at once", never "20 calls", no old prices). Output `ai-call.mp4` + `.jpg` and `demo-sites.mp4` + `.jpg` into `media/home-videos/renders/`. **Do not overwrite `public/videos/` yet**: HQ swaps them after the owner approves.
2. **9:16 vertical ad (WEB-021):** follow `docs/media/AD-RULES.md` exactly (1080×1920, 15–30 s, hook in the first 2 s, captions burned in, safe zones, fast cuts, palette B, "5 calls at once"). Use real bookfront.ca screenshots in dark mode. Output `media/ad-vertical/renders/ad-9x16.mp4`.

## Done means
`ffprobe` confirms the sizes and durations; you watched each video start to finish; nothing says "20 calls" or the old prices; files are in the paths above. Append a `## Result` with paths and checks.
