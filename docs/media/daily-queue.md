# Daily media queue

Ready-to-build text for the daily set. Rules: `DAILY-MEDIA.md` and `AD-RULES.md`.

Build one day (local tools only, no paid APIs):

```
node scripts/media/daily-set.mjs --topic 2 --date 2026-12-05
```

- **Never type a price.** Use the `{...}` names below. The script fills them from `lib/pricing.ts` and
  stops if it finds a `$` or `%` typed by hand, an unknown name, a post or story headline over 12 words,
  or a Christmas code on a date after the offer ends.
- Names: `{off}` `{monthlyOff}` `{code}` `{codeMonthly}` `{cap}` `{ends}` `{endsFr}` `{webFrom}` `{bookingFrom}`
  `{aiFrom}` `{webMonthly}` `{bookingMonthly}` `{aiMonthly}` `{bookingToday}` `{aiToday}` `{webFromFr}` `{bookingFromFr}` `{aiFromFr}` `{webMonthlyFr}` `{bookingMonthlyFr}`
  `{aiMonthlyFr}` `{webSetup}` `{webSetupPromo}` `{webToday}`
  `{refundDays}` `{freeTexts}` `{freeMinutes}` `{texts}` `{calls}`
- Screens: `home` `demos` `shop` (Northline demo) `nails` (Velvet Nails demo) `booking` (Northline booking sheet) `ai` `pricing`
- Say only what is true: the AI line takes `{calls}` calls at once (never "24/7" or "never miss a call" for the AI).
  Online booking and reminders belong to the booking plan, not the website-only plan.
- The script cannot count sign-ups. If the first `{cap}` places are gone, remove the Christmas lines.

## 1. Christmas deal (2026-12-04)

```json
{
  "topic": 1,
  "slug": "christmas-deal",
  "hook": "Still taking bookings by phone at 9 pm?",
  "hookSub": "Let your clients book themselves.",
  "beats": [
    { "shot": "shop", "caption": "Your website, built for you" },
    { "shot": "booking", "caption": "Clients book themselves online" },
    { "shot": "home", "caption": "Made for local businesses" }
  ],
  "offer": { "big": "{off}% OFF", "line": "Setup and your first year, paid up front" },
  "details": [
    "Websites from {webFrom}/mo",
    "With online booking from {bookingFrom}/mo",
    "Code {code}"
  ],
  "fine": "First {cap} businesses, ends {ends}. Today, setup and 12 months: website {webToday}, with booking {bookingToday}. Then {webMonthly} or {bookingMonthly}/mo. {refundDays}-day full refund, less use over {freeTexts} texts or {freeMinutes} AI minutes.",
  "cta": "Get your booking site",
  "post": { "headline": "{off}% off your new website’s first year", "sub": "Websites from {webFrom}/mo, year paid up front", "pill": "Code {code}", "shot": "shop", "cta": "See the deal" },
  "story": { "headline": "Christmas deal: {off}% off, first {cap} businesses", "sub": "Online booking sites from {bookingFrom}/mo, year paid up front", "pill": "Code {code}", "shot": "booking", "cta": "Get your booking site" },
  "captionEn": "Still taking bookings by phone at 9 pm? Christmas deal: {off}% off setup and your first year when you pay 12 months up front, code {code}. Websites from {webFrom}/mo, with online booking from {bookingFrom}/mo. Today, setup included: {webToday} or {bookingToday}; from year two {webMonthly} or {bookingMonthly}/mo. Prefer monthly? {codeMonthly} is {monthlyOff}% off setup and 12 monthly payments, cancel anytime. First {cap} businesses, ends {ends}. {refundDays}-day full refund, less use over {freeTexts} texts or {freeMinutes} AI minutes. bookfront.ca",
  "captionFr": "Offre de Noël : {off} % de rabais sur l’installation et la première année payée d’avance, code {code}. Pour les {cap} premières entreprises, jusqu’au {endsFr}. bookfront.ca",
  "hashtags": "#Bookfront #SmallBusiness #Alberta #OnlineBooking #ChristmasDeal"
}
```

