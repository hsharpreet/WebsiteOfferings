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
