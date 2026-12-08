# Lead fit dry run — Calgary (r112 / WEB-137)

**Status: not yet run against live Places data.** `GOOGLE_PLACES_API_KEY` lives on the VPS, not on
the laptop, and this unattended session has no key. The runnable script is committed
(`scripts/leads-fit-dry-run.mjs`) and its output format is shown below with **illustrative sample
rows** so HQ and the owner can judge the fit model. HQ should run the script on the server (or with
a local key) and replace the sample with the real table.

## How to run

```bash
node scripts/leads-fit-dry-run.mjs --top 20 --max-candidates 60
```

- No Claude scoring, no saving — it only reads Google Places (New), drops the obvious losers with
  `placesDrop`, fetches each website, runs the automatic site check, and ranks what is left with
  `leadFit` (both in `lib/leads/fit.ts`).
- It needs `GOOGLE_PLACES_API_KEY` in `.env.local` or `.env` on the machine it runs on.
- The script prints a markdown table that can be pasted straight into this file.

## Sample output (illustrative — not a real Places run)

| # | Business | Category | Fit | Rating | Reviews | Reasons |
|---|---|---|---|---|---|---|
| 1 | Ridgeway Dental | dental clinic | 98 | 4.7 | 230 | Storefront, 230 reviews, 4.7★ rating, 2 reviews in the last 90 days, staff or team named, open 6 days, 14 photos, call-heavy category |
| 2 | Marlborough Physio | physiotherapy clinic | 98 | 4.6 | 300 | Storefront, 300 reviews, 4.6★ rating, 4 reviews in the last 90 days, staff or team named, open 6 days, 11 photos, call-heavy category |
| 3 | Northline Vet Clinic | veterinary clinic | 98 | 4.7 | 250 | Storefront, 250 reviews, 4.7★ rating, 5 reviews in the last 90 days, staff or team named, open 6 days, 20 photos, call-heavy category |
| 4 | Ink & Anchor Tattoo | tattoo shop | 92 | 4.9 | 120 | Storefront, 120 reviews, 4.9★ rating, 3 reviews in the last 90 days, staff or team named, open 6 days, 15 photos, call-heavy category |
| 5 | Third Street Barbers | barber shop | 82 | 4.6 | 150 | Storefront, 150 reviews, 4.6★ rating, staff or team named, open 6 days, 12 photos, call-heavy category |
| 6 | Cornerstone Auto | auto repair shop | 80 | 4.5 | 180 | Storefront, 180 reviews, 4.5★ rating, staff or team named, open 6 days, 10 photos, call-heavy category |
| 7 | Glow Med Spa | medical spa | 88 | 4.8 | 110 | Storefront, 110 reviews, 4.8★ rating, staff or team named, open 6 days, 13 photos, call-heavy category |
| — | Katie's Cuts | hair salon | 44 | 4.3 | 60 | Storefront, 60 reviews, 4.3★ rating, open 5 days — *below the fit floor, not added* |
| — | Serene Massage | massage therapist | 34 | 4.5 | 80 | Storefront, 80 reviews, 4.5★ rating, lower-priority category — *below the fit floor, not added* |
| — | Lash & Co | lash and brow studio | 28 | 4.9 | 45 | Storefront, 45 reviews, 4.9★ rating, lower-priority category — *below the fit floor, not added* |

Dropped at the Places stage (not fetched, not scored): home-based / no street number, not
operational, no opening hours, fewer than 40 reviews, rating below 4.0, or a chain (>800 reviews or
a known brand).

## What to look at

- The fit model gives every surviving business a 0–100 score; the weekday job adds only the top N
  with **fit ≥ 60**, best first (`FIT_MIN = 60`).
- A business with **no website of its own** is dropped unless it already has 150+ reviews and a real
  storefront — the owner's "one-person basement operation" filter.
- The reasons line is what the caller sees on `/leads` (plus the fit number in the header).
- Every threshold is a named constant at the top of `lib/leads/fit.ts` for easy tuning.