## 2. Online booking 24/7 (2026-12-05)

```json
{
  "topic": 2,
  "slug": "online-booking",
  "hook": "Do clients try to book after you close?",
  "hookSub": "Online booking stays open.",
  "voice": "Do clients try to book after you close? Online booking stays open. Pick a time, day or night.",
  "beats": [
    { "shot": "shop", "caption": "Your own booking website" },
    { "shot": "booking", "caption": "Pick a time, day or night" },
    { "shot": "nails", "caption": "Text confirmations included" }
  ],
  "offer": { "big": "{bookingFrom}/mo", "line": "Website and online booking, year paid up front" },
  "details": ["{off}% off setup and year one", "{texts} texts a month", "Code {code}"],
  "fine": "First {cap} businesses, ends {ends}. {bookingToday} today: setup and 12 months. Then {bookingMonthly}/mo.",
  "cta": "Get your booking site",
  "post": { "headline": "Online booking that stays open after you close", "sub": "From {bookingFrom}/mo, year paid up front", "pill": "Code {code}", "shot": "booking", "cta": "Try a demo booking" },
  "story": { "headline": "Let clients book at midnight", "sub": "Website and booking from {bookingFrom}/mo, year paid up front", "pill": "Code {code}", "shot": "shop", "cta": "Get your booking site" },
  "captionEn": "Do clients try to book after you close? A Bookfront booking site takes bookings online, day or night, with text confirmations. From {bookingFrom}/mo with {code} (year paid up front, {bookingToday} today with setup), regular {bookingMonthly}/mo after. First {cap} businesses, ends {ends}. bookfront.ca",
  "captionFr": "La réservation en ligne reste ouverte après la fermeture. À partir de {bookingFromFr} par mois avec le code {code}, année payée d’avance ({bookingToday} aujourd’hui avec l’installation), puis {bookingMonthlyFr} par mois. {cap} premières entreprises, jusqu’au {endsFr}. bookfront.ca",
  "hashtags": "#Bookfront #OnlineBooking #SmallBusiness #Alberta"
}
```

## 3. AI receptionist answers while you're busy (2026-12-06)

```json
{
  "topic": 3,
  "slug": "ai-receptionist",
  "hook": "How many calls did you miss this week?",
  "hookSub": "The AI answers while you’re busy.",
  "voice": "How many calls did you miss this week? Our AI answers during hours you choose, two calls at once.",
  "beats": [
    { "shot": "ai", "caption": "Answers during hours you choose" },
    { "shot": "pricing", "caption": "Takes {calls} calls at once" },
    { "shot": "booking", "caption": "It books, reschedules, cancels" }
  ],
  "offer": { "big": "{aiFrom}/mo", "line": "AI receptionist with phone bookings, year paid up front" },
  "details": ["{off}% off setup and year one", "{texts} texts a month", "Code {code}"],
  "fine": "First {cap} businesses. Ends {ends}. 12 months paid up front. Regular {aiMonthly}/mo after year one. {aiToday} today with setup. Minute limits apply.",
  "cta": "Hear how it works",
  "post": { "headline": "Busy with a client? Let the AI answer", "sub": "From {aiFrom}/mo, year paid up front", "pill": "{calls} calls at once", "shot": "ai", "cta": "See the AI receptionist" },
  "story": { "headline": "How many calls did you miss this week?", "sub": "AI receptionist from {aiFrom}/mo, year paid up front", "pill": "Code {code}", "shot": "ai", "cta": "See the AI receptionist" },
  "captionEn": "How many calls did you miss this week? The Bookfront AI receptionist answers during the hours you choose and books, reschedules and cancels, with text confirmations. It takes {calls} calls at once. From {aiFrom}/mo with {code} (year paid up front, {aiToday} today with setup), regular {aiMonthly}/mo after. First {cap} businesses, ends {ends}. Minute limits apply. bookfront.ca",
  "captionFr": "Combien d’appels avez-vous manqués cette semaine? Notre réceptionniste IA répond et réserve aux heures que vous choisissez, jusqu’à {calls} appels à la fois. À partir de {aiFromFr} par mois avec le code {code}, année payée d’avance ({aiToday} aujourd’hui avec l’installation), puis {aiMonthlyFr} par mois. {cap} premières entreprises, jusqu’au {endsFr}. bookfront.ca",
  "hashtags": "#Bookfront #AIReceptionist #SmallBusiness #Alberta"
}
```

