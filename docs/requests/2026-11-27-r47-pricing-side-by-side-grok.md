# Run 47 (Grok, docs only): side-by-side pricing table (regular vs CHRISTMAS), using the owner's real build hours, with a recommendation and comments per row

- From: owner in the terminal, 2026-11-26 20:20 (Calgary). HQ wrote this request.

## Owner's words (dictated, lightly cleaned)
> I told you to do the research based on two prices that we have: one before the discount and one after the discount, because things would change drastically with a 60% drop. So even if, for example, business with a booking is $130 per month, with 60% it comes out to $50 a month, right? And we are not charging anything additional other than the SMS volume. ... I like tables, I like the comparison table. I would love to see something side-by-side: comparison and then recommendation, and then some sort of comments. Then you can ask the [questions] in the same table.
>
> How much time would it take for us to build a website? ... a website would require at least between four and eight hours ... A booking system and a website would probably take up to 16 hours. The earliest could be eight hours ... A phone agent or AI receptionist ... up to three days/24h. ... as more clients come in, it's going to be reduced.

## Inputs
- Prices: `lib/pricing.ts` (the source of truth), the CHRISTMAS rules (60% off setup and monthly, prepaid 12 months, cap now 100 per D-013), and `EXTRAS`.
- Previous review: `docs/research/2026-11-26-pricing-review.md` and `founder/pricing-strategy*.md`.
- Decisions: `docs/DECISIONS.md` (D-012 to D-015 decided; D-016 open).
- Owner hours (use these, not the old 4/6/8 estimate):
  - Custom Website: **4–8 h**;
  - Website + Booking: **8–16 h**;
  - AI Receptionist: **up to 24 h**.
  Hours get shorter as the template matures (see r48).
- Running costs per client per month: hosting share, Twilio/VoIP.ms texts, Retell minutes and number, Cal.com, domain. Take them from existing research/docs and label each "Estimate" with its source. Read the server .env only for variable names, never values.

## Output: `docs/research/2026-11-27-pricing-side-by-side.md`
1. **Table 1: one row per plan.** The 3 plans, plus the AI receptionist add-on if it's sold separately. Columns:
   - Regular setup | CHRISTMAS setup (60% off);
   - Regular monthly | CHRISTMAS monthly;
   - Owner hours (low–high) | Effective $/hour on setup, regular vs CHRISTMAS;
   - Our monthly cost (Estimate) | Monthly margin, regular vs CHRISTMAS;
   - Year-1 total revenue, regular vs CHRISTMAS (prepaid year);
   - Recommendation | Comment | Question for the owner (a yes/no or A/B the owner can answer in one word).
2. **Table 2: "what the customer pays vs rivals"** (Website + Booking at regular and CHRISTMAS vs Vagaro/Booksy/Square + a separate website). Carry the open D-016 question in the last column.
3. **Table 3: capacity check.** With 100 CHRISTMAS spots and the owner's hours: how many builds per week are realistic for one person (assume ~20 h/week for builds; state the assumption), and how many spots can really be delivered by 31 Dec / by end of February.
4. A ≤6-line top box with the 3 most important findings. Plain words, no jargon. Numbers in CAD. Each number is marked as either from code or an Estimate.

Also produce the same tables as `docs/research/2026-11-27-pricing-side-by-side.csv` (one CSV with a `table` column) so HQ can publish them as a page.

## Hard rules
- Docs only, no code changes. Never print secrets. Don't change any decision, only ask.

## Done means
- [x] Each price matches `lib/pricing.ts` (cite the line numbers).
- [x] Fill in `## Result` below.

## Result

- **Changed (docs only):** `docs/research/2026-11-27-pricing-side-by-side.md`, `docs/research/2026-11-27-pricing-side-by-side.csv`, `docs/DECISIONS.md` (D-017 added under Open; D-012 to D-016 not edited), `docs/BOARD.md` (WEB-086 in Waiting on You), `docs/STATUS.md`.
- **Checked:** `computeQuote` in `lib/pricing.ts` on 2026-11-26. CHRISTMAS booking monthly is $52, year-1 cash $1,024. Website $20 and $440. AI tile $180 and $2,960. `PREPAID_YEAR` prints 440 / 1024 / 2960. Line numbers are in the research note. No app code was edited. Lint clean, typecheck clean, 474 tests passed. CSV has 22 data rows and 25 columns.
- **Left:** Owner answers D-016 (A/B/C on the $130 booking plan) and D-017 (A keep $52, or B make CHRISTMAS booking monthly $50). Other one-word questions sit in the tables (keep each plan, texts on the website + AI add-on, whether 24 h is on top of the website, whether 20 h a week is right). The comment above `PREPAID_YEAR.aiAlone` still describes $1,500 + $400; the value is the full $2,000 + $450 tile. Not fixed (docs only).
