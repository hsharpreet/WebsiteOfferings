# 0023 Remove the 5-year website price lock

Date: 2026-11-23 · Decided by: Harry (Telegram)

- The website no longer has a 5-year price lock. Pricing reads: year 1 at 60% off (CHRISTMAS, paid up front), year 2 at 30% off (renew the year up front), then the regular price.
- Why: the first two years already step in price, so a 5-year promise made no sense.
- Still true: no contract, cancel anytime, 30 days' notice before any price change.
- Code: `EXTRAS.priceLockYears` and every lock string removed. The /pricing lock card became "Your price, year by year".
