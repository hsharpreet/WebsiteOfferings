# Run 44 (Claude, HIGH PRIORITY, docs only): pricing review with the founder plugin's pricing-strategy skill, at full price and with the CHRISTMAS discount

- From: owner via Telegram, 2026-11-26.

## Owner's words
> Claude-skill-founder/Commands Pricing Strategy There's this skill that's available on the GitHub, People are highly suggesting that to run it against your software as a service business to evaluate your products and see what kind of things you need to implement, like all sort of changes. My suggestion is there is no harm for us to install the skill and run it on our project to see our pricing. Our pricing has a normal price and a discounted price, so I don't know if we need to run it like twice on those prices and see if we are offering good prices or discounts or not. So could you please take that away as high priority?

## What HQ did / understood
- HQ installed the plugin `founder@emotix` (github.com/emotixco/claude-skills-founder, MIT). It's prompt-only, with no hooks or servers. The skill is `founder:pricing-strategy` (Skill tool). Use it.
- Bookfront sells **3 separate products**, not tiers of one product:
  1. Custom Website;
  2. Custom Website + Booking (text reminders);
  3. Custom AI Receptionist.
  Each has a setup fee, a monthly fee and usage add-ons (extra texts and minutes), for small appointment businesses in Alberta, Canada (barbers, salons, nail, spa, groomers, clinics, trades). Prices are in `lib/pricing.ts` and on `/pricing`. Read them from code; never guess.
- **Discount:** the CHRISTMAS code gives X% off setup + monthly when paying N months up front, until Dec 31 (see `lib/pricing.ts` / `lib/i18n/pricing-table.ts`). Refund rules are in `app/terms` / `lib/i18n/legal.ts`.

## Do
1. Run the skill **twice**:
   - **(A) regular prices** → save as `founder/pricing-strategy.md` (the skill's default);
   - **(B) the CHRISTMAS-discounted effective prices** (actual cash per month over the prepaid period, and the effective setup) → copy to `founder/pricing-strategy-christmas.md`.
   Use skill input that explains the product structure above. The skill's 3-tier section should judge **our 3 products** (are they priced right relative to each other? is the jump from 1 → 2 → 3 sensible?), not invent new SaaS tiers unless it argues clearly why.
2. Competitors: reuse sourced prices in `docs/research/` (e.g. the 2026-11-23 scan, if present). Re-check prices older than 30 days with links and dates. Include Canadian and Alberta options where possible: local web designers, Square Appointments, GoDaddy, Wix, Vagaro, Booksy, Fresha, and AI receptionist services (Smith.ai, Rosie, Goodcall or similar).
3. Unit economics: use our real costs where known (Twilio and VoIP.ms texts, Retell per minute, Hostinger VPS, Supabase, Resend, Stripe fees 2.9% + 30¢ in Canada, Cal.com). Mark each one as sourced or estimated.
4. Write `docs/research/2026-11-26-pricing-review.md`:
   - a top box (≤10 lines) answering "are our regular prices right?", "is the CHRISTMAS discount good, too deep, or too shallow?" and the 3 top changes;
   - then a table: product × (our price, discounted, competitor range, margin, verdict);
   - links to both founder files.
5. **Don't change prices or code.** For each recommended change, add a decision to `docs/DECISIONS.md` under `## Open` (the format at the top of that file), with options A/B/C and HQ's recommendation, for the owner.

## Hard rules
- Docs only (`founder/`, `docs/`). No price, code or Stripe changes. Never print secrets.
- Plain words. Every number has a source or is marked "Estimate:".

## Done means
- [x] Both skill runs are saved. The review doc has the top box and the table.
- [x] Open decisions are added for each recommended change.
- [x] `## Result` filled in below.

## Result
- **Changed (docs only):** `founder/pricing-strategy.md` (run A, regular), `founder/pricing-strategy-christmas.md` (run B, CHRISTMAS), `docs/research/2026-11-26-pricing-review.md` (top box, table, sources, costs), `docs/DECISIONS.md` (D-012 to D-016 under Open).
- **Verdict:** regular prices are mostly right; Booking ($130/mo) is the weak spot against $24 to $35 apps. CHRISTMAS is good for launch, too deep on setup, fine on monthly.
- **Choices made:** the skill ran twice by hand-applying its template (one Skill call, two outputs). Competitor prices from 2026-11-23/24 were reused (under 30 days); Alberta designers, Smith.ai, Retell and Wix were searched fresh. Wix and Smith.ai figures are third-party and marked as such. `founder/facts.md` not created (no founder-stated new facts).
- **Checked:** no code touched, so no lint, typecheck or tests were run. Bash was partly denied in this unattended session; files were written with the file tools.
- **Left:** owner answers D-012 to D-016. Harry's real build hours are the biggest unknown (all margins and setup verdicts depend on them). Vendor pages for Smith.ai, Rosie, Goodcall and CAD booking-app prices were not read directly.
