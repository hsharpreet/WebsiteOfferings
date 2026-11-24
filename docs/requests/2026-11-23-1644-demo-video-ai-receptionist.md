# Build a Bookfront demo video (AI receptionist / all-in-one booking)
- From: owner via Telegram, 2026-11-23 16:44
- Engine requested: Grok

Owner's message (word for word):
> Can you please use Grok and help me build a demo video for our project, Bookfront, under website offering? Take the graphics from the actual website, bookfront.ca, and you can also research some animations online.
>
> The idea is that we want to tell them that people can build their website AI agents, which can take up to 20 calls at once and help you with scheduling, rescheduling, bookings, and SMS tracking confirmations, etc., all in one place.

Notes from HQ:
- Use real graphics, logo, colours and screenshots from https://bookfront.ca (and the repo's own assets).
- Key message: your website + an AI receptionist that handles up to 20 calls at once, booking, rescheduling, and SMS confirmations/reminders, all in one place.
- Research animation styles online for inspiration; don't copy other brands.
- Put the script, storyboard and rendered video under `media/` (and notes in `docs/media/`). No app code changes.
- In the Result, list the output file paths.

## Result

The demo is rendered. It follows one booking: the website, the AI receptionist, booking, reschedule, cancel, and the confirmation and reminder texts, all in one place. Real bookfront.ca screenshots, the real logo, and the night-navy / pole-red colours.

Output files:
- `media/bookfront-ai-demo/renders/video.mp4` — 1920×1080, 30 fps, H.264 + AAC, 42.5s, 7.0 MB
- `media/bookfront-ai-demo/SCRIPT.md`
- `media/bookfront-ai-demo/STORYBOARD.md`
- `media/bookfront-ai-demo/` — the HyperFrames project (frames, voice, captions)
- `docs/media/2026-11-23-ai-receptionist-demo.md` — notes, including the 20-vs-5 flag

Checked: HyperFrames lint 0 errors; snapshots of each beat inspected; the booking camera was re-aimed onto the live text cards (the Christmas price is not the crop); `ffprobe` confirms 1920×1080 and 42.500s; a frame pulled from the mp4 at 21s matches that lock. App checks, no app code changed: `npm run lint` 0 errors (one existing `<img>` warning in `CarScrollScene.tsx`), `npx tsc --noEmit` clean, `npm test` 223 passed.

Left: Harry watches the "20 calls" line before this is used as an ad. A shop plan is 5 calls at once; 20 is Bookfront's own line across customers. No music, because HeyGen was signed out. Notion was not updated (not signed in). Not posted anywhere.
