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
