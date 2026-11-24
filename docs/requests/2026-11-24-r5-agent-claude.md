# Run 5 (Claude): WEB-054, update Bookfront's own AI receptionist with the new pricing
Only if WEB-049/050 are done (check `lib/pricing.ts` and the board). Otherwise stop and say so.

Update the Bookfront agent's prompt and knowledge (`docs/retell-bookfront-agent.md` and any prompt files in the repo) to match `lib/pricing.ts` exactly:
- the three plans with setup and monthly prices, and "Custom AI Receptionist" naming;
- CHRISTMAS 60% off when paying 12 months up front;
- packs: $5 per 100 texts, $29 per 100 minutes, no coupon on packs;
- full refund within 7 days, then cancel anytime with a prorated refund (setup kept);
- 5 calls at once per business;
- premium and custom: "custom pricing, we'll quote".

Prepare the change only: **do not publish to Retell** (HQ publishes with the owner). In the Result, list what changed and the exact text to paste or publish.

## Result
WEB-049/050 are done (board + `lib/pricing.ts`), so WEB-054 went ahead. **Prepared only. Nothing was published to Retell.**

**Changed**
- `docs/retell-knowledge-base.md`: rewritten to match `lib/pricing.ts`. Three plans with setup and monthly prices and CHRISTMAS prepaid-year totals ($440 / $1,024 / $2,960 today), "Custom AI Receptionist" naming, packs ($5 per 100 texts, $29 per 100 minutes, no coupon), 7-day full refund then prorated cancel (setup kept), 5 calls at once per business, "custom pricing, we'll quote it" for premium AI, custom agents and animated design. Removed the old $149 pack, 35c/min overage, $49 premium pack and $10 animated price.
- `docs/retell-bookfront-agent.md`: new PRICES block in the system prompt (section 2, before FACTS), reworded LIMITS sentence, new pricing example dialogue, header note.

**Text to publish (HQ with the owner)**
1. Retell, Bookfront agent global prompt: paste the PRICES block from section 2 of `docs/retell-bookfront-agent.md`, and replace "Do not offer discounts or custom prices, and do not discuss" with the new LIMITS wording in the same section.
2. Replace the knowledge-base text source with the whole of `docs/retell-knowledge-base.md`. The live agent also holds the facts inline in its global prompt, so update those too.
3. Publish, then test price questions and a premium/custom question (test calls 1 and 8).

**Checked:** read against `lib/pricing.ts` and `lib/i18n/pricing-table.test.ts`. CHRISTMAS totals worked out by hand (40% of setup + 12 x 40% of monthly). Docs only; lint and tests not run.

**Left / owner to look at**
- The AI plan is quoted as $2,000 / $450 (includes phone bookings). The $1,500 / $400 split is not quoted. Confirm that is what you want said on calls.
- `docs/22-call-cheat-sheet.md` and `docs/06-pricing.md` still carry old numbers. Not touched (outside this request).
