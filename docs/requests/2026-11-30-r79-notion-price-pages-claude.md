# Run 79 (Claude): refresh the Notion price pages (Bookfront hub)
- From: daily Notion sync 2026-11-30 left "the Price sheet and pricing explainer pages in Notion are still out of date". D-021 is now answered (Booking only $500 + $80, internal only). The owner reads Notion, not markdown.
- Agent: claude (Notion MCP)

## Do
Use the notion-sync skill conventions. In the WebsiteOfferings Notion hub (https://www.notion.so/3ff25c2ad4f081a5881bd1cda667d140), rewrite the **Price sheet** and the **pricing explainer** pages from the live https://bookfront.ca/pricing, `lib/pricing.ts` and `docs/22-call-cheat-sheet.md` (today's versions): every plan, setup, monthly, CHRISTMAS price today, year 2, extra team member, packs, what's included, the 7-day refund / cancel-anytime terms, CHRISTMAS rules (ends Dec 31 or first 100 businesses). Add **Booking only** in its own block marked "On request — not on the website". Put "Last checked: 2026-11-30" at the top. Plain language, no code terms. No code changes.

## Result
