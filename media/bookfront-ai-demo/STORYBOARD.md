---
format: 1920x1080
duration: 42s
message: "Your website and an AI receptionist, in one place: up to 20 calls at once, booking, rescheduling, and SMS confirmations."
arc: "Demo loop — stat hook, name the product, show the site, follow one booking to the text, then the AI, then the close"
audience: "Owners of small service businesses in Alberta"
mode: autonomous
music: warm confident minimal underscore
---

## Video direction

Palette from `frame.md` (do not invent): ground `bg` #070D18, type `text` #EEF2F8, muted `text-muted` #AEB8C8, accent `primary` #FF4D5E. Display and the big number are Unbounded Variable. Body and captions are Onest Variable. Faces live at `assets/fonts/unbounded-latin-wght-normal.woff2` and `assets/fonts/onest-latin-wght-normal.woff2`. Buttons are accent fill with white type.

Motion grammar: long-tail `power3` settles. Reveal each piece when the voiceover names it. Never dump the canvas in the first quarter. Holds may use a low-amplitude jitter only. No breathing, no back-half drift, no bounce.

Rhythm: frames 1, 3, 4, and 5 reveal on the voice. Frame 2 holds the real homepage once the name lands. Frame 6 is the held end card. Spoken lines are shorter than the frame: the tail of each frame is a still hold so the picture can be read.

Negative: no purple "AI" gradients, no fake wordmark (use the captured logo or the live screenshot), no spoken price, no browser chrome, no nav bar as a designed element, no slideshow dump, no screensaver float. Keep important type in the top 83 percent. The bottom band is for captions.

Real screenshots are the product. Do not redraw the website. A frame may crop and pan a screenshot. Glass is a soft frost panel (low white fill, hairline edge) around type, matching the shop-window brand, not a copied effect from another company.

## Frame 1 — Twenty calls

- scene: The number 20 counts up alone on the night ground
- voiceover: "Twenty calls. At once."
- duration: 5s
- poster: 3.2s
- transition_in: cut
- status: animated
- src: compositions/frames/01-twenty-calls.html
- type: hook
- persuasion: Statistical proof
- beat: tension
- blueprint: dataviz-countup (Adapt)
- focal: assets/bookfront-icon-rounded-512.png
- roles: bookfront-icon-rounded-512.png = supporting
- sfx: impact-soft
- asset_candidates: assets/bookfront-icon-rounded-512.png — official rounded mark, small, after the number lands

narrativeRole: Open on the one number the owner asked us to say, before the product name.
keyMessage: Up to 20 calls at once.

Adapt: keep the count-up and the push-through signature. One stat, no chart. The icon stays small and late. Voice ends near 1.5s. The rest is a hold.

Scene 1 (0.0–0.5s): night ground. A thin accent ring, centered in the upper half, draws itself (svg-path-draw) as "Twenty" starts. Caption band empty of content.
Scene 2 (0.5–1.6s): the value-scaled counter (counting-dynamic-scale) reaches 20 inside the ring, display type, accent, dead center. A short push-through the ring (multi-phase-camera) as "At once" lands and those two words reveal under the number (per-word staggered reveal, dynamic-content-sequencing).
Scene 3 (1.6–5.0s): hold. The rounded mark eases in, small, above the number. Subtle jitter on the number only (sine-wave-loop, low amplitude). No more camera move.

## Frame 2 — Meet Bookfront

- scene: The live homepage rises under the name Bookfront
- voiceover: "Meet Bookfront. Your website, and an AI receptionist, in one place."
- duration: 8s
- poster: 5s
- transition_in: zoom-through
- status: animated
- src: compositions/frames/02-meet-bookfront.html
- type: product_intro
- persuasion: Show-don't-tell proof
- beat: clarity
- blueprint: titlecard-reveal (Adapt)
- focal: assets/scroll-000.png
- roles: scroll-000.png = background · bookfront-logo-dark.png = cutout
- sfx: whoosh-soft
- asset_candidates: assets/scroll-000.png — live home hero, wordmark, and the call player; assets/bookfront-logo-dark.png — official wordmark, white BOOK and red FRONT, for the night ground

narrativeRole: Name the product and show the real site in the same breath.
keyMessage: Website and AI receptionist, one place.

Adapt: keep the near-still cards and the blur-snap between them. Card one is the wordmark. Card two is the captured homepage, not a redraw. Voice ends near 4.4s.

Scene 1 (0.0–1.5s): night ground. Only the official wordmark (bookfront-logo-dark.png) scales in from slightly small and settles, centered, upper third (spring-pop-entrance, smooth, no bounce), on "Meet Bookfront".
Scene 2 (1.5–3.6s): on "website" and "AI receptionist", a blur-snap (cut-catalog zoom-through, inverse, arriving) reveals scroll-000.png as a large glass-edged plate, about 70 percent of the frame, top-weighted so the hero headline stays above the caption band.
Scene 3 (3.6–8.0s): as the voice says "in one place", a short accent pill reads "In one place" over the lower part of the plate, still clear of the caption band. Hold. Subtle jitter on the pill only.

## Frame 3 — Real sites

- scene: Three live demo shops sit in a row
- voiceover: "A real site for your shop. Barber. Dental. Nails."
- duration: 6.5s
- poster: 4.5s
- transition_in: crossfade
- status: animated
- src: compositions/frames/03-real-sites.html
- type: feature_showcase
- persuasion: Show-don't-tell proof
- beat: trust
- blueprint: device-surface-showcase (Adapt)
- focal: assets/scroll-031.png
- roles: scroll-031.png = cutout
- sfx: ui-tick
- asset_candidates: assets/scroll-031.png — live demo row, Northline Barber Co., Brentwood Dental Centre, Velvet Nail Studio

