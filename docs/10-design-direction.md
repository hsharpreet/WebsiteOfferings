# 10. Design direction

Design is the sales pitch. A barber should see a demo site and think "that looks like a $3,000 custom site".

## Principles
1. **Photo-led, type-confident.** Big hero image or wordmark, one strong display font per theme, generous spacing.
2. **One obvious action.** A sticky "Book now" button is always reachable with a thumb.
3. **Smooth, not flashy.** Gentle reveal-on-scroll, subtle parallax on hero only, 150-250 ms transitions, `prefers-reduced-motion` respected.
4. **Looks great with bad inputs.** No logo, two blurry photos and one barber must still look intentional (wordmark, stock set, layout that collapses cleanly).
5. **Fast.** Lighthouse mobile >= 90. No layout shift. Fonts self-hosted, 2 families max per theme.

## Themes (v1) - tokens only, same components
Glass ("Shop window") was built first at Harry's request; see `docs/11-glass-theme.md`. The four below follow with the same components.

| Theme | Feel | Palette idea | Type idea |
|---|---|---|---|
| Classic | Traditional barbershop | Cream, oxblood, black | Serif display + grotesque body |
| Modern | Clean, minimal | White, near-black, one accent | Geometric sans |
| Luxe | Upscale salon | Charcoal, warm gold, stone | High-contrast serif + light sans |
| Street | Fade-culture, bold | Black, white, electric accent | Condensed heavy sans |

Tokens per theme: colours (bg, surface, text, muted, accent, on-accent), font families, radius, section spacing, button style, image treatment (none / duotone / grain).

## Section order (default)
Hero -> Services (with prices + "Book" per service) -> Team -> Gallery -> Reviews -> Hours + Map -> FAQ -> Footer (contact, Instagram, "Powered by").

## Booking flow (client)
Service -> Barber ("Any available" first) -> Day + time (next 14 days, horizontal day picker) -> Name + phone (+ email optional) -> Confirm. Bottom-sheet on mobile, modal on desktop. Show price + duration throughout.

## Owner dashboard
Calm and utilitarian; separate visual language from tenant themes. Today view first. Big tap targets for use with wet hands behind a chair.
