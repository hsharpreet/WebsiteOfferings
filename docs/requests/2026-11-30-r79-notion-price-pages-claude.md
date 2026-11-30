# Run 79 (Claude): refresh the Notion price pages (Bookfront hub)
- From: daily Notion sync 2026-11-30 left "the Price sheet and pricing explainer pages in Notion are still out of date". D-021 is now answered (Booking only $500 + $80, internal only). The owner reads Notion, not markdown.
- Agent: claude (Notion MCP)

## Do
Use the notion-sync skill conventions. In the WebsiteOfferings Notion hub (https://www.notion.so/3ff25c2ad4f081a5881bd1cda667d140), rewrite the **Price sheet** and the **pricing explainer** pages from the live https://bookfront.ca/pricing, `lib/pricing.ts` and `docs/22-call-cheat-sheet.md` (today's versions): every plan, setup, monthly, CHRISTMAS price today, year 2, extra team member, packs, what's included, the 7-day refund / cancel-anytime terms, CHRISTMAS rules (ends Dec 31 or first 100 businesses). Add **Booking only** in its own block marked "On request — not on the website". Put "Last checked: 2026-11-30" at the top. Plain language, no code terms. No code changes.

## Result

Rewrote two Notion pages (no repo code changed):
- Price sheet for calls: now "last checked 30 November 2026". Has all 3 public plans, 2 combos, extra team member, what's included, packs, extras, 7-day refund and cancel-anytime terms, CHRISTMAS rules (ends 31 Dec 2026 or first 100 businesses), and a separate "Booking only: On request, not on the website" block.
- How Bookfront pricing works: year 1 and year 2: same update, with year-1 and year-2 totals for every plan.
- Hub page: the two "out of date" notes now say current.

Checked against bookfront.ca/pricing (read live), `lib/pricing.ts` and `docs/22-call-cheat-sheet.md`. Year-1 and year-2 totals were worked out by hand from those prices. No lint or tests run (docs only).

Left: the live site may still say 5 calls at once while the repo says 2; the pages say 2. The leads dashboard and product document pages in Notion are still old. A shell command (STATUS.md edit via python) was denied; STATUS.md was edited with the edit tool instead.

**HQ review (2026-11-30): PASS.** Checked the flagged "5 calls at once": live /pricing says "2 calls at once", same as code + Notion. Leads dashboard / product Notion pages still old → next Notion sync.
