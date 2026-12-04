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

## Result

1. Verdict: light slop, so polish, not redesign. Ink, brass and the fonts stay; light-theme raspberry, outlines on everything and drifting backgrounds dilute them.
2. Biggest problems: the phone cookie banner hides "Start my order"; the phone header is three rows; /pricing discount labels confuse; a Google "G" sits on "Year 2 is 30% off".
3. The live site still says "every call" / "never miss a call"; this branch (WEB-125) already fixes that. Not deployed.
4. Delivered: `docs/reviews/2026-12-04-unslop.md` (audit, direction, top 10) and a proposal mock of the Home first screen in `docs/reviews/unslop/`.
5. Left: owner picks fixes (D-027). HQ dashboard not reviewed (not in this request's target).

**Files:** new in `docs/reviews/` (report, `unslop/` shots, `metrics.json`, `capture.mjs`, mock HTML and PNGs, `mock-render.mjs`). Bookkeeping as the run instructions asked: `docs/BOARD.md` (WEB-128), `docs/STATUS.md`, `docs/DECISIONS.md` (D-027), this file. Scratch image slices are in `test-results/` (git-ignored). No app code changed.

**Checked:** 16 live screens captured (4 pages × 390/1440 × light/dark), no sideways scroll; screenshots were sampled by eye, not every one. Mock rendered at both widths and themes with no sideways scroll. `npm run lint` clean, `npx tsc --noEmit` clean, `npm test` 951 passed (91 files).

**Notes:** the skill was not installed; HQ's read-only copy was followed. The Playwright browser tool was denied in this unattended run, and the skill's `snapshot.mjs` could not find the `playwright` package, so a small script using the project's `@playwright/test` and installed Chrome took the shots. A final `git status` and folder-size check was also denied. No subagents or qa-tester (review only, no app code).
