# 5. Signup wizard and intake

> ⚠️ **SUPERSEDED (2026-10-22) by ADR 0011 + WEB-017.** This describes an earlier **self-serve
> 7-step wizard with a 14-day trial** — a model we dropped when Bookfront pivoted to done-for-you
> (ADR, Oct 18). The live flow is 4-step checkout-at-intake; Harry builds the site after payment.
> Kept for history; do not build from this.

Seven phone-friendly steps take an owner from email to a live site. The card is asked for only at publish, after they have seen their site. Steps 1-6 save as a draft; the owner can return by magic link.

| Step | Collected | Required | Smart default |
|---|---|---|---|
| 1 Account | Email (magic link), owner name | Yes | - |
| 2 Shop basics | Shop name, address, phone, Instagram handle, subdomain | Name, address, phone | Subdomain suggested from name; map from address |
| 3 Hours | Weekly hours, closed days, upcoming holidays | Weekly hours | Tue-Sat 9-6 prefilled; Alberta statutory holidays as toggles |
| 4 Services | Name, duration, price | >= 1 | Barber starter menu: haircut 30, skin fade 45, beard trim 15, cut + beard 45, kids cut 20 |
| 5 Team | Barber name, photo, services, personal hours | >= 1 | Owner added as first barber with shop hours + all services |
| 6 Look & photos | Logo, 3-10 photos, theme, one-line vibe | Theme | No logo: styled wordmark. No photos: licensed stock set per theme |
| 7 Preview & publish | Review on phone + desktop, edit any text, start trial | Card at publish | 14-day trial, founding price locked |

A salon starter menu (cut, colour, blow-dry, etc.) ships alongside the barber one; step 2 asks "barbershop or salon?".

## AI copy generation
After step 6, one Claude API call: input = wizard answers JSON; output = strict JSON (validate with zod):
`headline`, `subheadline`, `about`, `serviceBlurbs{}`, `faq[5]`, `seoTitle`, `seoDescription`.

Prompt rules:
- Use only facts the owner gave. No invented awards, years in business, staff counts or reviews.
- Canadian spelling. Warm, confident, plain. No cliches ("look no further", "one-stop shop").
- Headline <= 8 words. About <= 90 words. Blurbs <= 20 words. Total < 600 words.
- Match the owner's one-line vibe.
- Return JSON only.

Owner can regenerate any block (rate-limited) or edit by hand. If the call fails, fall back to template copy; never block publishing.

## Not asked at signup
Business licence, insurance, tax numbers, cancellation policy, existing domain access. These live in dashboard settings after go-live.

## Photo rule
A checkbox confirms the owner has the right to use each uploaded photo, including photos showing clients.

## Go-live checklist (shown after publish)
Add link to Instagram bio · add link to Google Business Profile · print the QR code for the mirror · invite barbers · connect a custom domain.
