# Lead fit dry run — Calgary, AB

60 places found; 41 passed the Places drop rules.

| # | Business | Category | Fit | Rating | Reviews | Reasons |
|---|---|---|---|---|---|---|
| 1 | Mcknight Physiotherapy and Massage Clinic | physiotherapy clinic | 100 | 4.9 | 503 | Storefront, 503 reviews, 4.9★ rating, 4 reviews in the last 90 days, staff or team named, open 7 days, 10 photos, call-heavy category |
| 2 | Chiropractic Center For Health | chiropractor | 100 | 4.8 | 742 | Storefront, 742 reviews, 4.8★ rating, 3 reviews in the last 90 days, staff or team named, open 7 days, 10 photos, call-heavy category |
| 3 | Natural Way Chiropractic | chiropractor | 100 | 4.9 | 749 | Storefront, 749 reviews, 4.9★ rating, 3 reviews in the last 90 days, staff or team named, open 6 days, 10 photos, call-heavy category |
| 4 | NW Chiropractic and Massage | chiropractor | 100 | 5 | 457 | Storefront, 457 reviews, 5.0★ rating, 5 reviews in the last 90 days, staff or team named, open 6 days, 10 photos, call-heavy category |
| 5 | Life 'n Balance Wellness Centre | chiropractor | 100 | 4.9 | 740 | Storefront, 740 reviews, 4.9★ rating, 4 reviews in the last 90 days, staff or team named, open 6 days, 10 photos, call-heavy category |
| 6 | Chestermere Smiles Dental | dental clinic | 98 | 4.9 | 361 | Storefront, 361 reviews, 4.9★ rating, 4 reviews in the last 90 days, staff or team named, open 6 days, 10 photos, call-heavy category |
| 7 | ActiveCare Physiotherapy & Rehab | physiotherapy clinic | 98 | 5 | 312 | Storefront, 312 reviews, 5.0★ rating, 5 reviews in the last 90 days, staff or team named, open 7 days, 10 photos, call-heavy category |
| 8 | Monterey Park Physiotherapy | physiotherapy clinic | 98 | 4.9 | 292 | Storefront, 292 reviews, 4.9★ rating, 3 reviews in the last 90 days, staff or team named, open 7 days, 10 photos, call-heavy category |
| 9 | Revital Health Physio & Massage - Chestermere | physiotherapy clinic | 98 | 4.7 | 204 | Storefront, 204 reviews, 4.7★ rating, 5 reviews in the last 90 days, staff or team named, open 7 days, 10 photos, call-heavy category |
| 10 | Ability Physiotherapy & Wellness - North East | physiotherapy clinic | 98 | 5 | 363 | Storefront, 363 reviews, 5.0★ rating, 2 reviews in the last 90 days, staff or team named, open 6 days, 10 photos, call-heavy category |
| 11 | Lifemark Physiotherapy Castleridge | physiotherapy clinic | 98 | 4.7 | 313 | Storefront, 313 reviews, 4.7★ rating, 2 reviews in the last 90 days, staff or team named, open 6 days, 10 photos, call-heavy category |
| 12 | Cornerbrook Physiotherapy & Massage | physiotherapy clinic | 98 | 5 | 249 | Storefront, 249 reviews, 5.0★ rating, 5 reviews in the last 90 days, staff or team named, open 6 days, 10 photos, call-heavy category |
| 13 | Corner Point Physiotherapy | physiotherapy clinic | 98 | 5 | 306 | Storefront, 306 reviews, 5.0★ rating, 5 reviews in the last 90 days, staff or team named, open 7 days, 10 photos, call-heavy category |
| 14 | Optimum Wellness Centres - Transcanada | chiropractor | 98 | 4.9 | 269 | Storefront, 269 reviews, 4.9★ rating, 3 reviews in the last 90 days, staff or team named, open 6 days, 10 photos, call-heavy category |
| 15 | McKenzie Lake Chiropractic | chiropractor | 98 | 4.9 | 311 | Storefront, 311 reviews, 4.9★ rating, 4 reviews in the last 90 days, staff or team named, open 7 days, 10 photos, call-heavy category |
| 16 | Centre for Chiropractic and Sports Rehabilitation | chiropractor | 98 | 5 | 393 | Storefront, 393 reviews, 5.0★ rating, 3 reviews in the last 90 days, staff or team named, open 6 days, 10 photos, call-heavy category |
| 17 | Skyview Physio Therapy and Massage Clinic | physiotherapy clinic | 96 | 4.9 | 476 | Storefront, 476 reviews, 4.9★ rating, 3 reviews in the last 90 days, staff or team named, open 6 days, call-heavy category |
| 18 | Chestermere Station Dentistry | dental clinic | 94 | 4.7 | 327 | Storefront, 327 reviews, 4.7★ rating, 3 reviews in the last 90 days, staff or team named, open 45 hours a week, 10 photos, call-heavy category |
| 19 | Dawson Landing Dental Chestermere | dental clinic | 92 | 4.8 | 338 | Storefront, 338 reviews, 4.8★ rating, 2 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 20 | Memorial Square Dental NE Calgary | dental clinic | 92 | 4.8 | 661 | Storefront, 661 reviews, 4.8★ rating, staff or team named, open 7 days, 10 photos, call-heavy category |

Dropped at the Places stage: 19 (home-based, no street number, not operational, no hours, <40 reviews, <4.0★, or a chain).

