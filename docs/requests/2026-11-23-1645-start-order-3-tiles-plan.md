# PLAN ONLY: simplify "Start my order" products to 3 tiles + rename the SMS/booking product
- From: owner via Telegram, 2026-11-23 16:44
- Engine requested: Claude
- **Plan mode: do NOT change any code.** Research, then write a plan/recommendation only.

Owner's message (word for word):
> We are not updating the code right now, but working in the plan mode. We have to work on the number of products that we have when we go to start my order, and we want to reduce it to majorly three tiles only.
>
> The first tile could say that it's a website. The second tile says booking system. My wife was confused about what kind of booking that is, so we need to look into that, whether we call it text reminders or confirmations. Can you help me look for a new name for that?
>
> The other thing is, one is website, the second is website with SMS tracking or business or booking system, and the third is the AI receptionist. My wife's comment was that on AI receptionist, why do we have two different products? One is just booking over the phone, the second one sends the SMS tracking. Why it is not together? I kind of agree with that because if I'm booking any appointment with a dentist or a doctor, I would like to receive those SMS trackings. So we may as well remove the AI receptionist only. We can leave that as an option. I don't think there is going to be any customer, so let's not even put that as an option.
>
> I'm thinking that we make three major tiles, and then once I click on, let's say the first one, business website, then maybe a small pop-up comes down there and says, do you want it to be heavily, you know, have the heavy graphics or animations or any video inside? Right now it's only talking about, I believe, heavy graphics or something like that, and I don't think that's convincing enough.
>
> That tile needs to be very small that's going to pop up when you click on the main product that you want to build. And then right underneath of that product, we can have the explanation on what's included, where are the demos, etc. It will only show up when I click on it, so it expands to the downside, and then it shows me what's included. I am trying to reduce those options, and I'm trying to make it simplified version. It will help customers as well as my wife when she look at the pricing.
> Could you please do a quick research and get back to me on your thoughts and suggestions?

What to deliver (docs only):
1. Review the current Start-my-order product list/pricing in the code and list what exists today.
2. Proposed 3 tiles: (1) Website, (2) Website + booking/SMS product, (3) AI Receptionist that always includes SMS confirmations/reminders (drop the "AI receptionist only" option).
3. 3–5 clear name options for tile 2 (plain-language for a non-technical owner, e.g. "Online Booking + Text Reminders"), with a recommendation. Quick look at how competitors name it.
4. Click-to-expand design: small add-on picker (e.g. animations / video / premium visuals — suggest better wording than "heavy graphics"), then a "What's included" + demo links panel that expands below the tile.
5. Pricing impact and any open questions.
- Write it to `docs/specs/start-order-3-tiles.md`, add a Backlog card for it, and log any owner choices in `docs/DECISIONS.md` under `## Open`.
- In the Result, give a short summary of the recommendation.

## Result
Plan only, no code changed. Files: `docs/specs/start-order-3-tiles.md` (new), `docs/BOARD.md` (card WEB-039), `docs/DECISIONS.md` (D-002 to D-005), `docs/STATUS.md`.
Checked: read `lib/pricing.ts` and `IntakeForm.tsx`; one quick competitor search (Square calls it "Online booking website" + "Automated appointment reminders and confirmations"; Vagaro/Booksy are generic). Lint/tests not run (docs only).
Recommendation: tiles = Website $500/$50 · Online Booking ("clients book online and get text reminders") $1,000/$130 · AI receptionist with texts always included, priced $1,500/$400 (D-002). Tapping a tile expands below with a style picker ("Clean & fast" vs "Eye-catching" +$10/mo), what's included and demo links.
Left: owner answers D-002 to D-005, then build steps in the spec. Notion sync skipped: not done this run.
