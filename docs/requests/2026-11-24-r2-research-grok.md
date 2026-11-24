# Run 2 (Grok): research only. WEB-048 + WEB-053 + Retell concurrency

## Context (HQ's clean brief; the owner dictates, so don't rely on other notes)
Bookfront (bookfront.ca) sells to small Canadian businesses (barbers, salons, nail studios, dental, auto detailing):
1. Business Website: $500 setup + $50/mo
2. Business Website + Text Reminders (online booking): $1,000 + $130/mo
3. Custom AI Receptionist (answers calls, books, texts): $2,000 + $450/mo

Code CHRISTMAS = 60% off setup and monthly when paying 12 months up front. Full refund within 7 days; after that, cancel anytime with a prorated refund (setup kept). Packs: 100 texts $5, 100 AI minutes $29 (no discount). All prices CAD.
We are redesigning /pricing as a **3-column comparison table** (plan columns side by side with space between, like the Google One / Google AI plans pages) with an order summary on the right.

## Questions (write ONE file: `docs/research/2026-11-24-pricing-checkout-research.md`, under 900 words, with links)
1. **Comparison tables:** 4–6 good real examples of 3-plan comparison pricing pages (e.g. Google One, Google AI plans, Squarespace, Jobber, Square Appointments). Which patterns make them clear: column headers, a "most popular" highlight, row labels, ✓/✗, showing discounts (strikethrough), where the currency note sits, the mobile layout. End with a concrete recommendation for our table.
2. **Currency:** best practice for showing "CAD" once on a Canadian site without repeating it next to every price.
3. **Refund / no lock-in wording:** 2–3 short, clear ways companies say "pay yearly, cancel anytime, prorated refund".
4. **Shorter checkout (WEB-053):** today /request has 5 steps (you, plan, business type, details, pay). What do Squarespace, Wix, Shopify and Jobber do? Recommend the fewest steps for us (e.g. plan → contact → pay, with the rest collected after payment in onboarding). Recommendation only.
5. **Retell AI concurrency (the owner's top question; give it its own section):**
   - Is the concurrent-call limit (we believe 20) **per account/workspace**, or per agent or per phone number?
   - Exactly how is extra concurrency priced? For example: is it about $8/month **per extra simultaneous call (one slot)**, or per block of 20? Quote Retell's pricing page.
   - With, say, 20 business customers, each with its own agent: should we (a) keep one account and buy extra slots, (b) use **sub-accounts / workspaces** under one org (does Retell offer them, and does each get its own concurrency?), or (c) open separate accounts per customer? Give the pros, cons and monthly cost of each at 5, 20 and 50 customers.
   - Can concurrency be capped **per agent** (so we can promise "5 calls at once per business")?
   Use retellai.com docs, pricing and changelog pages, and quote them with links. Mark anything not found on Retell's own pages as "unverified".

## Rules
Research only: **no code or app file changes.** Mark anything you couldn't verify as "unverified". Append a `## Result` to this file listing the output path.

## Done means
The research file exists, answers all 5 questions with links, and ends with clear recommendations.

## Result

- Wrote `docs/research/2026-11-24-pricing-checkout-research.md`. No app or code files changed.
- Checked by reading vendor pages on 24 Nov 2026 (Google One, Squarespace, Square Appointments Canada, Jobber help, Shopify/Wix/Jobber setup help, Competition Bureau, Translation Bureau, Webflow, Notion, Google Workspace, Retell concurrency docs, pricing, and workspace docs). Blog dollar figures for Jobber, Square's phone layout, and whether our app enforces 5 calls are marked unverified.
- Board: WEB-048 and WEB-053 moved to Done. WEB-049 stays Ready and now points at the research file.
- Lint and tests not run (no code change). Not deployed.
- Left: WEB-049 builds the table. Checkout stays 5 steps until the owner asks to cut it to plan, contact, pay. Public line stays 5 calls at once per business. One Retell workspace shares 20; extra slots are $8 a month.
