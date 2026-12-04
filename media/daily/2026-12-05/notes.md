# Daily media 2026-12-05: topic 2 (online-booking)

- Engine: local only (`scripts/media/daily-set.mjs`: Playwright HTML-to-image + ffmpeg). Paid credits for the build: 0 (a voiceover is generated separately).
- Render time: 44 s.
- Colours and logo: `media/brand-kit/` (ink, paper, brass). Music: Sascha Ende (ende.app), CC BY 4.0.
- Voice: `voice.mp3` (5.8 s, from 0.2 s), music ducked under it: "Do clients try to book after you close? Online booking stays open. Pick a time, day or night."
- Screens: live https://bookfront.ca at 390 px, dark (`screens/`).
- Safe zones: checked by the script on every video scene and the story (top 250, bottom 400, sides 130/140 px).

## Voiceover and checks

- 1min.ai ElevenLabs Turbo (`eleven_turbo_v2_5`), voice `brian`: one generation, 33,480 credits (limit 60,000). 18 words.
- Price check against `lib/pricing.ts`: $52/mo = $130 less 60%; $1,024 today = 40% of $1,000 setup + 12 x $52; then $130/mo; 500 texts.
- Frames looked at (start, both screens, mid, deal, offer, end): text readable and inside the safe zones.
- Not checked: nobody has listened. Voice level, ducking, pronunciation and voice-to-screen timing need a listen (the loudness and pause measurements were denied in the unattended run).

## ffprobe video.mp4

```
codec_name=h264
width=1080
height=1920
pix_fmt=yuv420p
r_frame_rate=30/1
codec_name=aac
r_frame_rate=0/0
duration=19.200000
size=1984012
```

## Images

- `post-1080x1350.png`: 1080x1350, 424792 bytes
- `story-1080x1920.png`: 1080x1920, 659730 bytes

## Prices and facts, filled from lib/pricing.ts

- `{off}` = 60
- `{monthlyOff}` = 50
- `{code}` = CHRISTMAS60
- `{codeMonthly}` = CHRISTMAS50
- `{cap}` = 100
- `{ends}` = December 31, 2026
- `{endsFr}` = 31 décembre 2026
- `{webFrom}` = $20
- `{bookingFrom}` = $52
- `{aiFrom}` = $180
- `{webMonthly}` = $50
- `{bookingMonthly}` = $130
- `{aiMonthly}` = $450
- `{webSetup}` = $500
- `{webSetupPromo}` = $200
- `{webToday}` = $440
- `{bookingToday}` = $1,024
- `{aiToday}` = $2,960
- `{webFromFr}` = 20 $
- `{bookingFromFr}` = 52 $
- `{aiFromFr}` = 180 $
- `{webMonthlyFr}` = 50 $
- `{bookingMonthlyFr}` = 130 $
- `{aiMonthlyFr}` = 450 $
- `{refundDays}` = 7
- `{freeTexts}` = 100
- `{freeMinutes}` = 100
- `{texts}` = 500
- `{calls}` = 2

## Frames

### start (0.0 s)

![start](frames/start.jpg)

### screen-1 (4.8 s)

![screen-1](frames/screen-1.jpg)

### screen-2 (7.0 s)

![screen-2](frames/screen-2.jpg)

### mid (9.6 s)

![mid](frames/mid.jpg)

### deal (11.2 s)

![deal](frames/deal.jpg)

### offer (15.7 s)

![offer](frames/offer.jpg)

### end (19.1 s)

![end](frames/end.jpg)
