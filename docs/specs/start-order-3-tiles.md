# Start my order: 3 tiles (PLAN ONLY, no code changed)

Card: WEB-039 · Requested by owner via Telegram 2026-11-23 · Status: plan, waiting on owner choices (D-002 to D-005)

## 1. What exists today
Source: `lib/pricing.ts`, `components/intake/IntakeForm.tsx` (step 1 configurator, `ConfigTile`, `pickSite`), `app/api/checkout/route.ts`.

Three plans (`Plan` type) plus add-ons, so the order screen shows roughly 5 tiles/rows:

| Today's choice | Plan key | Setup | Monthly |
|---|---|---|---|
| Business website | `website_basic` | $500 | $50 |
| Business website with online booking (500 texts/mo; +$50 setup, +$20/mo per extra team member) | `website` | $1,000 | $130 |
| AI receptionist alone | `ai_only` | $1,500 | $400 |
| AI + website (combined) | add-on `ai_receptionist` | $1,800 (site $500) / $2,250 (booking $1,000) | $360 AI with a website |
| "Animated design" (the "heavy graphics" wording) | add-on `animated` | none | +$10/mo |
| "Phone bookings with text confirmations" (AI alone only; the thing the wife questioned) | add-on `ai_booking` | +$500 | +$50, 500 texts |
| Premium AI model | add-on `ai_premium` | none | +$49/mo |

Other items (domain, logo, priority build) are off the main tiles and stay as they are.
Confusion points: two ways to buy booking (website plan vs the AI-only add-on), "AI alone" without texts, and "Animated design" at $10/mo sounds small and vague.

## 2. Proposed 3 tiles
1. **Website** (`website_basic`): $500 then $50/mo.
2. **Website + booking & texts** (`website`): $1,000 then $130/mo, name below.
3. **AI receptionist** (`ai_only`): answers calls, books into the calendar and **always sends text confirmations and reminders**. The separate `ai_booking` add-on disappears from the UI because it is now part of the tile.

Dropped from the screen: "AI receptionist only, no texts". Keep it in the code (hidden) so no migration is needed; nobody has bought it.
AI on top of a website stays reachable as a small toggle inside tiles 1 and 2 ("Add the AI receptionist") instead of its own tile. Open question D-004.
Premium AI model (+$49/mo) moves into the AI tile's small picker.

## 3. Names for tile 2
Competitor look (quick, standard search): Square Appointments calls it "Online booking website" plus "Automated appointment reminders and confirmations". Vagaro and Booksy describe it generically (self-booking, automated text/email reminders); no branded term found. Owners say "bookings" and "reminders", not "SMS".

Options:
1. **Website + Online Booking** (plain; reminders in the description)
2. **Website with Booking & Text Reminders** (says both things; longest)
3. **Booking Website** (short, but hides the texts)
4. **Website + Appointments & Reminders**
5. **Book Online + Text Reminders** (action words, mirrors how a customer thinks)

**Recommendation: "Website + Online Booking & Text Reminders"** as the tile title would be too long on a 380 px phone, so use the title **"Online Booking"** with a one-line subtitle **"Your website, plus clients book online and get text reminders."** If the owner wants one name: option 2. Avoid "SMS" and "tracking" anywhere customers read.

## 4. Click-to-expand design (mobile first, 380 px)
- Three tiles stacked on mobile, side by side on desktop. Tapping one selects it (radio behaviour) and expands **below that tile** with a smooth height animation (respect reduced motion). Tapping again collapses.
- Expanded area, in order:
  1. **Small style picker** (two chips, Standard preselected):
     - **Clean & fast** (included): sharp photos, simple layout.
     - **Eye-catching** (+$10/mo): motion as you scroll, video-style effects. Replaces "Animated design" / "heavy graphics".
     Better wording than "heavy graphics": say what the visitor sees ("smooth motion as you scroll", "a hero video"), not how it is built. Each chip has a one-line example and a "See a demo" link.
     Note: today's `animated` add-on is scroll scenes and motion only. A background video is NOT priced; if wanted it needs a price (D-003).
  2. **What's included**: 5 to 7 plain bullets for that tile.
  3. **Demos**: links to `/demos` for that tile (plain site, booking site, animated example) and for the AI tile the (855) 772-2650 demo line.
  4. Price line (setup + monthly, CHRISTMAS note) and the **Start my order** button.
- AI tile picker: Standard vs Premium voice/model (+$49/mo).
- Implementation notes (for the build ticket): reuse `ConfigTile` and `pickSite`; the quote still comes from `lib/pricing.ts`, so the API and Stripe prices do not change. No schema change. Only `IntakeForm.tsx` and `lib/i18n/**` (EN, FR, ES strings), plus `pricing`/`services` pages copy. Canadian spelling.

