# 0021 New prices; CHRISTMAS = 60% off a prepaid year; texts and team members

Date: 2026-11-19 · Decided by: Harry · Replaces the numbers in ADR 0020 (the 7-day refund stays)

- Setup / monthly (CAD): Business website $499 / $49.99 · with online booking $999 / $129.99 · AI receptionist $1,499 / $399.99 ($359.99 with a website). Setup with both: website + AI $1,799, booking + AI $2,249. Animated +$9.99/mo. Without a code: setup + month 1 today, then monthly, cancel anytime.
- **CHRISTMAS** (to 31 Dec 2026): 60% off, **only by paying setup + 12 months up front** (pitch: "50% Christmas + 10% for the year"). Month 13 on: regular monthly. No discount for monthly payers. Prepaid year not refunded after 7 days; service runs to its end.
- AI: "200 minutes + 100 bonus" (300) a month, 5 calls at once (overflow forwards to the shop's own phone), we buy and pay for the number. Over 300: $0.35/min Standard, or 500 minutes for $149; stronger models quoted. Premium model +$49/mo. Packs and Premium never discounted.
- Texts: 500/month per business on booking plans; extra team member +$50 setup and $19/mo with 300 more texts each (CHRISTMAS applies). More texts: $5 per 100, billed at month end in 100s. One text = up to 160 characters; our templates always fit one segment (GSM-7, no emoji, own short links). Twilio cost ≈ C$0.017/segment.
- New add-on for AI-only: "Phone bookings with text confirmations" +$499 setup, +$49.99/mo with 500 texts.
- 7 days: full refund of everything (setup included), less use over 100 AI minutes ($0.35/min) or 100 texts ($0.05 each).
- LIVE on bookfront.ca 2026-11-19 (commit e0f5d44) after Harry's go-ahead. Live Stripe prices made by `/root/stripe_prices_2026-11-19.py`; old .env in /root/.secrets. Checked: live sessions $2,807.98 / $3,362.80 / $2,447.98 as expected.
