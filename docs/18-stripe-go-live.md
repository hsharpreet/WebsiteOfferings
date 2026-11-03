# 18. Set up Stripe for Bookfront

_Written 2026-11-03. About 1 hour, plus Stripe's review (usually 1 to 3 days). Do it in **test
mode** first, then repeat steps 3 to 5 in live mode. ADR 0011 explains how checkout works._

Keys go into the server's `.env` file only. Never paste them into chat or Git.

## What works once this is done

- The sign-up form takes the setup payment and saves the card. Stripe emails the receipt.
- Each sign-up's details appear in Stripe, under the payment's **Metadata**. Check there until
  WEB-011 emails them to you.
- **Not automatic yet (WEB-016):** monthly billing. When a site goes live, you start the
  subscription by hand (step 6).

## 1. Account

At dashboard.stripe.com, sign up or open your account, then **Activate payments**:

| Field | Enter |
|---|---|
| Country | Canada |
| Business type | Company, then **Private corporation** |
| Legal business name | Tru Agentic AI Inc. |
| Business number | 759274830 (the 9-digit CRA number) |
| Registered address | The corporation's registered address |
| Doing business as | Bookfront |
| Website | https://bookfront.ca |
| Industry | Software, or Computer programming / web design services |
| Product description | "Done-for-you websites with online booking, and AI phone receptionists, for small service businesses in Alberta. Customers pay a one-time setup fee online, then a monthly subscription once their site goes live." |
| Representative | You, as director. Your ID and details go only into Stripe |
| Owners and directors | You, with your ownership share |
| Bank account | The corporation's business account |
| Statement descriptor | `BOOKFRONT` |
| Shortened descriptor | `BOOKFRONT` |
| Support email | hello@bookfront.ca |
| Support phone | (855) 772-2650, the same number as the site |
| Currency | CAD |

Turn on two-step login. Stripe reviews the site, so the Terms, Privacy and refund policy pages
must stay reachable from the footer. They already are.

## 2. Business details for receipts

**Settings**, then **Business**, then **Public details**: add the Bookfront logo and colour.

**Settings**, then **Customer emails**: turn on **Successful payments** and **Refunds**.

**Tax:** don't turn on Stripe Tax or add a GST number yet. A small supplier under $30,000 a year
doesn't charge GST. Ask an accountant when to register.

## 3. Products and prices (all CAD)

**Product catalogue**, then **Add product**, once per row. After saving, copy each **price ID**
(`price_...`) for step 5.

| Product name | Price | Type | `.env` name |
|---|---|---|---|
| Website setup | $499 | One-time | `STRIPE_PRICE_SETUP` |
| Priority delivery (2 business days) | $99 | One-time | `STRIPE_PRICE_PRIORITY` |
| Website monthly | $125 | Recurring, monthly | `STRIPE_PRICE_MONTHLY` |
| AI receptionist | $250 | Recurring, monthly | `STRIPE_PRICE_AI_RECEPTIONIST` |
| AI receptionist setup | $99 | One-time | `STRIPE_PRICE_AI_SETUP` |
| Premium AI | $50 | Recurring, monthly | `STRIPE_PRICE_AI_PREMIUM` |
| Managed .ca domain | $10 | Recurring, monthly | `STRIPE_PRICE_MANAGED_DOMAIN` |

## 4. CHRISTMAS coupons

**Product catalogue**, then **Coupons**, then **Create coupon**. Set **Redeem by** to
Dec 31, 2026 on each one.

| Coupon name | Discount | Duration | Applies to | Used by |
|---|---|---|---|---|
| CHRISTMAS setup | $300 off, CAD | Once | Website setup only | Checkout (`STRIPE_COUPON_CHRISTMAS`) |
| CHRISTMAS monthly | 60% off | Forever | Website monthly only | You, at go-live: $125 to $50 |
| CHRISTMAS AI with website | $151 off, CAD | Forever | AI receptionist only | You, at go-live: $250 to $99 |
| CHRISTMAS AI alone | 50% off | Forever | AI receptionist only | You, at go-live: $250 to $125 |

Copy the **CHRISTMAS setup** coupon ID for step 5. Don't create a customer-facing promotion code.
The site applies the coupon itself when someone types CHRISTMAS.

"Forever" matches the site's promise that the launch price is locked. Have the lawyer confirm
that wording.

## 5. Keys on the server

**Developers**, then **API keys**: copy the **secret key**.

On the VPS, edit `/opt/bookfront/.env` and fill in:

```bash
STRIPE_SECRET_KEY=sk_test_...      # sk_live_... after the live switch
STRIPE_PRICE_SETUP=price_...
STRIPE_PRICE_PRIORITY=price_...
STRIPE_PRICE_MONTHLY=price_...
STRIPE_PRICE_AI_RECEPTIONIST=price_...
STRIPE_PRICE_AI_SETUP=price_...
STRIPE_PRICE_AI_PREMIUM=price_...
STRIPE_PRICE_MANAGED_DOMAIN=price_...
STRIPE_COUPON_CHRISTMAS=...
```

Skip these for now. Nothing uses them yet:
- `STRIPE_WEBHOOK_SECRET`, until WEB-016 adds the webhook.
- `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`.
- `NEXT_PUBLIC_STRIPE_PORTAL_URL`. It needs a small build change first, so ask me when you want
  the "Manage subscription" link.

Check that `.env` also has `NEXT_PUBLIC_APP_URL=https://bookfront.ca`.

Then restart: `cd /opt/bookfront && docker compose up -d --force-recreate`. This doesn't pull new
code, so it's safe during the Twilio review.

## 6. Test, then go live

In test mode, on bookfront.ca/request:

1. Sign up with the code CHRISTMAS and card `4242 4242 4242 4242`, any future date, any CVC. The
   total should be $199.
2. Sign up again with Priority. The total should be $298.
3. Sign up for the AI receptionist on its own. The total should be $99.
4. After each payment you should land on bookfront.ca/request/success. If you land anywhere
   else, tell me.
5. In Stripe, open each payment and check the **Metadata** shows the business details.
6. Refund the test payments.

Then switch the dashboard to **live mode**, repeat steps 3 to 5 there (live price IDs are
different), put the live key in `.env`, restart, and make one real $199 payment with your own
card. Refund it.

**When a customer's site goes live:** open the customer in Stripe, then **Create subscription**.
Add the monthly prices from their metadata (`plan_monthly_price`, `plan_ai_price` and so on),
add the matching CHRISTMAS coupon if `christmas` is `yes`, and use the saved card.
