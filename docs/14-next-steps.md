# 14. Next steps

_Updated 2026-11-14 (evening), after go-live. Launch target: first paying shop by **Nov 27, 2026**.
Harry's own steps are in `../YOUR_STEPS.md`; current state is in `docs/STATUS.md`. Start the next
session here._

## Next session, in order

1. **AI receptionist ad with real voices** (Harry asked 2026-11-14). A caller says "book me an
   appointment", the AI answers, "a confirmation text is on its way". `brag-output-ai/` holds a
   silent version to build on. Voices: the `hyperframes` plugin Harry installed has local
   text-to-speech (see its `media-use` skill). Keep the first two ads.
2. **Teach the phone agent the Christmas offer** (low priority, Harry). Add to the Retell global
   prompt and knowledge base: what the offer covers, the end date, the `/offer` limits. Edits land
   in a draft; Harry publishes. Script pattern: `/root/retell_update.py`.
3. **Google Analytics**: when Harry sends the measurement ID (`G-…`), put it in
   `lib/analytics.ts`, deploy, and check that a page view arrives.
4. **Security review** of `/api/onboarding`, `/api/demo-shop/*`, `/api/cron/*`, `/api/leads`
   before ads send traffic. Move rate limits out of memory if needed.
5. **First real payment**: Harry pays, we check the emails, the sheet row and the subscription's
   trial date, then refund and cancel.
6. **French and Spanish** for the demo shop, `/support` and onboarding.
7. **WEB-030**: stop accepting CHRISTMAS after 31 Dec 2026; count customers if the offer is capped.
8. **Call list clean-up job**: refresh or remove untouched rows after 30 days (Google's terms).
9. Later: WEB-012 sign-up texts and STOP/HELP webhook, WEB-009 admin panel, WEB-018 calendar
   feed, WEB-014 per-shop AI receptionists with minute tracking.

## Decided, with the reasoning

- **Details form after payment, not before** (Harry asked twice). Kept after: every extra screen
  before the card loses sign-ups, and the team and hours screen is the longest one. The inbox
  problem is solved another way: both emails share one subject, and the second repeats the order,
  so one email per customer is complete. Revisit if customers pay and never send details.
- **Call list** is our own page, not a bought tool: the Google Places key was already there, and
  the website check and talking points are the part no free tool does.

## Promises on the site that are not built yet

Build these or soften the wording before the first AI customer:

- The AI "takes a message and sends it to you right away".
- "We email you at 80% of your minutes", and adding the Extra minutes pack.
- Booking appointments into a customer's own calendar (ADR 0013).
- Reminder texts for a shop's clients (each shop needs its own toll-free number and verification).
- Three free forwarding addresses on a domain we register: set up by hand at the registrar.

## Open decisions

- Cloned voice fee: suggested $49 once, with the speaker's written consent. Not on the site.
- Move bookfront.ca DNS to Cloudflare before the first customer site on its own domain.
- Supabase is in `us-west-2`, not Canada. The Privacy page names Supabase as the database host;
  ask the lawyer whether it should say the data is stored in the United States.
