# Run 24 (Grok, media): re-render the home AI video and the 9:16 ad with "2 calls at once"

- From: owner in the HQ terminal, 2026-11-25. Owner's words: "2 video yes" (answer to: "The home AI video and the 9:16 ad still say '5 calls at once'. Re-render with Grok?").

## What HQ understood
Since run 20 (WEB-069) a shop's Custom AI Receptionist takes **2 calls at once**; the 3rd call is forwarded to the shop's own phone. Two renders still say 5:
1. **Home AI video** `public/videos/ai-call.mp4` (same as `media/home-videos/renders/ai-call.mp4`), source `media/home-videos/ai-call/index.html`. The calendar beat says "Takes 5 calls at once". Stills `media/home-videos/renders/frames/ai-30.jpg`, `ai-30b.jpg`.
2. **9:16 ad** `media/ad-vertical/renders/ad-9x16.mp4`, source `media/ad-vertical/index.html`. Shows "5 calls / at once" and "The sixth call comes to you." Still `media/ad-vertical/renders/frames/f.jpg`.

Change only the calls wording: "Takes 2 calls at once" / "2 calls / at once" and "The third call comes to you." Keep everything else (timing, palette B, length, size) the same. Then copy the new home clip and its poster over `public/videos/ai-call.mp4` / `ai-call.jpg` (same names, same size 720×1280, same length ±0.5 s).

## Hard rules (pasted from `docs/media/AD-RULES.md`)
- **Vertical 9:16.** Ad: 1080×1920, 30 fps, MP4 (H.264 + AAC), 15–30 s. Home clip: keep its current 720×1280, 30 fps, ~31.9 s.
- Fast pace: a new shot or text beat every 1.5–2.5 s. Hook in the first 2 seconds.
- Captions burned in, big and short (3–6 words per line).
- Safe zones: no text or logos in the top 250 px and bottom 400 px (ad), away from the right edge.
- End card (last 2–3 s): Bookfront logo, "bookfront.ca", one call to action.
- **Claims must be true:** 2 calls at once (not 5, not 20). No plan prices. No "24/7" ("on the hours you choose").
- Plain words: "text reminders", not "SMS tracking".
- Only change files under `media/` and the two files in `public/videos/` named above. No app code.

## Checks / Done means
- [x] `ffprobe`: ad 1080×1920, 15–30 s, with audio; home clip 720×1280, ~31.9 s.
- [x] grep both sources: no "5 calls", no "sixth", no "20 calls".
- [x] New stills of the changed frames saved next to the old ones (`-2calls` suffix) so HQ can look.
- [x] `npm run build` still passes (public/videos changed).
- [x] `## Result` with paths, durations, and what changed.

## Result

Re-rendered both clips on HyperFrames 0.9.42 (the pin already in each project). Only the calls line changed. Timing, palette B, and length stayed the same. Not deployed. The ad is not running.

**What changed**
- Home calendar fact: "Takes 2 calls at once".
- Ad beat: "2 calls" / "at once" and "The third call comes to you."

**Files**
- `public/videos/ai-call.mp4` and `media/home-videos/renders/ai-call.mp4` — same file, 720×1280, 30 fps, 31.900 s, H.264 High yuv420p + AAC LC stereo 48 kHz, 1,844,679 bytes. Poster `public/videos/ai-call.jpg` and `media/home-videos/renders/ai-call.jpg` (40,249 bytes) is the "Your Custom AI Receptionist picks up" frame at 5.2 s.
- `media/home-videos/renders/ai-call-1080.mp4` — 1080×1920 master, 31.900 s, 4,761,863 bytes.
- `media/ad-vertical/renders/ad-9x16.mp4` — 1080×1920, 30 fps, 22.000 s, H.264 High yuv420p + AAC LC stereo 48 kHz, 1,678,399 bytes.
- Stills: `media/home-videos/renders/frames/ai-30-2calls.jpg` (30.2 s), `ai-30b-2calls.jpg` (30.6 s, "Takes 2 calls at once"), `media/ad-vertical/renders/frames/f-2calls.jpg` (13.2 s, "2 calls / at once", "The third call comes to you.").

**Checks**
- ffprobe matches the numbers above (2026-11-25). Both files have an audio stream.
- Grep of `media/home-videos/ai-call/` and `media/ad-vertical/`: no "5 calls", no "sixth", no "20 calls".
- Frames read: ad hook at 0.5 s ("Missed another booking?"), calls beat at 13.2 s, end card at 20.8 s (BOOKFRONT, bookfront.ca, "Get your booking site"). Home poster at 5.2 s. Home calendar at 30.6 s shows "Takes 2 calls at once".
- `npm run lint`: 0 errors. `npm run typecheck` clean. `npm test`: 338/338. `npm run build`: green, 49 routes. No app code changed.

**Left**
HQ deploys when WEB-069 goes out, so the live home player picks up the new clip. The 9:16 ad stays unused until someone runs it. The separate demo in `media/bookfront-ai-demo/` was not part of this request.
