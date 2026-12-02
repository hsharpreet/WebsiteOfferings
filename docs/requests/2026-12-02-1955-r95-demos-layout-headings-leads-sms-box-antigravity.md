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