## 5. Pricing impact
- Tiles 1 and 2: no change.
- Tile 3 with texts included: today AI alone + `ai_booking` = $2,000 setup, $450/mo. Options:
  A) Price the tile at $1,500 + $400/mo and include 500 texts (we lose the $500 + $50/mo add-on; text cost is about $0.05 each, so under $25/mo at full use). Simplest to explain.
  B) Price at $2,000 + $450/mo (nothing lost, but the headline price rises $500).
  Recommendation: A for launch, since it has no customers yet and a simple headline sells; revisit after 5 sales. D-002.
- "Eye-catching" stays $10/mo (unchanged). CHRISTMAS and renewal rules unchanged.
- `ai_booking` constant and tests stay for now; removing it is a later cleanup (needs backend-dev, Stripe price review).
- Risk: existing Stripe prices/tests reference the add-on; changing tile 3 price means updating `lib/pricing.ts` (backend-dev) and Stripe (docs/18). Ask Harry before touching live Stripe.

## 6. Steps (when approved; owners per CLAUDE.md map)
- [x] 1. backend-dev: D-002 = B: `ai_only` always includes `ai_booking` ($2,000 + $450/mo, 500 texts) in `lib/pricing.ts` + tests updated. Contract: plan `ai_only`, no `ai_booking` addon needed (ignored if sent); `AI_TILE` constant = {setup 2000, monthly 450, texts 500}.
- [x] 2. frontend-dev: 3-tile layout + expand panel in `IntakeForm.tsx` (no new logic yet).
- [x] 3. frontend-dev: (per section 9) no style picker; add-on checkboxes under the tiles (AI add-on, Premium, team stepper) and the "Need something else?" custom box (`customRequest`, appended to notes).
- [x] 4. frontend-dev: included + demos content per tile, EN/FR/ES strings.
- [x] 5. frontend-dev: pricing page AI card now uses `AI_TILE`; removed the `ai_booking` and "Animated design" rows. `?plan=` links unchanged (still valid).
- [ ] 6. qa-tester: Playwright at 380 px (select, expand, collapse, quote matches), lint/typecheck/test.

## 7. Acceptance criteria
- Start my order shows exactly 3 tiles; AI-alone-without-texts is not selectable.
- Tapping a tile expands its panel below it; style picker, what's included and demo links are visible; one tile open at a time.
- The quote equals `lib/pricing.ts` for every combination; works at 380 px; no horizontal scroll.
- No "SMS" or "heavy graphics" wording shown to customers.

## 8. Open questions
None; all answered 2026-11-23 (see section 9). Section 9 overrides earlier sections where they differ.

## 9. Owner answers (2026-11-23)
- D-002: **B) AI tile = $2,000 + $450/mo**, AI-only removed. The tile's price card must highlight the booking setup we do for them (we configure their services, staff and hours, online booking, text confirmations and reminders). So step 1 becomes: make the AI tile always include `ai_booking` at today's combined price (no price cut).
- D-003: **no style picker** (drop the "Clean & fast / Eye-catching" chips from section 4). Animated designs and hero videos go through the **Custom** request: a short box ("Want animations, a hero video or anything special? Tell us; extra work may have an additional service charge."). Decide later whether to keep the `animated` add-on in code (hidden).
- D-005: tile 2 is **Online Booking** with the text-reminders subtitle.
- D-004: add-ons (e.g. "Add the AI receptionist") go **outside the tiles, right underneath, as checkboxes**, not toggles inside a tile.
- New: a **Custom** option in that checkbox area: "Need something else?" with a short free-text box (sent with the order) and/or a link to the Contact us page. Steps 2–4 should include it.

## WEB-041 animation
Design (impeccable critique + choreograph + emil-design-eng rules applied from the brief; no browser look was possible, see the request's Result):
- Problem with WEB-039: the height-expand under a tile pushed the page and the other tiles stayed put, so it felt like an accordion, not a choice.
- **Stage layout.** Tap a tile: it moves to first place; the other two tuck into compact chips (name only). Details sit to the **right** on laptop (>=1000 px, columns 0.85fr / 1.5fr, details span the chip rows) and **below** the selected tile on phones (chips in a 2-up row under the details). Tapping another tile or chip swaps the stage. A "← All plans" button in the details, or tapping the selected tile again, returns to all three.
- **Motion.** FLIP with the Web Animations API on the tile buttons: translate only (no scale, so text never stretches), 380 ms, `cubic-bezier(0.23, 1, 0.32, 1)` (strong ease-out). Details fade and slide in 380 ms (14 px from the left; 8 px down on phones). Interruptible: old rects include any running transform and old animations are cancelled, so a second tap mid-move starts from where the tile visibly is.
- **Reduced motion:** no FLIP; details crossfade 200 ms only.
- Accessibility: tiles stay buttons (`aria-pressed`, `aria-expanded`, `aria-controls`); hidden panels stay inert; Back is a real button. No horizontal scroll by construction (`minmax(0, ...)` columns).
- Unchanged: prices, add-on checkboxes, Custom box, quote logic. Files: `components/intake/IntakeForm.tsx`, `app/globals.css`, `lib/i18n/intake.ts` (`showAll`).
