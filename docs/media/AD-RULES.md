# Bookfront video ad rules (owner, 2026-11-23)

Paste these into every video brief, whichever AI makes it.

## Format
- **Vertical 9:16, 1080×1920, 30 fps, MP4 (H.264 + AAC).** No 16:9 / YouTube-style video unless the owner asks.
- **15–30 seconds** (aim for about 20). For TikTok, Instagram Reels, Facebook Reels and YouTube Shorts.
- **Fast pace:** a new shot or text beat every 1.5–2.5 s. No slow pans or long holds.
- **Hook in the first 2 seconds** (e.g. a phone ringing: "Missed another booking?").
- **Captions burned in**, big and short (3–6 words per line), so it works with the sound off.
- **Safe zones:** keep text and logos out of the top 250 px and bottom 400 px, and away from the right edge (app buttons).
- End card (last 2–3 s): Bookfront logo, "bookfront.ca", one call to action ("Get your booking site").
- Music: upbeat, royalty-free, under the voice. Note it in the Result if none was available.

## Content
- **Same true claims everywhere (D-025, owner Tg 1341, standing rule).** Ads, posts, texts and the site must
  make the same claims, and each must be true. For the AI receptionist: **2 calls at once** per line, answers
  **during the hours the shop chooses**, with the plan's minutes (`lib/pricing.ts`). Never say "never miss a
  call", "answers every call", "always on", "24/7" / "24x7" or "unlimited calls". A change to a claim goes to
  the site and the ads together.
- Older renders that say "5 calls at once" or "up to 20 calls at once" (`media/ad-vertical`,
  `media/bookfront-ai-demo`) must not be posted without a re-render.
- Real bookfront.ca screenshots, logo and colours (night navy, pole red). No other brands' look.
- **Claims must be true.** A shop's AI line takes **2 calls at once** (not 5, and not 20) unless the owner confirms
  otherwise. Booking, rescheduling, cancelling, text confirmations and reminders: yes.
- Plain words: "text reminders", not "SMS tracking".

## Done means
- `ffprobe` shows 1080×1920, 15–30 s, with audio.
- Watched start to finish: hook within 2 s, captions readable on a phone, nothing hidden in the safe zones.
- Saved in `media/<project>/renders/`, and the brief's Result lists the path.
