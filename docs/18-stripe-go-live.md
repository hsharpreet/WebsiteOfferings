# 18. Stripe for Bookfront

> **Rename in the Stripe dashboard:** products "Business website" -> "Custom Website" and "Business website with online booking" -> "Custom Website + Booking". Lookup is by price ID and env names, which are unchanged.

> **Current prices (2026-12-02, WEB-114 / ADR 0028):** `lib/pricing.ts`. Custom Website $500 then $50/mo. Custom Website + Booking $1,000 then $130/mo. Custom AI Receptionist $2,000 then $450/mo (the tile uses the existing AI $1,500/$400 price plus phone bookings $500/$50). Packs: 100 texts $5, 100 minutes $29. A .ca domain is from $5/mo and is never discounted. Priority build is $249 and is never discounted. Two Christmas codes (to 31 Dec 2026 or 100 businesses combined): **CHRISTMAS50** (50% off setup + monthly for 12 months, paid monthly, cancel anytime) and **CHRISTMAS60** (60% off setup + 12 prepaid months up front; legacy **CHRISTMAS** resolves to `CHRISTMAS60`). Year 2 paid up front is 30% off.
>
> **Stripe setup for WEB-114 (HQ Steps 6–7 — test first, then live after approval):**
> - Create one Stripe coupon for `CHRISTMAS50`: `percent_off: 50`, `duration: "repeating"`, `duration_in_months: 12`, `applies_to.products` restricted ONLY to the discounted recurring plan products (`STRIPE_PRICE_MONTHLY_BASIC`, `STRIPE_PRICE_MONTHLY`, `STRIPE_PRICE_TEAM_MEMBER`, `STRIPE_PRICE_AI_RECEPTIONIST`, `STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE`, `STRIPE_PRICE_AI_BOOKING` — **NOT** `STRIPE_PRICE_MANAGED_DOMAIN`, and inline setup/priority items are ad-hoc products so they will not be double-discounted). Set `STRIPE_COUPON_CHRISTMAS50` to that coupon ID.
> - Optional: create customer-facing Stripe promotion codes `CHRISTMAS50` (bound to the coupon above) and `CHRISTMAS60` (for manual invoices), and put their `promo_...` IDs in `STRIPE_PROMO_CHRISTMAS50` / `STRIPE_PROMO_CHRISTMAS60`. Checkout prefers `STRIPE_PROMO_CHRISTMAS50` when set, else `STRIPE_COUPON_CHRISTMAS50`, and verifies `session.amount_total === built.todayCents` on every non-prepaid session (expiring the session if a misconfigured coupon double-discounts setup or discounts priority/`.ca`).
> - `CHRISTMAS60` and legacy `CHRISTMAS` continue to use inline prepaid-year amounts + 12-month trial (no Stripe coupon required on checkout). Keep `CHRISTMAS` active as a legacy alias. Expire the `CHRISTMAS50` coupon/promo codes on 1 January 2027 alongside the older Christmas coupons.
>
> **Live Stripe on 2026-11-25:** `STRIPE_PRICE_AI_EXTRA_MINUTES` points at the $29 price. The 500-minute $149 price and Animated $10/mo were archived. Premium AI $49 is still its product's default price. No code uses it. The owner can archive that product in the Stripe dashboard. The blocks below are older catalogues. Do not quote them and do not create those prices.

## History (catalogues before 2026-11-25)

