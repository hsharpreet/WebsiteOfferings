# 11. Glass theme ("Shop window") - design notes

The first theme built (Oct 18, 2026). Harry asked for a modern glass look with animation on scroll, both up and down.

## Concept
A barbershop window at night: frosted glass panes with a neon barber pole glowing behind them.
The glass needs colour behind it to read as glass, and the barber pole is that colour, so the effect comes from the shop's own world instead of a generic gradient.

## Tokens
| Name | Value | Use |
|---|---|---|
| Night | `#0C1422` | Page background |
| Pole red | `#FF4D5E` | Primary action, pole stripes, glow |
| Pole blue | `#4C7DFF` | Second glow, focus ring |
| Frost | `rgba(255,255,255,0.07)` + 18px blur | Glass panes |
| Ice | `#EEF2F8` | Body text |
| Chrome | `#AEB8C8` | Secondary text |
| Lamp | `#FFC978` | "Open now" status only |

Type: **Unbounded** (wide, like vinyl window lettering) for the wordmark and headings; **Onest** for everything else. Both self-hosted via `@fontsource-variable`.

## Motion (all scroll-linked, so it reverses when scrolling up)
1. **Barber pole progress bar** - a thin neon pole on the right edge (top edge on phones). Its stripes travel as you scroll and it fills to show how far down the page you are. This is the one memorable element.
2. **Hero exit** - the window lettering lifts, shrinks and blurs as you scroll away; it comes back on the way up.
3. **Rise-in panes** - glass panes rise and settle as they enter the viewport, and lift away as they leave. Only transform and opacity animate, so it stays smooth on cheap phones.
All three switch off under `prefers-reduced-motion`.

## Rules for this theme
- Sentence case everywhere. No all-caps labels, no numbered markers, no arrows on buttons.
- One action colour (pole red). Blue is light, not a second button colour.
- Services are a menu board (rows), not a grid of cards.
- Every pane must stay readable with the glow behind it: text contrast checked against the brightest glow position.
- Demo content is labelled as demo on the page (sample names, prices, reviews).
