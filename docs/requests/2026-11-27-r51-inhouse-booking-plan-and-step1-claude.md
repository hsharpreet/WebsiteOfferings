# Run 51 (Claude): in-house booking engine (WEB-089), embeddable on any client's website. Spec with small steps, the research questions answered, then step 1

- From: owner on Telegram, 2026-11-27 03:36–03:40 UTC (dictated). HQ wrote this request.
- Agent: Site & pricing dev (booking) + Phones & AI dev (texts question)
- **Decision:** D-019 = D (build our own; see `docs/DECISIONS.md`). Background: `docs/research/2026-11-27-booking-engine-options.md` section 4 (what exists: `lib/booking/slots.ts`, `components/booking/BookingSheet.tsx`, `supabase/migrations/0001_init.sql` tables + GiST no-overlap, `lib/demo-shop/` texts/reminders/manage link `/d/<token>`).

## Owner's words (lightly cleaned)
> We can develop the code because we already have those fields asking what kind of team members they have and what is the slot time in minutes. We can build that ourselves, the slots, and then book accordingly. The only caveat: if the slots are 30 minutes and 45 minutes and we are displaying 5:00, 5:15 and 5:30, it just needs to fit accordingly and show the next one. ... If we get a customer with five team members, we would harvest the profit, and from our end it's the same piece of code. ... A year from now, if there are some changes on Cal.com, we would need to make changes on our side too, and the code might break if it's dependent on somebody. ... [In-house] becomes a bottleneck, because if it fails, it fails for every client. But I would still lean towards building on our side.
>
> What if we create a plugin or a small webpage? If I have a client ABC and their website is clientabc.com, where it says booking, that section would be coming from Bookfront. It would clearly have a frame or a cutout, which means Bookfront is embedded into their website just like external plugins. And maybe then we don't need a separate number for each customer. Would you be able to do the research? The plugins that cost $30–35 CAD are probably working the same way.

## Do
1. **Research (short, sourced, dated) → section "Embed + texting" in the spec:**
   - How Vagaro, Booksy, Square Appointments, Fresha and Cal.com let a shop put booking on its **own** website: script widget, iframe, popup button, link. What's best for us: a script tag that injects an iframe from `book.bookfront.ca/<shop>`, with auto-height, shop colours and a mobile full-screen popup. Cover WordPress/Wix/Squarespace paste-in support and SEO/privacy impact.
   - **Texting numbers:** can one Bookfront sending number serve all shops for booking confirmations and reminders (shop name in each text), or do Canadian carriers / Twilio toll-free verification / VoIP.ms rules require a number per business? Quote the official Twilio (toll-free verification, ISV / multiple businesses) and CRTC/CTIA-style guidance with dates. Note D-008 (VoIP.ms still hasn't replied). The answer must also cover replies (STOP, "C" to confirm). An AI receptionist still needs its own phone line per shop: say so plainly.
   - **Reliability** ("if it fails, it fails for every client"): what we do about that. Health check, alert to the owner's Telegram, the booking page shows the shop's phone number as a fallback, backups, a staged rollout (test site first).
2. **Spec** `docs/specs/WEB-089-inhouse-booking.md`:
   - data model reuse (0001 tables) + any new migration;
   - mixed service lengths (15/30/45/60) on a configurable grid with buffers: a 45-min booking at 5:00 blocks until 5:45 and the next free start shows;
   - staff choice + "anyone";
   - booking save with the no-overlap constraint, the manage link, texts and reminders (reuse `lib/demo-shop`);
   - per-shop settings (staff, hours, services, colours) editable in `/admin` (WEB-081);
   - the embed (`/embed.js` + `/book/<shop>`), then the switch-over plan from Cal.com for the first clients.
   - `## Steps`: **6–10 nightly steps**, each 1–2 h of agent time, each with its own tests. Say which ones need the owner (applying a migration in Supabase, a test booking) and which need a live deploy (HQ asks first).
3. **Build step 1 tonight:** the highest-value piece that needs no database change and no deploy. Probably the `/book/<shop>` page rendering slots from a shop config through `lib/booking/slots.ts`, with the 30/45-minute fit tests, or the save route behind a feature flag with unit tests. Lint, typecheck, tests and build must pass.
4. Board:
   - WEB-089 → In Progress with the spec link;
   - add an `[idea]` card for anything big left out;
   - `docs/STATUS.md` **Next step** line = step 2.

## Speed rule (owner, 2026-11-27 03:43 UTC)
> As soon as we hear about huge cost, or headache, or approval delays, we're going to walk away right there, because we want to go to market as quickly as possible.

So: drop any option with a big cost, a heavy approval or a wait of weeks. Recommend the fastest path that works now and is allowed, and only mention the rest in one line.

## Hard rules
- No deploy, no live DB changes, no paid services, no sign-ups. Never print secrets. EN/FR/ES for any visible text.
- Keep Cal.com working for the demo shop and the first clients until the switch-over step.

## Done means
- [x] Spec with research + steps; step 1 built and tested (lint, `tsc`, tests, build). Fill in `## Result` below with the texting-number answer in 3 lines.

## Result

**Texting number, 3 lines:**
1. Fast path: one Bookfront sending number (the Twilio one WEB-084 uses) with the shop name in each text; STOP opts the phone out of all shop texts, "C" confirms that phone's next appointment.
2. Twilio verifies toll-free per number and per end business, and I found nothing official that allows or forbids one shared number for many shops: ask Twilio support once, in writing; no per-shop numbers unless they say no. VoIP.ms (D-008) dropped.
3. The AI receptionist still needs its own phone line per shop.

**Changed:** `lib/booking/availability.ts` + `.test.ts` (grid, 30/45 fit, `resolveSlot`; 14 tests), `components/booking/EmbedBooking.tsx`, `app/book/[slug]/page.tsx`, `lib/i18n/book.ts` (EN/FR/ES), `lib/site/types.ts` (`slotStepMin`), `next.config.ts` (no frame block on `/book/*` only), `docs/specs/WEB-089-inhouse-booking.md` (research + 9 steps), `docs/BOARD.md`, `docs/STATUS.md`.
**Checked:** lint 0, `tsc` clean, 488 tests pass, build green (66 routes, `/book/<slug>` prerendered). Not checked: response headers on a running server and the page at 380 px in a browser (starting a server was not permitted in this session). Verify both on the first test-site deploy.
**Choices:** busy time is empty for real shops until step 4 (DB); demo shops use the fake busy times. Saving is off: submit shows "online booking opens soon" plus the shop phone. Cal.com untouched.
**Left:** steps 2 to 9 in the spec. Owner needed: step 4 (apply migration), 6 (look at admin), 7 (builder trial accounts), 8 (test booking). Deploys: 5 (live text test), 8, 9.
