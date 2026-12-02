# Demos page by product, smaller page headings, leads "Send SMS" box
- From: owner via Telegram, 2026-12-02 19:49 UTC (msg 1162)
- Agent: frontend-dev

## Owner's words (trimmed to this job)
"I would like to see the demos lined up the way we have animated custom website, like in the tiles format. Could we make a change based on different products? It clearly needs to show that it's a different product, because for custom website, it's hard for me to understand whether this is a separate product or not."
"For the 'booking a live demo' ... the custom AI receptionist, I feel like we could move it on the right side of the page. I'm talking about the desktop website, not mobile. ... make the text on the top that says 'See real examples' a bit smaller. I like the homepage ... For Services, the top header could be a little smaller. [AI] receptionist as well, and 'Pricing: clear prices and no surprises' can be the same size. Other than the homepage ... all the four tabs need to have slightly smaller text—not very small, maybe one or two sizes smaller."
"Maybe it could be vertical columns: custom website and custom website plus booking demo. Then animated website could be a second row in that table, and it can show the same way we have eight tiles in here. I like those tiles. The ... live demo or [custom] AI receptionist, could be on the right somewhere. I would probably change some border colors here just to highlight that this is something else."
"On the leads dashboard ... We have to change the color around it to say 'Send SMS.' It could even be in collapsed mode first, then we open it. If they say yes, I like the checkbox thing, and then options—everything is right. We can pre-fill the name Kimmi, K-I-M-M-I, in the 'Your name' field, and have the option to edit it."

## Do
1. `/demos` (desktop ≥ 1024 px): two-part layout. Left (about 2/3): product sections, each clearly labelled as its own product with its own accent border colour and a small product tag:
   - Row 1, two columns: **Custom Website** demos | **Custom Website + Booking** demos, shown as tiles in the same style as the existing animated-website tiles.
   - Row 2: **Animated website** (custom design add-on) tiles, the existing 8-tile grid style.
   - Each section links to its price on `/pricing`.
   Right (about 1/3, sticky): **Custom AI Receptionist** box with a different border colour, the live demo / "book a live demo" call to action that is on the page today.
   Mobile: one column, sections stacked in the same order, AI box after row 1. No layout overflow at 380 px.
2. Page headings: make the top hero heading on `/demos`, `/services`, `/ai-receptionist` and `/pricing` one or two steps smaller and the same size on all four. Home stays unchanged.
3. `/leads` "Text them the info" box: collapsed by default with a coloured header "Send SMS" (EN/FR/ES: "Envoyer un texto", "Enviar SMS"); tap to expand. Inside stays as is (consent checkbox, interest choice, preview). Pre-fill "Your name" with **Kimmi** (one constant, editable, remembered in localStorage like the language).
4. Do NOT change the SMS wording itself; the owner is picking a new version (next job).
5. EN/FR/ES for any new labels. Headless Chrome screenshots of `/demos`, `/services`, `/ai-receptionist`, `/pricing` at 1280 and 380 px (light and dark) and the leads box closed/open into `docs/test-reports/2026-12-02-demos-layout/`.

## Rules
No deploy. Lint, typecheck, full tests. Update `docs/STATUS.md`, add `## Result` here.

## Result

### What changed
1. **`/demos` product layout (`components/portal/DemosView.tsx`, `components/portal/PricingTable.tsx`, `lib/i18n/pages.ts`, `app/globals.css`)**
   - Desktop (`>= 1024 px`): two-part layout (`2fr / 1fr`, `max-width: 1260 px`). Left (~2/3) shows **Row 1** as two equal columns (**Custom Website** | **Custom Website + Booking**) with demo tiles matching the animated-website `.portal-demo-tile` format (image/art header, trade badge, title, location, description, open link, plus the French version link under Paws & Pantry), and **Row 2** as the **Animated Custom Website** 8-tile grid (`2×4` aligned with Row 1). Right (~1/3, sticky at `top: 6.25rem`) holds the **Custom AI Receptionist** box with both the Custom AI Receptionist CTA (`/ai-receptionist`) and the live demo CTA (`/demo-shop`).
   - Mobile (`< 1024 px`): single column stacked in order **Custom Website → Custom Website + Booking → Custom AI Receptionist & Live Demo → Animated Custom Website**, with `0 px` horizontal overflow at `380 px`.
   - Each of the four sections has its own accent border colour (light & dark tuned: wine, teal, amber/brass, indigo), a localized EN/FR/ES product tag pill, and a direct anchor link to `/pricing` (`#plan-basic`, `#plan-booking`, `#plan-ai`, `#custom-requests` with `scroll-margin-top`).
