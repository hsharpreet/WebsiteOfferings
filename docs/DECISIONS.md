# Decisions

Questions the agents need the owner to answer. A hook sends each new **Open** entry to Telegram.
Answer from Telegram (`D-003: A`) or by editing this file: fill in **Answer**, then move the entry to **Decided**.

Format (agents copy this exactly):

```
### D-001 Short question? (card WEB-012)
- Asked: 2026-11-15 by backend-dev
- Context: one or two sentences.
- Options: A) … · B) … · C) …
- Recommendation: A, because …
- Answer:
```

## Open

- **2026-12-23 (note only):** Promo rename to `50NY2027` / `60NY2027` is built and verified (tsc, lint, 1529 tests, build). Old CHRISTMAS50/60/CHRISTMAS stay as hidden aliases to 31 Jan 2027; the first-100 cap counts all five. ES SMS says "Ano Nuevo" without the tilde (GSM-7 plain-ASCII rule). Not deployed. ADR 0036.

### D-023 Offer a cheap AI entry tier (missed-call text-back or after-hours only)? (card WEB-103)
- Asked: 2026-11-30 by market-researcher
- Context: Competing AI answering is about US$49 to $79/mo, or C$59 for one Canadian vendor; ours is $2,000 then $450/mo. Research: docs/research/2026-11-30-scan.md.
- Options: A) Keep one AI price · B) Add a lite tier (price to decide) · C) Free listen-first demo only (WEB-037)
- Recommendation: C first, because it costs no pricing change and tests interest.
- Answer:



- **2026-12-01 (owner Tg 915):** Turning chair (WEB-101) approved for live. Admin password: HQ generates it (done, given via a private Notion page). Demo library: build one template per shop type, not one demo a day (HQ recommendation, owner asked).

### D-027 Which fixes from the unslop UI review should we build? (card WEB-128)
- Asked: 2026-12-03 by lead
- Context: The review of bookfront.ca says polish, not redesign. Keep ink, brass and the fonts. Report and mock: docs/reviews/2026-12-04-unslop.md.
- Options: A) Quick fixes 1 to 4 (cookie banner, small wrong details, quiet borders, one-row phone header) · B) A plus 5 to 9, including muting the raspberry colour in the light theme · C) B plus the new Home hero (fix 10) · D) Nothing for now
- Recommendation: A now, because it is small and fixes the first phone screen; then decide on the colour after seeing it.
- Answer:

## Decided

### D-033 Does the CHRISTMAS50 coupon in Stripe have its own end date? (card WEB-165)
- Asked: 2026-12-21 by lead
- Context: the site now accepts the codes to 31 Jan 2027, but CHRISTMAS50 checkout sends a Stripe coupon or promotion code (STRIPE_COUPON_CHRISTMAS50 / STRIPE_PROMO_CHRISTMAS50). If it has "redeem by" or "expires" on 31 Dec, CHRISTMAS50 checkout fails from 1 Jan. Stripe was not opened or changed. CHRISTMAS60 uses no coupon.
- Options: A) I check it in the Stripe dashboard (live and test): no end date before 31 Jan, nothing to do · B) It has an end date: I will make a replacement coupon at the laptop (Stripe does not let you edit that date on a coupon)
- Recommendation: A, check before 31 December; B only if a date is there.
- Answer: (owner Tg 2570, 2026-12-21) "we need to make sure that stripe coupon works like it should". HQ checked LIVE Stripe read-only via the bookfront container key (rk_live), 2026-12-21 21:35 MT: coupon STRIPE_COUPON_CHRISTMAS50 valid, redeem_by none, max_redemptions none, 50% repeating 12 months; STRIPE_COUPON_CHRISTMAS (60%) valid, redeem_by none. No promotion codes attached. Result = A: nothing to change in Stripe. Re-test a CHRISTMAS50 checkout after 1 Jan as a double check.


### D-031 What is the Booking-only monthly fee? (card WEB-096)
- Asked: 2026-12-13 by lead
- Context: Website is now $400 setup + $40/mo and booking setup is $400 (D-030). The monthly booking fee is still open. Setmore Pro is $12 USD/user monthly or $5 yearly, with 500 texts. Square Plus in Canada is C$35 for the location. Our internal price is $80. Study: docs/research/2026-12-13-pricing-booking-vs-setmore.md.
- Options: A) $35/mo and $10 per extra staff · B) $50/mo and $10 per extra staff · C) Keep $80/mo and $20 per extra staff
- Recommendation: B, because $35 does not cover 500 texts in a 60% year, and $80 is the number that feels high next to Setmore and Square.
- Answer: B) $50/month + $10/month per extra staff (setup $400, 500 texts). Owner, terminal, 13 Dec 2026.

### D-030 New prices: separate Website and Booking, 10% extra off for 2+ products
- **Answer (owner, terminal, 13 Dec 2026):** Custom Website only = $400 setup + $40/month (was $500 + $50). Booking system setup = $400; its monthly fee is decided after the Setmore/competitor research (P1). Combining 2 or more products (Website, Booking, AI Receptionist, any mix) gives an extra 10% off, stacked on top of the CHRISTMAS50/60 codes. AI Receptionist price unchanged. Start My Order shows the products separately so a single product (e.g. booking only) can be quoted. Test site first, owner releases.