## HQ review (2026-12-08 01:45 UTC, real run with the server's Places key)
- Strong change from the old list: 60 Calgary results, 19 dropped before any website check (home-based, no street number, too few reviews, low rating, chains); the top 20 are all storefront clinics with 200–750 reviews, staff, and 6–7 day hours.
- Fixes for a follow-up (small): (1) **Lifemark** is a national chain: add it (and similar: Pt Health, Physiomed, Kinesio, Pure Dental-type groups) to `KNOWN_BRANDS`. (2) "10 photos" is the most Google returns, so everyone gets it: drop that point. (3) "staff or team named" fires for all 20: check `staffSignalFromText` is not too loose. (4) Scores bunch at 92–100: spread them (e.g. weight reviews and recent activity more) so the top of the list means more.
- Category mix in this run is physio/chiro/dental only because the search visits the best categories first and stopped at 60 candidates; salons, auto, vet etc. come on later days.
- Places cost: two fields move the search to Google's "Advanced" price (a few dollars a month at our volume), offset by skipping website checks and AI calls for dropped businesses.

## After tuning (r112b, 2026-12-08 02:05 UTC, real run)
Scores now spread 84–97 for the top 20 (was 92–100); photos point gone; staff signal stricter; chain list longer (the dry-run script itself doesn't apply the brand drop; the real weekday job does).

| # | Business | Category | Fit | Rating | Reviews | Reasons |
|---|---|---|---|---|---|---|
| 1 | Chiropractic Center For Health | chiropractor | 97 | 4.8 | 742 | Storefront, 742 reviews, 4.8★ rating, 3 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 2 | Mcknight Physiotherapy and Massage Clinic | physiotherapy clinic | 96 | 4.9 | 503 | Storefront, 503 reviews, 4.9★ rating, 4 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 3 | MAX PHYSIOTHERAPY | physiotherapy clinic | 96 | 4.8 | 506 | Storefront, 506 reviews, 4.8★ rating, 4 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 4 | Life 'n Balance Wellness Centre | chiropractor | 94 | 4.9 | 740 | Storefront, 740 reviews, 4.9★ rating, 4 reviews in the last 90 days, staff or team named, open 6 days, call-heavy category |
| 5 | Memorial Square Dental NE Calgary | dental clinic | 92 | 4.8 | 661 | Storefront, 661 reviews, 4.8★ rating, 1 review in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 6 | Natural Way Chiropractic | chiropractor | 92 | 4.9 | 749 | Storefront, 749 reviews, 4.9★ rating, 3 reviews in the last 90 days, staff or team named, open 6 days, call-heavy category |
| 7 | ActiveCare Physiotherapy & Rehab | physiotherapy clinic | 91 | 5 | 312 | Storefront, 312 reviews, 5.0★ rating, 5 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 8 | Corner Point Physiotherapy | physiotherapy clinic | 91 | 5 | 306 | Storefront, 306 reviews, 5.0★ rating, 5 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 9 | Memorial Drive Chiropractic and Massage | chiropractor | 91 | 4.9 | 619 | Storefront, 619 reviews, 4.9★ rating, 3 reviews in the last 90 days, staff or team named, open 6 days, call-heavy category |
| 10 | McKenzie Lake Chiropractic | chiropractor | 91 | 4.9 | 311 | Storefront, 311 reviews, 4.9★ rating, 4 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 11 | Optimum Wellness Centres - Marlborough | chiropractor | 90 | 4.9 | 617 | Storefront, 617 reviews, 4.9★ rating, staff or team named, open 7 days, call-heavy category |
| 12 | NW Chiropractic and Massage | chiropractor | 90 | 5 | 457 | Storefront, 457 reviews, 5.0★ rating, 5 reviews in the last 90 days, staff or team named, open 6 days, call-heavy category |
| 13 | Monterey Park Physiotherapy | physiotherapy clinic | 89 | 4.9 | 292 | Storefront, 292 reviews, 4.9★ rating, 3 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 14 | Chestermere Smiles Dental | dental clinic | 88 | 4.9 | 361 | Storefront, 361 reviews, 4.9★ rating, 4 reviews in the last 90 days, staff or team named, open 6 days, call-heavy category |
| 15 | Dawson Landing Dental Chestermere | dental clinic | 88 | 4.8 | 338 | Storefront, 338 reviews, 4.8★ rating, 2 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 16 | Revital Health Physio & Massage - Chestermere | physiotherapy clinic | 87 | 4.7 | 204 | Storefront, 204 reviews, 4.7★ rating, 5 reviews in the last 90 days, staff or team named, open 7 days, call-heavy category |
| 17 | Elevate Chiro | chiropractor | 86 | 4.9 | 545 | Storefront, 545 reviews, 4.9★ rating, 4 reviews in the last 90 days, staff or team named, open 5 days, call-heavy category |
| 18 | Evolve Chiropractic & Wellness Centre 8th Avenue | chiropractor | 85 | 4.9 | 382 | Storefront, 382 reviews, 4.9★ rating, 3 reviews in the last 90 days, staff or team named, open 60 hours a week, call-heavy category |
| 19 | Chestermere Station Dentistry | dental clinic | 84 | 4.7 | 327 | Storefront, 327 reviews, 4.7★ rating, 3 reviews in the last 90 days, staff or team named, open 45 hours a week, call-heavy category |
| 20 | East Hills Physiotherapy | physiotherapy clinic | 84 | 4.8 | 321 | Storefront, 321 reviews, 4.8★ rating, 3 reviews in the last 90 days, staff or team named, open 6 days, call-heavy category |
