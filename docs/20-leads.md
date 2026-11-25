# 20. The call list (`/leads`)

_Written 2026-11-14, updated 2026-11-15. A private page for Harry and his spouse: businesses to
phone, what to offer each one, what to say, and where to write down what happened._

## Using it

1. Open https://bookfront.ca/leads and type the password (`LEADS_PASSWORD` in `/opt/bookfront/.env`).
   The browser remembers it for 30 days. Everyone shares the one password.
2. **Businesses** tab: sorted by score, best prospects first. Each row shows the Google stars, a
   one-line verdict on the website and a tag: **Offer: website**, **Offer: AI receptionist** or
   **Offer: website + AI receptionist**. The drop-down filters by offer.
3. Open a card. In order it shows: the call button (or "No phone number available" / "No website"),
   **three scores out of 100** with the reason for each (their website today, how likely they are
   to want a new website, how likely they are to want the AI receptionist), what to offer and why,
   **the call script for this business** with the **Prices box** beside it (regular price,
   Christmas price, what is free, when the card is charged, the price promise), what their
   website is like, and things you can mention. A "?" score means we could not read the website.
4. Tap **Their website** before you dial. The summary is written from the page's words, not its
   pictures, and it can be wrong.
5. After each call set the status, write notes, and set a follow-up date if they asked for one.
   Press Save. Notes are never changed by the daily run.
6. **Playbook: what to say** tab: the general script, prices, and answers to common questions.
7. **Find businesses** adds more on demand (city, type, how many). **Download** gives a CSV.
8. **Daily new businesses** at the top pauses the weekday job (30 new businesses at 7:30 AM
   Alberta time in winter). Pausing stops the Google and Claude calls. Finding more by hand
   still works. The switch says "unavailable" until migration 0009 has been run.

## What the caller is expected to do

- Call Monday to Friday, 9:30 to 11:30 am or 1:30 to 4 pm.
- Look at the website and the Google listing first. Never say a website is broken unless you saw it.
- Follow the script on the card. Quote only the prices on the card.
- After every call: status, notes (who you spoke to, what they said, what they asked for), and a
  follow-up date for "call back". Do this before the next call.
- "Interested" means Harry follows up the same day, so write exactly what they asked for.
- "Do not call again" is permanent.

## How businesses are found

- Weekdays at 14:30 UTC (7:30 am in Calgary in winter) the server asks Google Places for
  businesses in `LEADS_CITY` (Calgary, AB) and adds `LEADS_DAILY` (30) that are not on the list.
  Each search is a different kind of business and part of town, so a day's list is mixed.
- **No duplicates.** Every business has Google's own ID. One that is already on the list, in any
  status, is skipped.
- Only businesses that are open and list a phone number are kept.
- For each one the server downloads the home page and reads its code: platform (WordPress, Wix, …),
  an estimate of the year it was last worked on, made for phones or not, secure or not, online
  booking or not, one page or several, phone and address on the page.
- Then Claude (the small Haiku model) reads the page's words and writes: what the business does
  and how the site comes across, facts found (services, prices, booking tool, hours), what to
  offer, and up to four things to mention. This costs about a tenth of a cent a business.
- Verdicts: no website · no website of their own (social page or booking app) · not working ·
  old · simple · modern · could not be checked (the site blocks robots; this is not "broken").
- **What to offer:** no website, a broken one or an old one means a website (and the AI
  receptionist too if they have 60 or more Google reviews). A good website means the AI
  receptionist only; we never offer a new website to a business with a good one.
- Score: no website or a broken or old one scores high; a modern site scores lower but is still
  called. Some Google reviews raise the score; a very large number (a chain) lowers it.

## Rules

- Calling a business about a business service is allowed in Canada without consent. Stop when
  they say no, and set **Do not call again**.
- Do not text or email these businesses without their consent (CASL).
- Google's terms: listing details should be refreshed or removed after 30 days if we are not
  working the lead. A clean-up job is not built yet (first rows are due 2026-12-14).

## Which number to call from

Today: the caller's own phone. The card's call button dials from whatever device the page is open
on. The (855) number is not used for calling out: it is the AI's line, toll-free numbers are
answered less often, and Twilio approved it for our own texts only. If a business calls the (855)
number back, the AI answers and can book a call with Harry. A local Calgary number in Twilio with
click-to-call from this page is in the parking lot.

## Cost

Google: one search returns up to 20 businesses; a day uses at most 8 searches, about 170 a month.
As far as we know that is inside Google's free monthly allowance; check the Google Cloud billing
page after the first month. Claude: about 30 pages a weekday, well under a dollar a month.

## Code

`lib/leads/run.ts` (search, `assess`, save, `refreshLeads`), `lib/leads/analyse.ts` (website check,
tested), `lib/leads/judge.ts` (the AI read), `lib/leads/offer.ts` (what to offer, the script,
tested), `lib/leads/playbook.ts`, `app/api/leads`, `app/api/cron/leads` (`?refresh=N` re-checks
older rows), table `call_list` (migration 0004; the offer, script and AI read live in the
`site_report` column), `/root/bookfront_leads.sh` (cron).
