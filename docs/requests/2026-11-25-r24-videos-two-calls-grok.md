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
- [ ] `ffprobe`: ad 1080×1920, 15–30 s, with audio; home clip 720×1280, ~31.9 s.
- [ ] grep both sources: no "5 calls", no "sixth", no "20 calls".
- [ ] New stills of the changed frames saved next to the old ones (`-2calls` suffix) so HQ can look.
- [ ] `npm run build` still passes (public/videos changed).
- [ ] `## Result` with paths, durations, and what changed.