## 4. Text reminders cut no-shows (2026-12-07)

```json
{
  "topic": 4,
  "slug": "text-reminders",
  "hook": "Another empty chair from a no-show?",
  "hookSub": "A reminder can help.",
  "beats": [
    { "shot": "booking", "caption": "Clients book online" },
    { "shot": "shop", "caption": "Text confirmation sent" },
    { "shot": "nails", "caption": "Then a text reminder" }
  ],
  "offer": { "big": "{texts} texts", "line": "Included every month on booking plans" },
  "details": ["Booking sites from {bookingFrom}/mo", "Year paid up front", "Code {code}"],
  "fine": "First {cap} businesses, ends {ends}. {bookingToday} today: setup and 12 months. Then {bookingMonthly}/mo.",
  "cta": "Get your booking site",
  "post": { "headline": "Fewer forgotten appointments with text reminders", "sub": "Booking sites from {bookingFrom}/mo, year paid up front", "pill": "Code {code}", "shot": "booking", "cta": "Try a demo booking" },
  "story": { "headline": "Tired of no-shows? Send a text reminder", "sub": "{texts} texts a month included", "pill": "Code {code}", "shot": "booking", "cta": "Get your booking site" },
  "captionEn": "Another empty chair? Bookfront booking sites send text confirmations and reminders, {texts} texts a month included. From {bookingFrom}/mo with {code} (year paid up front, {bookingToday} today with setup), regular {bookingMonthly}/mo after. First {cap} businesses, ends {ends}. bookfront.ca",
  "captionFr": "Des rappels par texto pour vos rendez-vous, {texts} textos par mois inclus avec la réservation en ligne. bookfront.ca",
  "hashtags": "#Bookfront #NoShows #SmallBusiness #Alberta"
}
```

## 5. Custom website from $20/mo (2026-12-08)

```json
{
  "topic": 5,
  "slug": "custom-website",
  "hook": "Customers search for you and find nothing?",
  "hookSub": "Get your own website.",
  "beats": [
    { "shot": "home", "caption": "Custom built for you" },
    { "shot": "demos", "caption": "Made for local businesses" },
    { "shot": "nails", "caption": "Looks great on phones" }
  ],
  "offer": { "big": "{webFrom}/mo", "line": "Custom website, year paid up front" },
  "details": ["Setup {webSetupPromo}, regular {webSetup}", "Hosting and security included", "Code {code}"],
  "fine": "First {cap} businesses. Ends {ends}. 12 months paid up front. Regular {webMonthly}/mo after year one. {webToday} today with setup. No online booking on this plan.",
  "cta": "Get your website",
  "post": { "headline": "A custom website for your business", "sub": "From {webFrom}/mo, year paid up front", "pill": "Code {code}", "shot": "home", "cta": "See examples" },
  "story": { "headline": "Can customers find you online?", "sub": "Custom websites from {webFrom}/mo, year paid up front", "pill": "Code {code}", "shot": "demos", "cta": "Get your website" },
  "captionEn": "Customers search for you and find nothing? We build your custom website: from {webFrom}/mo with {code} (year paid up front, {webToday} today with setup), regular {webMonthly}/mo after. Online booking is a separate plan. First {cap} businesses, ends {ends}. bookfront.ca",
  "captionFr": "Un site Web sur mesure à partir de {webFromFr} par mois avec le code {code}, année payée d’avance ({webToday} aujourd’hui avec l’installation), puis {webMonthlyFr} par mois. {cap} premières entreprises, jusqu’au {endsFr}. bookfront.ca",
  "hashtags": "#Bookfront #WebDesign #SmallBusiness #Alberta"
}
```

