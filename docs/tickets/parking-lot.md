# Parking lot
Ideas that are out of MVP scope. One line each: date - idea - who raised it.

## Near-term (add to Week 3-4 once core is stable)
- 2026-10-18 · Google Reviews widget: show star rating + top 3 reviews from Google Places API on tenant site · Harry
- 2026-10-18 · Contact form on tenant site: sends lead to owner email via Resend, honeypot anti-spam · Harry
- 2026-10-18 · Hero particle/constellation animation on portal marketing site · Harry (wants "unreal" feel)
- 2026-10-18 · Mouse-parallax 3D tilt on portal hero pane · Harry
- 2026-10-18 · Video background option for tenant site hero (owner uploads or licensed stock) · Harry

## Add-ons pipeline (Phase 2 products)
- 2026-10-18 · AI chat widget on tenant sites: Claude-powered, knows services/hours/prices, captures leads, $29/month · Harry
- 2026-10-18 · Instagram feed embed on tenant site: last 6 posts via Instagram Basic Display API, $15/month · Harry
- 2026-10-18 · SMS marketing to past clients (CASL opt-in): $29/month + Twilio costs · Harry
- 2026-10-18 · Online gift cards via Stripe: $15/month + 2% transaction fee · Harry (big for salons at holidays)
- 2026-10-18 · Ambient sound toggle (user-initiated, not autoplay): subtle shop atmosphere audio · Harry
- 2026-10-18 · Digital menu board (in-shop display mode, full-screen services list): $10/month · Harry

## Ruled out (with reason)
- 2026-10-18 · Autoplay audio/AI voice greeting on page load: blocked by all major browsers; hurts SEO; 78% of users close/mute immediately. Replaced with ambient sound toggle (user-initiated) above · Harry/Claude

## Future / post-50-shops
- 2026-10-18 · Self-serve revision system: clients update own text/prices/hours without emailing Harry (critical at 30+ shops) · Claude
- 2026-10-18 · Google Business Profile import: pre-fill intake form from GBP data · Harry
- 2026-10-18 · Typewriter/reveal headline effect on portal hero · Harry
- 2026-10-18 · Live stats on portal: "X sites built, X bookings taken this month" · Harry
- 2026-10-18 · White-label / agency accounts (resell Bookfront under another brand) · TRUAgenticAi fit
- 2026-10-18 · Deposits + no-show fees via Stripe · Harry
- 2026-10-18 · Waitlist feature · Harry
- 2026-10-18 · 4 additional themes (Classic, Modern, Luxe, Street) — glass is first · planned
- 2026-10-18 · Gallery section with tenant photos · planned
- 2026-11-14 · French and Spanish for `/demo-shop`, `/d/[token]`, `/support` and the onboarding form (English only today) · lead
- 2026-11-14 · Demo shop: reply YES/NO by text to confirm (needs an inbound Twilio webhook); today it is the link · lead
- 2026-11-14 · Onboarding: photo upload per team member · Harry
- 2026-11-15 · `/leads`: a login per caller (name on each note, who called whom) instead of one shared password. Low priority, for when more people call · Harry
- 2026-11-15 · `/leads`: a local Calgary number in Twilio with click-to-call, so calls show a Bookfront number and are logged · Harry/lead
- 2026-11-15 · Email Harry when an Insights draft is waiting in WordPress · lead
- 2026-11-15 · Move the database (Supabase Canada Central) and the web server to Canada, then say so on the Privacy page · Harry
- 2026-11-16 · Record where each sign-up came from (ad or site), and anonymous statistics on visitors who do not sign up. Not a priority; when Harry says "continue" · Harry
- 2026-11-16 · New cuts of the first three ads without a price card or "three languages", then add them to the home page player · Harry
- 2026-11-18 · NICE TO HAVE, lowest priority: pick up only when real customers ask for it. 3D characters that move as you scroll. Not on Bookfront's own pages (phone load time, distracts from the order button); try it as one demo of the Animated design upgrade, with a still image for reduced motion and slow phones. · Harry
- 2026-11-19 · Retell agent books into our own booking engine (custom functions: availability, book, find, cancel, reschedule; per-business secret), so phone bookings get the same texts and manage links. First test on Bookfront's own agent. Needed before selling "Phone bookings with text confirmations" or Booking + AI · Harry
- 2026-11-19 · Retell overflow: set each shop's own phone as the concurrency fallback; for Bookfront's (855) line, forward to Harry's mobile only when all 20 lines are busy (changes the "never transfer" rule in docs/retell-bookfront-agent.md). Keep burst off · Harry
- 2026-11-25 · The per-shop cap is 2 (WEB-069, ADR 0026; was 5 in WEB-062). Not live until migrations 0008 and 0010 and `AI_CONCURRENCY_APPLY_RETELL`. Still parked: the 855 line forwarding to Harry's mobile when all 20 workspace slots are busy. Burst stays off.
- 2026-11-19 · Text templates: GSM-7 only (no emoji, curly quotes, or ê ç â î ô û in French), own short links like bookfront.ca/r/XXXX, count segments in `sms_log` for billing in blocks of 100 · lead
- 2026-11-19 · Caller name (CNAM) when we phone leads: check which Canadian provider can register an outbound name for a local number (VoIP.ms?) · Harry

## Added 2026-11-20 (ADR 0022)
- **Year-2 renewal at 30% off (needed by Oct 2027):** email each CHRISTMAS customer about 30 days before their prepaid year ends with a Stripe link to pay the next year at 30% off; on payment, move the subscription's trial end out 12 months. Until it is built, Harry does it by hand in Stripe (invoice for the year + edit the trial end). Also turn on Stripe's "trial ending" reminder email.
- **Pay-the-year option without a code after 31 Dec 2026:** once CHRISTMAS ends, the order form could offer "pay the year, 30% off" to new customers (same checkout path as the prepaid year).
- **Phone bookings add-on, interim delivery:** until the Retell -> booking engine connection exists, deliver it like Harry's own line (Retell's Cal.com booking + Twilio text confirmation), after carrier verification (1 to 4 weeks).
- 2026-11-20 · **Alerts when a service fails or runs out of credit:** daily health check that tries each key (Claude, Google Places, OpenAI, Twilio, Retell, Resend) and emails Harry only on failure; an n8n error workflow for the Insights run. Today errors only reach the server logs (docs/23) · lead
- 2026-11-20 · Priority delivery is still $249 ($99.60 with CHRISTMAS), the only price with cents. Round to $250 if Harry agrees · Harry
- 2026-11-20 · **Meta Pixel + conversions on bookfront.ca:** built as WEB-078 (2026-11-26). Browser pixel only, behind a separate marketing choice. Server Conversions API is WEB-082, not built · lead
- 2026-11-20 · **Meta lead form -> Google Sheet / call list:** n8n pulls new Instant Form leads into "Bookfront sign-ups" or `/leads`, so Harry calls them the same day · lead
- 2026-12-03 · **Stuck backup-mode watchdog (before the first AI shop):** if a `call_ended` is lost, Retell's number fallback stays on and nothing turns it off (the 3-hour stale rule does not). Add a scheduled check that turns it off when a line is under its cap (`docs/runbooks/third-caller-test.md`) · lead
