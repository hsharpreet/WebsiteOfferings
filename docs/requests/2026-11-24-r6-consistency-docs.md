# Run 6: final consistency and documentation pass (after runs 1–5)

## Context (HQ's clean brief)
Today (2026-11-24) the site changed a lot: "Custom AI Receptionist" naming, a new /pricing comparison table (the only page with prices; Home says "Websites from $20/mo"), packs of 100 texts $5 / 100 minutes $29 (no coupon on packs), CHRISTMAS 60% off setup + monthly with 12 months up front, full refund within 7 days then cancel anytime with a prorated refund (setup kept), "5 calls at once per business" stated only on /pricing, phone 403-713-1007 on Contact us, a contact form that sends directly, and a simplified /request.
The owner's goal: **everything reads consistently**. No two pages describe the same thing differently, and nothing is left from the old pricing.

## Do
0. **Build fix first (found by HQ during the test deploy):** `pnpm build` fails because `app/api/sms/voipms/route.ts` and `app/b/[code]/route.ts` export `dynamic = "force-dynamic"`, which `cacheComponents` rejects. Remove both lines (HQ already patched the test-site copy the same way). From now on, **run `pnpm build`** as part of verification; lint, tsc and tests did not catch this.
1. Crawl every customer-facing page and string (EN/FR/ES: `app/**`, `components/**`, `lib/i18n/**`, Terms, Privacy, /messaging, /support, /demos, emails in `lib/customer-emails.ts`, sms templates) and list every conflict: old prices ($1,500/$400, $360, $1,250, $1,800, $2,250, 500 minutes for $149, $0.35/min, $10/mo animated), "AI receptionist" without "Custom", "20 calls", "prepaid year runs to its end", prices outside /pricing and the Home "from $20/mo" line, Google/live reviews extras.
2. Fix them in the code so `lib/pricing.ts` is the single source. Don't change any numbers in `lib/pricing.ts` itself.
3. Update the docs: `docs/06-pricing.md` (current prices on top), `docs/22-call-cheat-sheet.md`, `docs/STATUS.md` (what changed today and what's next), and the board.
4. Write the list of findings and fixes to `docs/reports/2026-11-24-consistency.md`.
Lint, typecheck, tests. Don't deploy; no Stripe. Append a `## Result` to this file.

## Done means
A search for each old price and phrase above finds nothing customer-facing; tests pass; the report lists what was fixed.

## Result

Consistency pass is done. `lib/pricing.ts` numbers were not changed. Nothing was deployed. No Stripe change.

Files: `app/api/sms/voipms/route.ts`, `app/b/[code]/route.ts` (removed `dynamic = "force-dynamic"`), `components/portal/AIReceptionistView.tsx`, `components/portal/PricingView.tsx`, `components/leads/LeadsView.tsx`, `lib/i18n/pages.ts`, `lib/i18n/pricing-table.ts`, `lib/i18n/legal.ts`, `lib/i18n/intake.ts`, `lib/i18n/portal.ts`, `lib/i18n/prices-copy.test.ts`, `lib/signup-notify.ts`, `lib/signup-notify.test.ts`, `lib/leads/offer.ts`, `lib/leads/playbook.ts`, `lib/leads/judge.ts`, `docs/06-pricing.md`, `docs/22-call-cheat-sheet.md`, `docs/retell-knowledge-base.md`, `docs/retell-bookfront-agent.md`, `docs/STATUS.md`, `docs/BOARD.md`, `CLAUDE.md`, `docs/reports/2026-11-24-consistency.md`.

Checked: `pnpm lint` (0 errors, one existing `<img>` warning), `pnpm typecheck` clean, `pnpm test` 271 passed, `pnpm build` succeeded. Browser on a local production server at 380 px and 1280 px: home, pricing, AI page, refund, terms, contact, and the AI order step. The automated Playwright suite was not run.

Left: owner to say if the $0.35 / $0.05 refund rates should be printed again, and if the 100-minute bonus is only with CHRISTMAS. Order form still itemises the AI split so current Stripe prices match. WEB-054 drafts updated, not published. D-008, review cards, Stripe with HQ, and WEB-018 remain. Demo video still says 20 calls.