## 6. 7-day full refund (2026-12-09)

```json
{
  "topic": 6,
  "slug": "seven-day-refund",
  "hook": "What if you don’t love your new website?",
  "hookSub": "You are covered.",
  "beats": [
    { "shot": "home", "caption": "We build it for you" },
    { "shot": "pricing", "caption": "Clear prices up front" },
    { "shot": "demos", "caption": "See examples first" }
  ],
  "offer": { "big": "{refundDays} days", "line": "Full refund, setup included" },
  "details": ["Less use over {freeTexts} texts", "or {freeMinutes} AI minutes", "Then cancel anytime"],
  "fine": "Refund window counts from your order. After it, unused prepaid time is refunded and the setup fee is kept.",
  "cta": "See how it works",
  "post": { "headline": "Try us with a {refundDays}-day full refund", "sub": "Less use over {freeTexts} texts or {freeMinutes} AI minutes", "pill": "Then cancel anytime", "shot": "pricing", "cta": "See pricing" },
  "story": { "headline": "Not sure yet? You have {refundDays} days", "sub": "Full refund, less use over {freeTexts} texts or {freeMinutes} AI minutes", "pill": "Setup included", "shot": "home", "cta": "See how it works" },
  "captionEn": "Not sure? Cancel within {refundDays} days of your order for a full refund, setup included, less use over {freeTexts} texts or {freeMinutes} AI minutes. After that cancel anytime: unused prepaid time is refunded and the setup fee is kept. bookfront.ca",
  "captionFr": "Remboursement complet dans les {refundDays} jours, suivant la commande, moins l’utilisation au-delà de {freeTexts} textos ou {freeMinutes} minutes d’IA. bookfront.ca",
  "hashtags": "#Bookfront #SmallBusiness #Alberta #WebDesign"
}
```

## 7. Demo sites (2026-12-10)

```json
{
  "topic": 7,
  "slug": "demo-sites",
  "hook": "Curious what your website could look like?",
  "hookSub": "Try a live demo.",
  "beats": [
    { "shot": "demos", "caption": "Open bookfront.ca/demos" },
    { "shot": "shop", "caption": "A barbershop demo" },
    { "shot": "nails", "caption": "A nail studio demo" }
  ],
  "offer": { "big": "{off}% OFF", "line": "Setup and your first year, paid up front" },
  "details": ["Websites from {webFrom}/mo", "With online booking from {bookingFrom}/mo", "Code {code}"],
  "fine": "Demos are sample businesses. First {cap} businesses, ends {ends}. Today with setup: {webToday}, with booking {bookingToday}. Then {webMonthly} or {bookingMonthly}/mo.",
  "cta": "Try the demos",
  "post": { "headline": "Try a demo site before you decide", "sub": "bookfront.ca/demos", "pill": "Sample businesses", "shot": "demos", "cta": "Try the demos" },
  "story": { "headline": "Could this be your business website?", "sub": "Live demos at bookfront.ca/demos", "pill": "Sample businesses", "shot": "shop", "cta": "Try the demos" },
  "captionEn": "Curious what your website could look like? Try our demo sites (sample businesses) at bookfront.ca/demos. Christmas deal: {off}% off setup and year one with {code}, 12 months paid up front ({webToday} website, {bookingToday} with booking, then {webMonthly} or {bookingMonthly}/mo), first {cap} businesses, ends {ends}.",
  "captionFr": "Curieux de voir à quoi pourrait ressembler votre site? Essayez nos démos : bookfront.ca/demos",
  "hashtags": "#Bookfront #WebDesign #SmallBusiness #Alberta"
}
```