> **Superseded draft (ADR 0021, 2026-11-19).** Setups and the CHRISTMAS prepaid
> year are sent as inline amounts from `lib/pricing.ts`, so they need no Stripe price and no coupon.
> Create these monthly CAD prices and put the IDs in `/opt/bookfront/.env` (old IDs can't be edited;
> checkout refuses to start if a price doesn't match `lib/pricing.ts`):
> booking website $129.99 `STRIPE_PRICE_MONTHLY` (new) · Custom Website $49.99 `STRIPE_PRICE_MONTHLY_BASIC`
> · animated $9.99 `STRIPE_PRICE_ANIMATED` · AI receptionist $399.99 `STRIPE_PRICE_AI_RECEPTIONIST` (new)
> · AI with a website $359.99 `STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE` (new) · Premium AI $49 `STRIPE_PRICE_AI_PREMIUM`
> · managed .ca $4.99 `STRIPE_PRICE_MANAGED_DOMAIN` · extra team member $19 `STRIPE_PRICE_TEAM_MEMBER` (new)
> · phone bookings $49.99 `STRIPE_PRICE_AI_BOOKING` (new) · 500 extra minutes $149 one-time `STRIPE_PRICE_AI_EXTRA_MINUTES` (new).
> Then one test-mode order without a code and one with CHRISTMAS (check the wording Stripe shows for the
> 12-month trial). The old `CHRISTMAS-60` coupon and setup prices are no longer used.


> **Superseded (ADR 0020, 2026-11-17).** Every plan had a first-month fee, then monthly. Custom Website $199.99 then $49.99/mo; Custom Website + Booking $299.99 then $99.99/mo; AI receptionist $499.99 then $249.99/mo ($224.99 with a website); animated +$9.99/mo. Do not quote this block.

_Rewritten 2026-11-13 to match what was in Stripe that afternoon. This note is not the live catalogue. See the 2026-11-25 go-live bullet near the end of this file._

_ Keys stay in `/opt/bookfront/.env` on the server.
Never paste them into chat or Git. Price IDs and coupon IDs are safe to share._

## Accounts

| Account | Use | Key on the server |
|---|---|---|
| **bookfront.ca** (`acct_1Ub6vtGWsxNM1ILC`), live | Real payments. Statement descriptor `BOOKFRONT` | `STRIPE_SECRET_KEY` (a restricted `rk_live_` key; it can read and write products, prices, coupons, checkout, customers, subscriptions, refunds) |
| **Tru Agentic AI Inc sandbox** (`acct_1Ub4YLKIALrFelw6`), test | Test payments | `STRIPE_SECRET_TEST_KEY` |

## Products and prices (CAD, tax code SaaS business use, tax exclusive)

| Product | Price | Type | `.env` name | Live price ID |
|---|---|---|---|---|
| Website one time setup | $299 | One-time | `STRIPE_PRICE_SETUP` | `price_1UbPO0GWsxNM1ILCnh0EPfes` |
| Priority delivery (2 business days) | $249 | One-time | `STRIPE_PRICE_PRIORITY` | `price_1UbPN9GWsxNM1ILCoSg94Xfk` |
| Website management monthly | $99 | Monthly | `STRIPE_PRICE_MONTHLY` | `price_1UbPMZGWsxNM1ILCOyRdii3s` |
| AI receptionist monthly | $249 | Monthly | `STRIPE_PRICE_AI_RECEPTIONIST` | `price_1UbPLZGWsxNM1ILCTyFWeMXe` |
| AI receptionist setup | $299 | One-time | `STRIPE_PRICE_AI_SETUP` | `price_1UbPAOGWsxNM1ILCjIqjKyBK` |
| Managed .ca domain | $4.99 | Monthly | `STRIPE_PRICE_MANAGED_DOMAIN` | `price_1Ubk4nGWsxNM1ILCWPW8jtOR` (2026-11-14; the $24.99 price is archived) |
| Premium AI model | $49 | Monthly | `STRIPE_PRICE_AI_PREMIUM` | `price_1UbQZAGWsxNM1ILCbXQ3WbUX` |
| Extra AI minutes (500) | $129 | One-time | `STRIPE_PRICE_AI_EXTRA_MINUTES` | `price_1Ubk4oGWsxNM1ILC7oVqh7l2` (2026-11-14; the $79 price is archived) |

Changed on 2026-11-13 through the API: the domain was entered as one-time, so a monthly price was
added and the one-time price archived; the last two products were created. The sandbox has the same
eight products. Both ID lists are on the server: `/root/.secrets/bookfront-stripe-ids-live.json`
and `-test.json`. `/root/stripe_setup.py live|test` re-creates anything missing and is safe to re-run.

## Coupons

| Coupon ID | Discount | Used for |
|---|---|---|
| `CHRISTMAS-SETUP-60` | 60% off, once, the six discounted products | Checkout, when the customer types CHRISTMAS (`STRIPE_COUPON_CHRISTMAS`) |
| `CHRISTMAS-12M-60` | 60% off for 12 months, the six discounted products | The go-live subscription (`STRIPE_COUPON_CHRISTMAS_MONTHLY`) |
| `CHRISTMAS-2026`, `Early2027` | 60% / 50%, once, any product | Harry's own, for sales by hand. The site does not use them |

Premium AI model and Extra AI minutes are not in the coupons' product lists, so they stay full price.
There is no customer-facing promotion code in Stripe: the site checks the word CHRISTMAS itself.
From run 39 (WEB-030, not deployed yet) it stops accepting that word after 31 January 2027,
23:59:59 America/Edmonton, and it never calls the Stripe coupon API.

**On 1 February 2027, in the Dashboard (live and test), expire these coupons if they are still there.**
The site will not do this for you.

| Coupon | Why |
|---|---|
| `CHRISTMAS-SETUP-60` | Old checkout coupon (`STRIPE_COUPON_CHRISTMAS`). Current checkout does not send it. |
| `CHRISTMAS-12M-60` | Old go-live coupon (`STRIPE_COUPON_CHRISTMAS_MONTHLY`). Current checkout does not send it. |
| `CHRISTMAS-2026` | Harry's own 60% coupon for sales by hand. |
| `CHRISTMAS-60` | Older coupon. The go-live note says it is no longer used. Expire it if it is still in the list. |

Leave `Early2027` (50%, sales by hand). It is not the CHRISTMAS code.

## How a sign-up is charged (ADR 0016, test site)

1. `/api/checkout` creates one Checkout Session in **subscription** mode: the one-time fees are
   charged today, and the monthly items start after a trial of 45 days (35 with Priority), which is
   the build time plus the free first month. Stripe shows the customer the first billing date.
2. CHRISTMAS = coupon `CHRISTMAS-60` (60%, repeating 14 months, six discounted products). It takes
   60% off today's fees and off the first 12 or so monthly invoices. Premium AI stays full price.
3. With a website, the AI monthly item is the $224.10 price (`STRIPE_PRICE_AI_RECEPTIONIST_BUNDLE`).
4. **At go-live:** open the customer's subscription in Stripe and set the trial end to go-live date
   + 30 days if it differs from the estimate. Nothing else is done by hand.
5. Stripe calls `/api/stripe/webhook` on `checkout.session.completed`. The site emails the sign-up
   (Resend) and posts it to n8n workflow "Bookfront - new sign-up to sheet and email", which adds a
   row to the Google Sheet "Bookfront sign-ups" and emails hello@bookfront.ca.
6. **Extra minutes:** when a customer passes 500 minutes, create a one-off invoice.

Server scripts: `/root/stripe_setup_v2.py test|live [webhook-url] [--write-env]`,
`/root/deploy_test_v2.sh` (test site from `/opt/bookfront-test`, image `bookfront:test`),
`/root/test_checkout_v2.py` (seven combinations), `/root/webhook_selftest.py`, `/root/n8n_setup.py`.

## How a sign-up was charged before ADR 0016 (still live on bookfront.ca's code)

1. The form posts to `/api/checkout`, which creates a Checkout Session in **payment** mode for the
   one-time fees and saves the card. Stripe emails the receipt.
2. The monthly choices ride along in the payment's **Metadata**: `plan_monthly_price`,
   `plan_ai_price`, `plan_ai_premium_price`, `plan_domain_price`, `plan_coupon`.
3. **At go-live, by hand until WEB-016:** open the customer in Stripe, **Create subscription**, add
   each price listed in the metadata, add the coupon in `plan_coupon` if there is one, use the saved
   card. Stripe then bills monthly and emails each invoice.
4. **Extra minutes:** when a customer passes 500 minutes, create a one-off invoice for
   "Extra AI minutes (500)".

## Test mode

The test site https://bookfront-test.truagenticai.com runs the same code against the sandbox.
Card `4242 4242 4242 4242`, any future date, any CVC. Expected totals:

| Sign-up | Total |
|---|---|
| Website, no code | $299.00 |
| Website + CHRISTMAS | $119.60 |
| Website + Priority + CHRISTMAS | $219.20 |
| Website + AI receptionist + CHRISTMAS | $239.20 |
| AI receptionist only + CHRISTMAS | $119.60 |

`/root/test_checkout.py` on the server runs seven combinations and compares Stripe's totals.

## Going live with ADR 0016

1. Harry approves the test site. Commit and push, then `git pull && docker compose up -d --build` in `/opt/bookfront`.
2. `python3 /root/stripe_setup_v2.py live https://bookfront.ca/api/stripe/webhook --write-env`
   (new domain price, bundle price, coupon, webhook endpoint; writes the IDs and secret to `.env`).
3. Add the other live price IDs from the table above, `SIGNUP_WEBHOOK_URL` and `SIGNUP_NOTIFY_TO`
   to `.env`; recreate the container. One real payment, then refund it and cancel the subscription.
4. Update the phone agent's prompt and knowledge base (domain price, free month, refund wording).

## Turning live checkout on (before ADR 0016)

Add the live IDs from the table above, plus `STRIPE_COUPON_CHRISTMAS=CHRISTMAS-SETUP-60` and
`STRIPE_COUPON_CHRISTMAS_MONTHLY=CHRISTMAS-12M-60`, to `/opt/bookfront/.env`, then
`cd /opt/bookfront && docker compose up -d --force-recreate`. Make one real payment and refund it.

## Dashboard settings only Harry can change

- **Branding** (Settings → Business → Branding): logo, icon, colours. Stripe's API does not allow
  this on your own account. Values are in `../YOUR_STEPS.md`.
- **Customer emails** (Settings → Customer emails): turn on Successful payments and Refunds.
- **Pricing tables** can only be built in the Dashboard, hold up to four products, and cannot offer
  optional one-time add-ons beside a monthly plan. The site's own sign-up form does that job.
- **Custom domain** for Checkout (for example `pay.bookfront.ca`): a paid Stripe add-on, about
  US$10 a month, plus two DNS records at whc.ca. Not needed to launch.
- **Tax:** Stripe Tax is off and no GST number is set. Ask the accountant when to register.

## 2026-11-24: new pricing (HQ, owner approved)
- **Created (live):** `price_1UfV2KGWsxNM1ILCu8XxSdOz`, 100 extra AI minutes, $29 CAD one-time, on product `prod_VcfvuyFTu0WLDm`. This was the plan on 2026-11-24. The next bullet is what HQ did on 2026-11-25.
- **Archive plan from 2026-11-24 (done in part on 2026-11-25; see the next bullet):** `price_1UdfZgGWsxNM1ILCz2ivpoM4` (500 minutes $149), `STRIPE_PRICE_AI_PREMIUM` (`price_1UbQZAGWsxNM1ILCbXQ3WbUX`, $49/mo), `STRIPE_PRICE_ANIMATED` ($10/mo).
- The AI tile ($2,000 + $450/mo) uses the existing AI ($1,500/$400) + phone bookings ($500/$50) prices, so no new monthly price is needed. Text packs are billed at month end (no price ID).
- **Done 2026-11-25 at go-live (HQ):** `STRIPE_PRICE_AI_EXTRA_MINUTES` now points at the $29 price in `/opt/bookfront/.env`. Archived: 500 minutes $149 (`price_1UdfZgGWsxNM1ILCz2ivpoM4`) and Animated $10/mo (`price_1Udw3CGWsxNM1ILCq6XJRwWa`). **Not archived:** Premium AI $49 can't be archived because it's its product's default price, and archiving the product was blocked for HQ. Owner: archive the "Premium AI" product in the Stripe dashboard if you want it hidden. No code uses it.
