# Bookfront demo: website and AI receptionist

2026-11-23. Card WEB-040. English, 1920×1080, 42.5 seconds, for Alberta shop owners. Destination: the website, not another vertical ad.

## What it says

One booking, followed through. Voice (Kokoro, `am_michael`):

1. Twenty calls. At once.
2. Meet Bookfront. Your website, and an AI receptionist, in one place.
3. A real site for your shop. Barber. Dental. Nails.
4. They book in under a minute. A text confirms it. Then a reminder the day before, and one the morning of.
5. It books. It moves. It cancels. Day and night. Up to twenty calls at once.
6. All in one place. Start your order.

`bookfront.ca` is on the end card only. Spoken, the domain came out as "Bookfront Con."

## Look at this before it is used as an ad

The video says **up to 20 calls at once**, because that is the line the owner asked for.

A shop's live plan is **5 calls at once** (`lib/pricing.ts`, `simultaneousCalls: 5`). Bookfront's own line, (855) 772-2650, can answer **20 calls at once across customers** (`docs/22-call-cheat-sheet.md`). Change the number in the picture and the voice before this runs as an ad, if 20 is not the line you want on screen.

No price is spoken. The live page has a Christmas "$20/mo" banner; the camera does not land on it.

## Research

Short product demos (about 36–63 seconds) follow one job from start to finish, put the spoken word on the thing it names, and use a real screen rather than a redraw. This film uses that shape: a count-up, glass cards, and a zoom onto the live booking texts. The night-navy ground, ice type, pole red, Unbounded, and Onest are Bookfront's. Nothing is copied from another brand.

## Audio

Voice only. HeyGen was signed out, so there is no music bed. The named sound effects were not in the local library, so none were added.

## Files

- Video: `media/bookfront-ai-demo/renders/video.mp4` (1920×1080, 30 fps, H.264 + AAC, 42.5s, about 7.0 MB)
- Script: `media/bookfront-ai-demo/SCRIPT.md`
- Storyboard: `media/bookfront-ai-demo/STORYBOARD.md`
- Project: `media/bookfront-ai-demo/`

## Checked

HyperFrames lint: 0 errors (Studio id warnings only). Snapshots of the six beats were looked at. The booking beat was re-aimed so "Books in under 60 seconds", the confirmation text, the day-before reminder, and the morning reminder are readable. A dark, unreadable phone crop was removed from the receptionist frame. The rendered file was opened at 21 seconds and matches that lock. `ffprobe`: 1920×1080, 30 fps, 42.500 seconds.

No app code was changed.
