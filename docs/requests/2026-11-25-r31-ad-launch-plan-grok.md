# Run 31 (Grok, research only): first ad launch plan for the 9:16 ad: where, who, how much

- From: owner, 2026-11-25. Docs only, no code.

## Owner's words (for the record)
> I believe you have given me instructions on how to set up this ad: if there is any particular audience that I need to target first, how much budget I should keep for the first time, and which social media I should use. So let's see if that's available; otherwise, we will put Anti-Gravity or Rock to do the research and help us build that file with instructions.

## What HQ understood
HQ checked: no launch plan exists yet. The ad is ready: `media/ad-vertical/renders/ad-9x16.mp4` (1080×1920, 22 s, "2 calls at once"). Bookfront sells websites + online booking + an AI phone receptionist to small appointment businesses (barbers, salons, nail, spa, pet groomers, trades) in Alberta first (Calgary/Chestermere area), Canada. Prices come from `lib/pricing.ts`; the CHRISTMAS promo runs to Dec 31.

Write a step-by-step first-campaign plan the owner can follow alone:
1. **Which platform first** (Meta: Instagram Reels + Facebook, TikTok, YouTube Shorts) for reaching small-business **owners** in Alberta, and why. Pick one to start, one to add later.
2. **Audience:** location radius, age, interests / job titles / "small business owner" targeting that actually exists in the ad tool today; size of audience; what to exclude.
3. **Budget:** a small test budget (e.g. CAD per day and total for 7–14 days), how to split it, when to stop or scale, and what results are good (cost per click, cost per lead) for this kind of B2B local offer. Sources.
4. **Goal and landing page:** which campaign objective, where the ad sends people (bookfront.ca, /demo-shop, or the 855 number for the AI to answer), and the tracking needed (Meta pixel / UTM tags). If the site needs a pixel or UTM handling, list it as a follow-up card, don't build it.
5. **Account setup steps** (Business Manager / TikTok Ads account, payment, verification) in short numbered steps, with links to the official help pages.
6. **Captions, headline and call-to-action text**, 2 variants, in English (FR/ES versions optional, marked as such). Follow the rules below.
7. **Rules and risks:** Canadian ad rules that matter (promo end date shown, no false claims, CASL if collecting leads), and platform ad policies for "AI" claims.

Rules from `docs/media/AD-RULES.md` (pasted from the owner's standing rules): vertical 9:16 only, 15–30 s, fast TikTok/Reels style. No "20 calls" or "5 calls"; it is "2 calls at once". No plan prices typed by hand.

## Output
`docs/media/ad-launch-plan.md`: a "Do this first" box at the top (≤10 steps), then details and sources. Plain words, short. Add a `[media]` card `WEB-075 Launch the 9:16 ad (plan: docs/media/ad-launch-plan.md)` to Backlog.

## Hard rules
- Docs only. No ad accounts created, no spend. Don't deploy. Never print secrets.

## Done means
- [x] One platform recommended with reasons; budget in CAD with stop/scale rules; audience settings that exist in the tool today.
- [x] Official sources linked.

## Result

- **What changed (docs only, no app code, no ad account, no spend):**
  - Added `docs/media/ad-launch-plan.md`. Do-this-first box is 10 steps. Meta first (Instagram Reels + Facebook Reels). TikTok second, after this test. YouTube Shorts third. Audience controls that Meta's help pages still list: Calgary and Chestermere, minimum age 25, English, and age 25–64 only after "further limit the reach". Interests are a suggestion; interest exclusions are gone (31 March 2025). Budget $20 CAD/day, campaign cap $280, 14 days, stop/scale table in the file. Button goes to bookfront.ca with UTMs. Caption A has no price. Caption B (60% off, ends 31 December 2026) is optional and only if WEB-030 will actually stop the code.
  - Backlog: `WEB-077 [media] Launch the 9:16 ad`. The request said WEB-075; that number is already the Done VoIP research card from run 30. WEB-076 is named on the parallel brand-kit request, so this card is WEB-077.
  - Backlog follow-up: `WEB-078` Meta pixel behind the existing cookie banner. Not built. Landing page views stay greyed out until it exists, so the first campaign uses link clicks if that is the only choice.
  - Updated `docs/STATUS.md` (run 31 and the Next step line).
- **How it was checked:**
  - Official pages linked in the plan: Meta learning phase, audience controls, detailed-targeting exclusions, business portfolio, ad account, currencies, verification, Advertising Standards; TikTok account setup and policies; Google Shorts specs and misrepresentation; Competition Bureau misleading representations and ordinary selling price; CRTC CASL; Alberta PIPA.
  - Confirmed the site has GA4 (`G-EPWLW6BHQG` in `lib/analytics.ts`) gated by the consent banner, and no Meta pixel in the repo.
  - Confirmed the ad brief still says 2 calls at once (`media/ad-vertical/BRIEF.md`).
  - Lint 0 errors, typecheck clean, 377/377 tests. No application files were changed. Notion sync skipped: Notion is not signed in.
- **What's left:**
  - Owner follows the Do-this-first box in `docs/media/ad-launch-plan.md` when he wants to spend. Cap the card charge at about $300 CAD including GST.
  - Use caption A. Use caption B only if the CHRISTMAS code will stop on 31 December 2026.
  - WEB-078 (pixel) is a later build. HQ deploy of the Review cards is unchanged.

Append `## Result`.