### D-029 What hours may the after-visit review text be sent? (card WEB-138)
- Asked: 2026-12-10 by lead
- Context: The request said to use the same quiet hours as reminders, but booking reminders have none. The review text is built to send only 9 a.m. to 9 p.m. shop time.
- Options: A) Keep 9 a.m. to 9 p.m. · B) Different hours (say which) · C) No limit, always 2 hours after the visit
- Recommendation: A, because nobody gets a review request late at night.
- Answer: B) 8 a.m. to 8 p.m. shop time. Owner Tg 1937, 2026-12-10: "How about we do it from 8:00 a.m. to 8:00 p.m.?"

### D-028 Build the "please leave a review" text after the visit? (card WEB-134, r114)
- Asked: 2026-12-08 by lead
- Context: The new "How the texts work" demo on /messaging shows a review-request text after the visit, as the owner asked. No such text exists in lib/booking/texts.ts and nothing sends it today, so the demo labels it "planned, not sent yet". It would also need a review link and consent wording checked for the booking number.
- Options: A) Build it (new template + scheduler + review link) · B) Keep it as a planned demo only · C) Remove it from the demo until it is built
- Recommendation: A after release, because the owner wants it; until then B is honest.
- Answer: A (owner via Telegram, 2026-12-08): "We would like to build a template message that we can send out to the customer. If we know their name we will write it, otherwise we'll say: Hope your appointment was good. Here is a link to review the business and don't forget to leave us a review and let us know if you have any suggestions... We don't need the messages to be pretty large or informatic, it's just that the link to Google Business matters." Card WEB-138.

### D-026 Is "the extra caller is forwarded to your own phone" true today? (card WEB-125)
- Asked: 2026-12-03 by lead
- Context: The AI page (EN/FR/ES) says a call beyond the 2 at once waits a few seconds and is forwarded to the shop's phone. `docs/25-ai-concurrency.md` says Retell only does this once `AI_CONCURRENCY_APPLY_RETELL=1` and the setup steps are done; the repo records the flag as off. The live server was not checked.
- Options: A) HQ turns forwarding on and tests a third call before the first AI shop goes live, wording stays · B) Take the forwarding promise off the page until it is tested
- Recommendation: A, because there is no paying AI shop yet and the promise is useful. If it cannot be tested before the next release, B.
- Answer: A. "D-026 I'll go with your recommendation ... we would need to turn it on so that the numbers or the customers aren't lost. We can try and test with our number for Bookfront AI receptionist." Minutes: "The AI agent would not stop when it goes beyond the usage limit because the agreement would be that they would buy the packs unless they clearly state that they just want to use up to the limit." → FAQ wording "your calls keep being answered" stays. Owner, Telegram 1360, 2026-12-04.

### D-025 Soften the "never miss a call" and "answers every call" lines on the site? (card WEB-124)
- Asked: 2026-12-03 by lead
- Context: The live AI Receptionist page says "Never miss a call again" and "Always on", and Home says it "answers every call". The line takes 2 calls at once, and the ad rules say not to claim these. Daily media crops those lines out.
- Options: A) Reword to match the real limit (for example "Answers while you are busy, 2 calls at once") · B) Keep the site as it is
- Recommendation: A, because ads send people to these pages and a discount or service claim has to be true.
- Answer: A. "We have to say same things in the ad as we have on the website, which means I'm going to go with your recommendation to reword to match the real limits. Always." Owner, Telegram 1341, 2026-12-04. Standing rule: ads and site must make the same, true claims.

### D-024 Offer the Christmas discount on monthly, cancel-anytime payments too? (card WEB-016)
- Asked: 2026-12-02 by HQ
- Context: Owner (Tg 1124): "Since we have revisited pricing so many times, do you think we should move from the model paying one year upfront to cancel anytime monthly based model?" Today CHRISTMAS (60% off) only applies when setup + 12 months are paid up front (for example, Custom Website $440 today). Monthly payers get no discount. There are no paying clients yet, and ad clicks are coming in (docs/research/2026-12-02-growth-plan.md). A large upfront payment is the biggest hurdle for a small shop. The setup fee already covers our build cost if someone cancels early.
- Options: A) Keep it as is (discount only on a prepaid year) · B) Keep the prepaid year at 60% off, and add CHRISTMAS monthly: 60% off setup, 50% off monthly for the first 12 months, cancel anytime (Custom Website = $200 setup + $25/mo) · C) Drop the prepaid year and go monthly only
- Recommendation: B. The ad and the text can lead with a low monthly price and "cancel anytime", and owners who want the best deal still prepay. Needs a Stripe coupon and a pricing-page change (one agent run, then a release).
- Answer: Modified B. "Let's offer a 50% discount on the setup and monthly fees. The plan will be cancelable at any time, with no requirement for an upfront annual payment. We should also create a coupon code ... And then we can give 60% on both the pricing when they pay upfront prepaid for a year." Two codes: monthly 50% (cancel anytime) and prepaid year 60%. Code names to confirm (HQ proposes CHRISTMAS50 / CHRISTMAS60, old CHRISTMAS = CHRISTMAS60). Owner, Telegram 1142, 2026-12-02. Card WEB-114, spec docs/specs/WEB-114-two-christmas-codes.md.