2. **Smaller, unified inner-page hero headings (`app/globals.css`)**
   - Reduced `.portal-page-title` to `clamp(1.55rem, 1.05rem + 1.8vw, 2.35rem)` (mobile `<= 480 px`: `clamp(1.4rem, 6.2vw, 1.75rem)`), giving the exact same rendered H1 size on `/demos`, `/services`, `/ai-receptionist`, and `/pricing` (`41.94 px` at 1280 px, `25.2 px` at 380 px).
   - Home (`/`) hero heading `.home-hero .portal-headline` was not changed (`56.68 px` at 1280 px, `31.5 px` at 380 px).
3. **`/leads` collapsible "Send SMS" box & pre-filled "Kimmi" (`components/leads/LeadsView.tsx`, `lib/i18n/leads-list.ts`, `app/globals.css`)**
   - Wrapped `TextInfoBox` in a teal-bordered `.leads-sms-box` that starts collapsed by default with a coloured header button **"Send SMS"** (FR: **"Envoyer un texto"**, ES: **"Enviar SMS"**) and expands on tap. If already sent, the header also shows the `"Sent ✓"` pill while collapsed.
   - Kept all inner controls unchanged (consent checkbox, 4-way interest selector, live SMS preview + segment counter, language picker, send button). Did **not** touch `lib/leads/text-info.ts` or any SMS wording.
   - Added `export const DEFAULT_CALLER_NAME = "Kimmi"` to pre-fill "Your name"; edits remain editable and persist in `localStorage` (`bookfront_leads_caller`).
4. **Tests & docs**
   - Added `tests/unit/demos-layout.test.ts` (product section order, tile style, pricing links, EN/FR/ES product tags).
   - Updated `tests/unit/leads-call-lists.test.ts` (collapsed-by-default toggle, EN/FR/ES header labels, `"Kimmi"` default + `localStorage` persistence, and all existing send/interest/error checks).
   - Added card `WEB-115` to `docs/BOARD.md` (Review) and updated `docs/STATUS.md`.

### How it was checked
- `npm run lint` — 0 errors, 0 warnings.
- `npm run typecheck` — clean (`next typegen && tsc --noEmit`).
- `npm test` — **880 passed (86 files)**.
- `npm run build` — green (81 static pages + Proxy).
- Headless Chrome (Playwright against production `next start`) — **22 screenshots** saved in `docs/test-reports/2026-12-02-demos-layout/`:
  - `/demos`, `/services`, `/ai-receptionist`, `/pricing` at `1280` and `380 px` in light & dark (`16` images).
  - `/leads` Send SMS box closed & open at `1280 px` (light & dark) and `380 px` (light) with mocked `/api/leads` (`6` images, no live DB or SMS).
  - Verified identical H1 computed sizes (`41.94 px` / `25.2 px`), sticky right rail (`top: 113 px` after scrolling 1200 px), right-rail cards fitting flush inside border, mobile stacking order (AI box after Row 1), `"Kimmi"` pre-fill, `0 px` horizontal overflow, and `0` console/page errors.

### What's left
- Owner visual review of screenshots in `docs/test-reports/2026-12-02-demos-layout/` and deploy via HQ when ready (no deploy run here).
- Next job: owner's updated SMS wording (untouched in this run).
