# Consistency pass, 2026-11-24 (run 6)

Customer-facing copy was checked against `lib/pricing.ts`. Numbers in that file were not changed. Nothing was deployed. No Stripe prices were created or archived.

## Build fix

`pnpm build` failed because `cacheComponents` rejects `export const dynamic = "force-dynamic"`. Removed that line from:

- `app/api/sms/voipms/route.ts`
- `app/b/[code]/route.ts`

Both handlers read the request. The short-link route still sends `Cache-Control: no-store`.

## What was inconsistent, and what changed

| Finding | Where | Fix |
|---|---|---|
| AI page showed a dollar price ("from $180/mo") and a wage comparison | `AIReceptionistView.tsx`, `lib/i18n/pages.ts` | Page now says every price is on the pricing page. No dollar amount. |
| "Several calls at once" and "more calls at once" on the AI page | `lib/i18n/pages.ts` EN/FR/ES | Busy-times row no longer claims simultaneous calls. Custom tier says "a higher call limit". "5 calls at once" stays only in the pricing table, fed by `AI_RECEPTIONIST.simultaneousCalls`. |
| Live Google reviews sold as a priced extra ($25 / $10 with CHRISTMAS) | `PricingView.tsx`, offer terms EN/FR/ES | Row removed. Offer terms no longer list it as covered. The star-rating feature on a website stays. Constants `EXTRAS.liveReviews*` remain in `lib/pricing.ts` and are unused by the page. |
| Services page still said "the price lock" | `lib/i18n/pages.ts` EN/FR/ES | Removed. There is no price lock (ADR 0023). |
| Refund copy printed $0.35 a minute and $0.05 a text | Terms, Refund, offer-adjacent guarantee, order form (`legal.ts`, `pages.ts`, `intake.ts`) | Pages now say "less any use beyond 100 AI minutes or 100 texts" and do not print the unit rates. Rates remain `CANCEL.perMinute` (0.35) and `CANCEL.perText` (0.05) for a refund done by hand. |
| "AI receptionist" without "Custom" in English the customer or a caller sees | Pricing table buttons, welcome-email order line, `/leads` labels and playbook, Spanish home subline | Renamed to Custom AI Receptionist (FR Réceptionniste IA personnalisée, ES Recepcionista IA personalizada). |
| `/leads` price box quoted the $1,500 / $400 split and a separate phone-bookings add-on | `LeadsView.tsx` | AI alone is quoted as $2,000 / $450 (`AI_TILE`), CHRISTMAS today `$2,960`. With a website, the combined setups ($1,800 / $2,250) and the $360 website bundle rate, taken from `lib/pricing.ts`. |
| Dead portal copy still had $199, $99, $169, $42.50 and a nightly-reviews add-on | `lib/i18n/portal.ts` (not rendered) | Those dollar amounts and the add-on sentence are gone, so a later page cannot pick them up. |
| Cheat sheet and `docs/06` still quoted $1,500/$400, $0.35/min, 500 minutes for $149, $10 animated, and "a prepaid year isn't refunded" | `docs/22-call-cheat-sheet.md`, `docs/06-pricing.md` | Current prices are on top. Old tables are marked history. |
| `CLAUDE.md` business-model line was the old split | `CLAUDE.md` | One paragraph updated so the next session does not restore it. |

## Checked and left as they are

- **Order form and Stripe checkout** still itemise the AI setup and the phone-bookings setup. Those lines are how `computeQuote` fills the existing Stripe prices. The pricing table and the call sheet quote the combined tile. Changing the Stripe lines needs HQ and is out of this pass.
- **Home** still shows only "Websites from $20/mo" (`PRICING.basicMonthlyLaunch`).
- **Pack prices** ($5 / 100 texts, $29 / 100 minutes) appear on `/pricing`, in Terms, and on the order form. They come from `PACKS`.
- **Demo sites** still say "N Google reviews". That is the sample shop's own rating, not a Bookfront extra.
- **CSS** values such as `opacity: 0.35` are not prices.
- **Historical docs** (ADRs, old requests, the history section of `docs/06`) still contain old numbers, under a "do not quote" heading where this pass touched them.

## Phone-agent drafts (not published)

`docs/retell-knowledge-base.md` and `docs/retell-bookfront-agent.md` now match the call sheet: combined totals, no split monthly line, no per-minute refund rate, and 5 calls at once only if the caller asks. WEB-054 is still not uploaded to Retell.

## Verification

- `pnpm lint`: 0 errors. One existing warning, an `<img>` in `components/site/CarScrollScene.tsx`.
- `pnpm typecheck`: clean.
- `pnpm test`: 271 passed.
- `pnpm build`: succeeded (Next.js 16.4.6, Cache Components on). The `force-dynamic` error is gone. 45 routes generated.
- Browser, local production server only: home, `/pricing`, `/ai-receptionist`, `/refund`, `/terms`, `/about` and `/request?plan=ai` at 380 px and 1280 px. No horizontal overflow. Home shows only "from $20/mo" (French: "dès 20 $"). The AI page has no dollar sign. Refund and Terms name 100 minutes and 100 texts and do not print a unit rate. Contact shows 403-713-1007. The order form tile shows $2,000 and $450/mo (French 2 000 $ / 450 $) and CHRISTMAS $2,960; the lines under it still split $1,500 + $500 and $400/mo, which add up to the tile. The automated Playwright suite was not run.
- Not deployed. No Stripe change. `lib/pricing.ts` numbers unchanged.

## Owner should look at

The 7-day refund no longer prints $0.35 a minute or 5¢ a text. The rates are still in `lib/pricing.ts` (`CANCEL.perMinute` 0.35 and `CANCEL.perText` 0.05) if a refund is calculated by hand. Say if they should go back on the Terms and Refund pages.

The pricing table still says "200 included, +100 bonus with CHRISTMAS" (French and Spanish too). The code always includes 300 minutes (`includedMinutes`), and the AI page does not tie the bonus to the code. Left unchanged. Say if that bonus is only with CHRISTMAS.

The demo video (WEB-040) still says 20 calls at once. It was not re-rendered. A shop plan is 5, and only `/pricing` says so.
