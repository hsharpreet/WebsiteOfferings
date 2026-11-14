# 20. The call list (`/leads`)

_Written 2026-11-14. A private page for Harry and his spouse: businesses to phone, what to say,
and where to write down what happened._

## Using it

1. Open https://bookfront.ca/leads and type the password (`LEADS_PASSWORD` in `/opt/bookfront/.env`).
   The browser remembers it for 30 days.
2. **Businesses** tab: businesses sorted by score, best prospects first. Each card shows the phone
   number, Google stars and review count, what we found on their website, an opening line and
   talking points. Tap the website and the Google listing before you dial.
3. After each call set the status, write notes, and set a follow-up date if they asked for one.
4. **Playbook: what to say** tab: the call script, prices, and answers to common questions. Prices come from
   the website's own price list, so they are always current.
5. **Find businesses** adds more on demand (city, type, how many). **Download as a spreadsheet** gives a CSV for Excel.

## How businesses are found

- Weekdays at 14:30 UTC the server asks Google Places for businesses in `LEADS_CITY`
  (default Calgary, AB) and adds `LEADS_DAILY` (default 30) that are not on the list yet.
  Each search is a different kind of business and part of town, so a day's list is mixed.
- Only businesses that are open and list a phone number are kept.
- For each one the server downloads the home page of its website and reads the page source:
  platform (WordPress, Wix, …), an estimate of the year it was last worked on, mobile-friendly or
  not, secure or not, online booking or not, one page or several, phone and address on the page.
- Score: no website or a broken or old one scores high; a modern site with booking scores low.
  Some Google reviews raise the score.

**The website check is automatic and can be wrong.** A site that blocks robots shows up as "not
working". Look at the site yourself before telling an owner it is broken.

## Rules

- Calling a business about a business service is allowed in Canada without consent. Stop when
  they say no, and set **Do not call again**: that status is permanent.
- Do not text or email these businesses without their consent (CASL).
- Google's terms: listing details should be refreshed or removed after 30 days if we are not
  working the lead. A clean-up job is not built yet.

## Cost

One search returns up to 20 businesses. A day uses at most 8 searches, about 170 a month. As far
as we know that is inside Google's free monthly allowance for this kind of request; check the
Google Cloud billing page after the first month.

## Code

`lib/leads/run.ts` (search and save), `lib/leads/analyse.ts` (website check, tested),
`lib/leads/playbook.ts`, `app/api/leads`, `app/api/cron/leads`, table `call_list`
(migration 0004), `/root/bookfront_leads.sh` (cron).
