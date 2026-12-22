# Refresh our older videos to today's claims + new signature ending; make outro v2 with a Canada flag
- From: owner via Telegram, 2026-12-21 21:26 MT (msg 2587)
> We have created some of the content a couple weeks back or could be even a month ago... we don't need to lose the content that we created, so let's post all kinds that we have on schedule. Starting with the ones that we already have and the ones that you created today, the last two could be last in the list... Don't change it for these two videos now, but put it as part of your the last where we say bookfront, let's say something related to Canadian or startup or preferably just a canada flag that indicates that it's mostly for Canadians... It can be applied to the next piece of content.

## HQ review of the old videos (frames checked 21 Dec)
Today's rules: claims only from bookfront.ca. Banned: "day or night", "24/7", "always on", "every call", "never miss", "guarantee", "unlimited". Prices changed on 14 Dec. The code end date is moving to 31 Jan 2027, but don't show any end date. Show no price except "From $20/mo" (websites); for the AI receptionist, show no price.

| # | File | Problems | Fix |
|---|---|---|---|
| 1 | `media/home-videos/renders/ai-call-1080.mp4` (32 s) | none seen | Replace only the final 2 s with the outro (or append it) |
| 2 | `media/home-videos/renders/demo-sites-1080.mp4` (17 s) | dental card says "New patients, day or night." | Change it to "New patients, booked online." in `media/home-videos/demo-sites`; re-render; append the outro |
| 3 | `media/ad-vertical/renders/ad-9x16.mp4` (22 s) | "Text reminders, day or night"; site screenshot shows "Never miss a call again" and "24/7"; "Answered on the first ring" | Change to "Text reminders, sent for you"; replace the screenshot with a current one from bookfront.ca (light/dark ok); keep "2 calls at once"; drop "first ring"; old end card replaced by the outro |
| 4 | `brag-output/brag.mp4` (24.5 s) | "Busy with a client?" is good. Problems: "day or night", "Answers every call", "24/7" chip, "60% off CHRISTMAS ... 31 December" | Change to "Clients book in under a minute."; "Answers and books on the hours you choose."; remove the 24/7 chip (keep "English · French · Spanish" only if bookfront.ca says it, else remove); cut the 60% section; outro |
| 5 | `brag-output-demos/brag.mp4` (23 s) | "New patients, day or night"; "60% off / First month free / CHRISTMAS / 31 Dec" end | Same dental fix as #2; cut the offer section; outro |
| 6 | `brag-output-ai/brag.mp4` (26 s) and `brag-output-ai-voice/brag.mp4` (39 s) | "Answers every call, day or night"; "Never miss a call"; $99.60/$249 prices; old CHRISTMAS 60%; a phone number to call the AI | Change the chip to "Answers on the hours you choose"; cut the whole "Never miss a call" price section; outro. Keep the voice version only if its voiceover doesn't say a banned phrase (check the transcript with whisper); otherwise make just one of the two |
| 7 | `media/daily/2026-12-04|05|06/video.mp4` (19 s each; no HTML source, frames only) | old prices ($52/mo, $180/mo, $440, $1,024, $2,960), "60% off", "day or night" (12-05) | Trim each before its price section (around 10 s), cover/cut any banned line, append the outro. If a clean cut isn't possible, skip that one and say so |

Make **all outputs 9:16 1080×1920 30 fps**. Use "-v3" names in `media/social-hooks/renders/old-refresh/` (e.g. `ai-call-v3.mp4`), plus a PNG cover of each.

## Outro v2 (for new content only, NOT for the two dental/plumber samples)
- Copy `media/social-hooks/outro/` to `media/social-hooks/outro-ca/`. Add a small Canadian touch: a clean 🇨🇦 Canada flag mark (flat SVG red-white-red with a maple leaf, accurate proportions 1:2:1, drawn in code, not an emoji font) next to or under "bookfront.ca", plus the small line "Built for Canadian small businesses". Keep the 2.5 s length, the sounds and the brand colours. Render `media/social-hooks/renders/bookfront-outro-ca.mp4`.
- Use outro-ca on the refreshed old videos above.

## Rules
- Do not post or queue anything. Do not change site code. Free tools only (HyperFrames, ffmpeg, Blender 5.3 if useful).
- Done means: each output ffprobed (size/length/audio), watched start to finish, and a table in the Result with: file, length, what changed, and any line still doubtful.

## HQ review (2026-12-21 22:15 MT)
The job left no Result; HQ reviewed every output (frames at 1.5 s + ffprobe + whisper on the voiced ones). All 10 are 1080x1920 with AAC audio, and all now end with outro-ca (Canada flag, "Built for Canadian small businesses"). No banned phrases, old prices or Dec 31 seen. The language claim (EN/FR/ES) is on the site (pages.ts).
- Proposed schedule, 1/day 7 PM MT from Dec 24: daily-12-04, ai-call, daily-12-05, demo-sites, daily-12-06, ad-9x16, brag, then sampleA-v2, sampleB-v2.
- Spares (near-duplicates): brag-ai-v3, brag-ai-voice-v3, brag-demos-v3.
- Sent to owner for one batch 👍 (Tg 2591-2600). The video URLs need the site deploy (public/social).
