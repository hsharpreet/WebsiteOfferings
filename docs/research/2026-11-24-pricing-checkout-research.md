# Pricing table, checkout length, and Retell concurrency

Checked 24 Nov 2026 on vendor pages. Research only. "Unverified" means it was not read on that vendor's page.

## 1. Comparison tables

1. **Google One** ([plans](https://one.google.com/about/plans), [Canada](https://one.google.com/intl/fr-CA_ca/about/)). Country once, prices as /mo, Monthly/Annual ("Save up to 16%"), a Recommended badge, checks, then a matrix. Canada AI: "Cancel at any time"; Pro is "Recommended for growth" ([page](https://one.google.com/intl/en_ca/about/lp/midfunnel-cr/)).
2. **Squarespace** ([pricing](https://www.squarespace.com/pricing)). Four columns. Core is "Recommended". Monthly price struck beside annual (US: $39/mo beside $29/mo). Cells say Included or Not included. "We make it simple to start—and stop—your plan at any time." Their Canada list puts CA$ on every price ([list](https://www.squarespace.com/pricing.txt)).
3. **Square Appointments, Canada** ([pricing](https://squareup.com/ca/en/appointments/pricing)). Free $0, Plus $35, Premium $85. Labels on the left, Included in the cells. US page: Plus is "Best value" ([US](https://squareup.com/us/en/appointments/pricing)). Phone layout unverified.
4. **Jobber** ([pricing](https://www.getjobber.com/pricing/)). "The Connect plan is our most popular plan" ([help](https://help.getjobber.com/en/articles/the-connect-plan/), 18 Nov 2026). Team size, three ways to pay, prices in USD. Blog dollar figures unverified.
**Ours.** Labels left, three columns with a gap, summary on the right. Struck regular price, then CHRISTMAS ("60% off, 12 months up front"). Rows: Setup, Monthly, Texts, AI minutes, packs ($5/100 texts, $29/100 minutes, never discounted). Cells: ✓, ✗, or a number. "Most shops" on the middle column only if fair. At 380 px, one plan at a time and the summary below. Currency top right. Refund line under the table.

## 2. Currency

A bare $ can be USD. A .ca address does not settle it ([Competition Bureau](https://www.canada.ca/en/competition-bureau/news/2017/07/mind_the_is_thatpriceincanadianoramericandollars.html)). The Translation Bureau uses Can$ in ordinary English, and CAD with a space (no extra $) in finance. It does not recommend C$ ([Writing Tips](https://www.btb.termiumplus.gc.ca/tpv2guides/guides/wrtps/index-eng.html?lang=eng&lettr=indx_catlog_c&page=9Rl-N63dyxbA.html)).

Say it once, top right and on the summary: "All prices in Canadian dollars (CAD)." Cells: $500 and $50/mo. French: « Tous les prix sont en dollars canadiens (CAD). » and 500 $. Repeat that sentence above Pay. Stripe is a new screen.

## 3. Refund wording

On a yearly plan, "cancel anytime" usually stops the next renewal. Unused months are rarely returned.

- Squarespace: start and stop any time ([FAQ](https://www.squarespace.com/pricing)).
- Google One Canada: "Cancel at any time" ([page](https://one.google.com/intl/en_ca/about/lp/midfunnel-cr/)).
- Webflow (Sept 2026): full refund in 14 days, then access to period end ([policy](https://help.webflow.com/hc/en-us/articles/40102090399635-Webflow-Refund-Policy)). Notion: full refund in 30 days on annual, not a prorate ([refunds](https://www.notion.com/help/refunds)). Workspace prorates leftover credit, not a fixed annual term ([help](https://support.google.com/a/answer/1231347)).

We do return unused days, so say so in the same line:

1. "No lock-in. Cancel any day. Full refund in the first 7 days, including setup. After that we refund the days you have not used. Setup stays."
2. "Pay the year up front and save 60%. Leave any time. We refund the unused days. Setup comes back only in the first 7 days."
3. "Cancel anytime. First 7 days: everything back. After that you pay up to the cancel day, and we return the rest of the prepaid year."

Use (1) under the table. Add: "The code does not apply to text or minute packs."

## 4. Shorter checkout

Five steps today: you, plan, business type, details, pay.

Shopify: email and password, skip the card and the questions; the plan waits until the trial ends ([setup](https://help.shopify.com/en/manual/intro-to-shopify/initial-setup)). Squarespace: 14-day trial, then plan and card ([start](https://support.squarespace.com/hc/en-us/articles/206756327-Getting-started-with-your-Squarespace-website)). Wix: free build, then plan, cycle, card ([upgrade](https://support.wix.com/en/article/wix-stores-upgrading-your-sites-plan)). Jobber: 14-day trial, then plan and card; company details after ([subscribe](https://help.getjobber.com/hc/en-us/articles/14537623807127-How-to-Subscribe), [first steps](https://help.getjobber.com/hc/en-us/articles/360042653674-First-Steps-Basic-Account-Set-Up)).

They defer the card because the customer builds the product. Harry builds after payment. **Fewest steps: plan, contact, pay.** Contact is name, phone, email and business name. Type, services, hours, address and team stay on the post-pay form. Do not change /request now.

## 5. Retell concurrency

The cap is **per workspace**. Not per account, per agent, or per number.

[Docs](https://docs.retellai.com/deploy/concurrency): "Concurrency limits apply per workspace, not per account." Pay-as-you-go workspaces get "20 concurrent calls by default." "Each agent can handle an unlimited number of calls, as long as total concurrency stays within your quota." Burst is "$0.10/min" on the whole call. Inbound calls over the cap wait about 40 seconds, then a fallback number, or the call ends.

[Pricing](https://www.retellai.com/pricing): "Free for first 20 concurrency (active calls)", then "$8.00/Concurrency/month". FAQ: "Every account includes 20 concurrent calls for free" and "$8 per concurrent call per month. Add or remove anytime." The FAQ says account. The docs say workspace. Follow the docs. Added slots are billed monthly and prorated mid-cycle ([billing](https://docs.retellai.com/accounts/billing)).

[Workspaces](https://docs.retellai.com/accounts/workspace): an agency should "create one workspace per client". A product that resells Retell should "keep all Retell resources in a single workspace". There is no API to create a workspace.

**For us.** One workspace shares 20 across every shop. Not 5 per shop, and not 20 per number. Say **5 calls at once per business** on the pricing page only, and enforce it ourselves (app check unverified). Four shops at 5 fill the free 20. More is $8 a month per slot, or burst at $0.10/min for the whole call. A workspace per shop isolates 20, with a card and hand setup. First customers: one workspace, our cap of 5. Do not advertise 20.

## Recommendations

1. Build the table in §1. Badge the middle plan only if "Most shops" is fair.
2. One CAD sentence. A plain $ in every cell.
3. Refund line (1) under the table, plus the pack line.
4. Later checkout is plan, contact, pay. Not this pass.
5. Say "5 calls at once" once. The pool is 20 per workspace, at $8 per extra call a month.
