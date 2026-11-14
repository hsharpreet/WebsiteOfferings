# 0016. First month free, one checkout, bundle discount (2026-11-13, evening)

**Decision (Harry).** On top of ADR 0015: the first month after go-live is free (AI: 100 minutes in
that month); AI monthly is 10% lower with a website ($224.10); managed .ca domain is $1.99/mo, held
by us, $50 release fee if the customer leaves; standard delivery is 5 to 10 business days; refund =
the first paid month, within 30 days of that payment; custom logo $49 and ad management (quoted) on
request. Checkout is one Stripe session in subscription mode: one-time fees today, monthly after a
trial (45 days, 35 with Priority). One coupon, `CHRISTMAS-60` (60%, 14 months). A webhook emails
each paid sign-up and adds it to a Google Sheet.

**Status.** On the test site only. **Open (Harry):** 100 free-month minutes, the domain at a
first-year loss with CHRISTMAS ($0.80/mo), AI setup refundable or not, lawyer review of the domain term.
