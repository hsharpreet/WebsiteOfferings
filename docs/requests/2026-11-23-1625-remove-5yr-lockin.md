# Remove the 5-year lock-in from website pricing
- From: owner via Telegram, 2026-11-23 16:25

> Are you online and are you working on any task? If not, then can we get started on website offering? It's a book front project. You will find all the information in that folder. Inside there is a subfolder called docs. And also it's connected with Notion, so make sure that the information is up to date everywhere once you're done. Also the code is checked in at the end of the update.
>
> The first thing we need to do is we need to remove the five year lock-in from our website pricing. Because we have changed the pricing, first year 60% discount followed by a 30% for the next year, then there's no point of having a five year lock-in because the first two years already have a variance of pricing.

## What to do
- Remove every mention of the 5-year lock-in from the site's pricing (pricing page, plan cards, FAQs, terms/legal copy, metadata, emails/templates, tests) and from project docs.
- Pricing should read: year 1 at 60% off, year 2 at 30% off, then standard price. Keep wording consistent everywhere.
- Run lint, typecheck and tests; fix anything that breaks.
- Update docs/STATUS.md (and BOARD.md if a card covers this).
- Use the notion-sync skill to bring the Notion hub up to date: https://www.notion.so/3ff25c2ad4f081a5881bd1cda667d140
- Make sure all changes are committed (and pushed if a remote exists).

## Result
- **Changed:** `lib/pricing.ts` (priceLockYears removed), `lib/i18n/{pages,legal,intake,portal}.ts` (EN/FR/ES), `components/portal/PricingView.tsx`, `components/intake/IntakeForm.tsx`, `components/leads/LeadsView.tsx`, `lib/leads/playbook.ts`, `app/pricing/page.tsx`; docs 06, 22, retell KB, ADR 0018/0022 notes, new ADR 0023, STATUS.
- **Wording:** pricing card "Your price, year by year": year 1 60% off, year 2 30% off (renew up front), then regular; no minimum term, 30 days' notice of price changes.
- **Choices made:** replaced the lock card/bonus with year-by-year copy rather than deleting the slots; kept BOARD history line as is.
- **Checked:** `npm run lint` (0 errors), `tsc --noEmit` clean, `npm test` 223/223 passed. pnpm not installed here, used npm.
- **Left:** deploy to bookfront.ca; Retell phone prompt/KB needs Harry to publish; Terms change not lawyer-read.