narrativeRole: Prove the website is real, for the trades Bookfront already shows.
keyMessage: A real site, ready to try.

Adapt: keep the device-as-hero and the stepwise advance. No cursor. The screenshot is the surface. Each trade name is a spoken cue that brightens that card. Voice ends near 3.6s.

Scene 1 (0.0–2.1s): the scroll-031 plate enters, large, centered in the top 80 percent, cropped to the three demo cards (pan / focus-lock, viewport-change, onto the card row). An eyebrow "Your website" sits above it in muted type, during "A real site for your shop".
Scene 2 (2.1–3.7s): on "Barber", then "Dental", then "Nails", a soft accent ring pulses once on that card only (keyword glow, asr-keyword-glow). The other cards stay dimmer until named.
Scene 3 (3.7–6.5s): hold the three cards equally bright. No camera drift.

## Frame 4 — Book and text

- scene: The live page moves from the booking line to the confirmation texts
- voiceover: "They book in under a minute. A text confirms it. Then a reminder the day before, and one the morning of."
- duration: 9s
- poster: 6s
- transition_in: crossfade
- status: animated
- src: compositions/frames/04-book-and-text.html
- type: feature_showcase
- persuasion: Feature-to-benefit translation
- beat: ease
- blueprint: device-surface-showcase (Adapt)
- focal: assets/scroll-062.png
- roles: scroll-062.png = cutout
- sfx: ui-tick
- asset_candidates: assets/scroll-062.png — live booking path and the three text cards (confirmed, day-before, morning)

narrativeRole: Follow one booking through to the texts, on the real page.
keyMessage: Booking, confirmation, and reminders.

Adapt: keep the stepwise surface. The camera locks onto each text card as the voice names it. Do not redraw the message bubbles. Voice ends near 6.4s.

Scene 1 (0.0–1.8s): scroll-062.png, locked on the timeline step "Books in under 60 seconds" (full line, including "Four taps. No account."). Eyebrow "Booking" above. The wider two-column crop clipped that line, so the lock stays on the timeline.
Scene 2 (1.8–3.6s): on "A text confirms it", pan / focus-lock (viewport-change) to the "Booked! Haircut with Marcus" card. That card is the sharp plane (depth-of-field-blur on the rest).
Scene 3 (3.6–5.8s): on "the day before", the same move locks onto the day-before reminder card.
Scene 4 (5.8–9.0s): on "the morning of", lock onto the morning reminder. Hold still.

## Frame 5 — The receptionist

- scene: Four jobs, then the number 20 again
- voiceover: "It books. It moves. It cancels. Day and night. Up to twenty calls at once."
- duration: 8s
- poster: 6s
- transition_in: zoom-through
- status: animated
- src: compositions/frames/05-receptionist.html
- type: feature_showcase
- persuasion: Rule of three
- beat: control
- blueprint: grid-card-assemble (Adapt)
- focal: assets/bookfront-icon-rounded-512.png
- roles: bookfront-icon-rounded-512.png = supporting
- sfx: impact-soft
- asset_candidates: assets/bookfront-icon-rounded-512.png — mark beside the jobs; assets/scroll-000.png — the live call player, cropped in as a small proof, not a full-bleed page

narrativeRole: Say what the AI does, then land the 20-call line again as the proof.
keyMessage: Books, reschedules, cancels, up to 20 calls at once.

Adapt: keep the grid assembling on spoken cues. Four short job cards, then the stat. The call-player crop is supporting proof, not the hero. Voice ends near 5.0s.

Scene 1 (0.0–0.3s): night ground. Eyebrow "AI receptionist" and the rounded mark, small, upper left of the content area.
Scene 2 (0.3–3.5s): three glass cards assemble in a row as the voice says each verb — Books, Moves, Cancels (cluster to outward expansion, center-outward-expansion, one card per word). A fourth card, "Day and night", settles under them on that phrase.
Scene 3 (3.5–8.0s): the grid stays on the left. On the right, 20 counts up (counting-dynamic-scale) with the words "calls at once" underneath, landing as the voice says "twenty calls at once". The call-player crop was dropped: the only crop available was a dark corner, not the player. Hold.

## Frame 6 — All in one place

- scene: The live close, then the wordmark and the address
- voiceover: "All in one place. Start your order."
- duration: 6s
- poster: 4s
- transition_in: crossfade
- status: animated
- src: compositions/frames/06-close.html
- type: cta
- persuasion: Friction reduction
- beat: motivation
- blueprint: titlecard-reveal (Reproduce)
- focal: assets/bookfront-logo-dark.png
- roles: scroll-093.png = background · bookfront-logo-dark.png = cutout
- sfx: whoosh-soft
- asset_candidates: assets/scroll-093.png — live "How it works" and "Ready to get started"; assets/bookfront-logo-dark.png — official wordmark for the end card

narrativeRole: Close on the real call to action and the address.
keyMessage: All in one place. bookfront.ca.

Reproduce: two near-still cards. First the captured close. Then the wordmark and the address, held. The address is on screen. The voice says "Start your order" so the domain is not mispronounced. Voice ends near 2.5s.

Scene 1 (0.0–1.3s): scroll-093.png as a plate, cropped to "How it works" and the Start my order button, upper 75 percent. The line "All in one place" reveals word by word (dynamic-content-sequencing) above the plate.
Scene 2 (1.3–6.0s): blur-snap to a clean night card on "Start your order". The official wordmark centers. Under it, body type: bookfront.ca. A red pill reads "Start your order". Hold still to the end. No exit animation.
