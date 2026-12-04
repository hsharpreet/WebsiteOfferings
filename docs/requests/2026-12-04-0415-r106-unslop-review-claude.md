# r106 unslop UI review of bookfront.ca (review only)
- From: owner via Telegram 2026-12-04 04:06 UTC (Tg 1360): "There is a guy on X talking about how to remove slop ... he created a skill for it ... Heydamir/unslop. Could you temporarily install this and let me know if we can run the graphics for our website bookfront as well as the HQ dashboard and get its opinion as well as any feedback on how to improve the overall UI?"
- Skill (downloaded by HQ, read-only copy, CC BY 4.0, credit Damir Sokolovsky @heydamir): `C:\Users\Harpreet\Coding\_HQ\tools\unslop\skills\unslop\SKILL.md` + its `references/` and `scripts/`. Read SKILL.md fully and follow its steps 1–3 (Look, Audit, Decide).
## Target
Live site https://bookfront.ca: Home, /pricing, /ai-receptionist, /demos (light and dark themes). Keep the brand (ink/brass, current fonts) unless the skill finds it is itself slop; say so if it does.
## Do (REVIEW ONLY — no changes to the real app code)
1. Screenshot the screens at 390 px and 1440 px (use the skill's `scripts/snapshot.mjs` or Playwright with installed Chrome).
2. Audit with `references/signs.md`: every sign, one line each, with where it lives (file/component).
3. Give the skill's verdict: how much to change, the direction, the "one bright element" idea, and the top 10 fixes ranked by impact vs effort.
4. Optional: one redesigned static mock of the most important screen in `docs/reviews/unslop/` (HTML + screenshot), clearly a proposal.
5. Write `docs/reviews/2026-12-04-unslop.md`. Plain language, short. Keep the credit line.
No deploy, no edits outside docs/reviews/. `## Result` here with a 5-line summary.
