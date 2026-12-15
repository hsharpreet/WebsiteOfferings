# P25 · Home hero: the phone covers the dog and its bowl
- From: HQ (owner Tg 2273, 15 Dec: "let's take on all the tasks one by one"; this is item 2 of the agreed order).
- Seen by HQ in a browser on bookfront.ca at 1280×900 (screenshot _HQ/private/shots/bowl-1280.png): the Royal Fades phone (bottom-right of the laptop, added in P21) sits over the right part of the laptop screen. The "DOG" bowl is half-hidden behind it, and the walking dog (`.ah-dog`, `components/after-hours/HeroDog.tsx`, styles in `app/styles/after-hours/home.css`) eats where the phone covers it, so the animation can't be seen. Same at 1100, 1440 and 1920.

## Steps
- [x] 1. Move the bowl and the dog's eating spot left inside the laptop scene so that, at 1100, 1280, 1440 and 1920 px wide, the whole bowl and the whole dog (while eating) are clear of the phone with a small gap. Use percentages of the scene so it scales. The Christmas tree (left) must not overlap the bowl either; nudge the tree left if needed. The dog still walks in from the right edge (it may pass behind the phone while walking) and leaves the same way. Don't move the phone or change mobile layouts (<900 px), and keep reduced-motion behaviour. Add or adjust a unit test if positions are tested. tsc, lint, vitest, build. Tick; `## Result`. No deploy.

## How to work
- Files: Read / Grep / Glob / Edit only. Shell: only `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`.

## Result
Built 15 Dec. Not deployed.

**Changed**
- From 900 px wide the bowl and the dog's eating spot sit 180 of the scene's 800 units (22.5%) left, so they scale with the scene. Under 900 px nothing moves.
- `public/portal/paws-pantry-hero-wide.svg` (new): copy of the shop art with the bowl moved. The original is untouched (demos page and phones still use it). Shop art edits now need both files.
- `app/styles/after-hours/home.css`: picks the art by width, shifts the dog, starts the walk from further right so it still enters off-screen.
- `components/after-hours/HeroDog.tsx`, `components/portal/HomeView.tsx`, `lib/p25-dog-bowl.test.ts` (new).

**Checked**
- `tsc`, lint (0 errors; 3 old warnings in `media/ads`), vitest 1349/1349, build: all pass.
- Gap to the phone is worked out from the CSS, **not seen in a browser** (shell limited to the four commands): about 25 px or more at 1100, more at wider widths. Also worked out for the `side` texts layout.
- The tree did not need to move. The phone and reduced-motion behaviour are unchanged.

**Left**
- HQ: after deploy, eyeball 1100, 1280, 1440 and 1920 px (and 900 to 1099).
