# M1 daily media, day 1: QA report (2026-12-04)

**Verdict: not passed yet.** Prices match `lib/pricing.ts`; disclosure, crop and French defects remain. Nothing was rebuilt, posted or changed apart from this file.

| Criterion | Check (manual) | Result |
|---|---|---|
| Video 1080x1920, 10-20 s, H.264 + AAC, 30 fps | `notes.md` ffprobe block: 1080x1920, 17.8 s, h264/yuv420p, aac, 30/1 | ✅ from notes only |
| Images 1080x1350 and 1080x1920 | `notes.md` sizes; both open and look right | ✅ not independently probed |
| Hook visible on frame 0 | `frames/start.jpg` | ✅ |
| Safe zones (top 250, bottom 400, right edge) | 4 video frames + story by eye | ✅ |
| Readable, nothing cut off | story image, `frames/mid.jpg` | ❌ defects 2, 5, 6 |
| Prices and offer facts match `lib/pricing.ts` | caption + queue topics 1-7 | ✅ figures; ❌ omissions (defects 1, 4) |
| French accurate and Canadian | caption + queue | ❌ defect 3 |
| Request has `## Result` | request file | ❌ defect 9 |

## Commands
- `ffprobe` on the video and both images: **denied** (needs approval, unattended run). Not retried.
- Lint, typecheck, tests, `daily-set.mjs --check`: **not run** (would need approval). No TS was reported touched.
- Not seen: video 3.2-7.6 s and the "60% OFF" scene (9.8-12.0 s), audio, topics 2-7 layouts (not built).

## Defects, most severe first
To reproduce, open the file at the line given. Queue = `docs/media/daily-queue.md`.

1. **Day 1 promo price lacks setup fee and later price.** Queue 36-45, `caption.txt:1`. Actual: "from $20/mo" / "$52/mo" with no setup amount and no regular price after year one. Expected: "plus setup (today $440 / $1,024); regular $50 / $130 a month after year one" in fine print and caption. Add `{bookingToday}`, `{bookingSetupPromo}`.
2. **Story image crop.** Queue 44, `daily-set.mjs:37`. "15 min" is sliced at the bottom; the "Demo site... samples" label is cropped away, leaving sample prices ($52, $20) beside "$52/mo". Fix: use the `shop` screen, or change the crop and label it a demo.
3. **French money format.** `daily-set.mjs:60-61`, queue 71 and 146 render "$52 par mois" / "$20 par mois". Expected "52 $" / "20 $". Add fr-CA price names.
4. **Topics 2-5 omit setup.** Queue 64-70, 89-95, 114-120: no setup amount (AI: $800 at 60% off, $2,960 today). FR lines at 71, 146 also omit first 100, end date and regular price; 96 and 121 give no offer terms (96 gives no price).
5. **Details scene too fast.** `daily-set.mjs:187` (3.0 s): two price lines, code (visible about 1.9 s) and about 30 words of 32 px fine print. Lengthen to 4.5-5 s (total stays under 20 s) or shorten the text.
6. **Cut heading in video beat 3.** `frames/mid.jpg` (8.9 s): "ready to try" is half cut at the top of the phone screen. `daily-set.mjs:32,244`: reduce pan travel or scroll target.
7. **Topic 3 visuals.** The `ai` screen (`daily-set.mjs:39`) shows the comparison table containing "Always on" (`lib/i18n/pages.ts:184`), against queue rule line 18. Queue 86 shows the web booking sheet as the AI "Books, reschedules, cancels". Check the rendered frames before release.
8. **Minor wording.** Queue 41: "7-day refund" should say "7-day full refund". Queue 171: use "100 minutes d’IA" and "suivant la commande". Queue 96: comma before "{calls} appels" reads badly; use "jusqu’à {calls} appels à la fois".
9. **Request file has no `## Result`** section with file paths.

## Note for the lead
`components/portal/HomeView.tsx:36-39` passes the CHRISTMAS50 price to the Home teaser ($25/mo), while `CLAUDE.md` and these ads say $20/mo. Confirm what live Home shows so the ad and landing page agree.

## Checked and correct
$20 / $52 / $180 promo monthly; $50 / $130 / $450 regular; setup $500, $200 promo; $440 today (website); 60% prepaid and 50% monthly codes; first 100; ends 31 Dec 2026; 7 days, 100 texts / 100 AI minutes; 500 texts; AI 2 calls at once; booking and reminders not sold on the website-only plan; day 1 French line.
