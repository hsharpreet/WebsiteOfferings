# Run 48 (Claude, plan + spec, no app code yet): a ready-to-deploy client template and delivery playbook, so the first paying client can go live fast

- From: owner in the terminal, 2026-11-26 20:20 (Calgary). HQ wrote this request.

## Owner's words (dictated, lightly cleaned)
> What I would need from you is all the learnings we have based on whatever decisions we took. We came to one conclusion on the design, how the color should be. If I land a client tomorrow, and let's say one client each, would you be able to create a very good template that we can run? Then based on that template, we will have some answers from the business already, for example what kind of business it is, if they have a team member, and whatnot. Then some questions could be: what kind of color combinations are suggested, and all that. All I'm saying is to make it much faster.
>
> We need a template ready for deployment somewhere. What are the steps that you are going to do, in what sequence, what's the highest priority, and what are the actions going to be for me? For example, to get the VoIP number, VOIP, or maybe retail [Retell] agent.

"One client each" means: be ready for one client of each plan (Custom Website, Custom Website + Booking, Custom AI Receptionist).

## Do (research the repo first: `app/(tenant)`, `app/demo-shop`, `app/demos`, `app/onboarding`, `app/b`, `app/d`, `docs/research/2026-11-24-palette-options.md`, `docs/research/palette-preview`, ADRs in `docs/decisions/`, the WEB-009 / WEB-081 Phase 3 specs, Retell/VoIP.ms/Twilio/Cal.com docs in `docs/research/`)
1. **Learnings file:** `docs/playbook/LEARNINGS.md`. Every design and product decision already made (palette, theme, fonts, layout, copy tone, pricing rules, texting rules, 2 calls per business, VoIP.ms vs Twilio, Cal.com, Retell), each with its ADR/decision link. One line each.
2. **Intake questionnaire:** `docs/playbook/INTAKE.md`. What we ask a new client, mapped to what it fills in the template:
   - business type, services and prices, hours, team members, booking rules, location, logo and photos, brand colours;
   - **suggested colour combos per business type** (from our palette work);
   - phone/forwarding, languages (EN/FR/ES).
   Check what `/onboarding` already collects and mark the gaps.
3. **Template spec:** `docs/specs/WEB-085-client-template.md`. How a new client site is produced from the existing demo-shop/tenant code: data shape (`sites.content`?), which parts are config-only vs. need custom work, where it deploys (subdomain on bookfront.ca? the client's own domain?), how booking (Cal.com) and AI (Retell + number) plug in.
   - Break it into `## Steps` (15–30 min each), highest priority first. Step 1 is whatever gets a Custom Website client live fastest.
   - Mark which steps need the owner.
4. **Delivery playbook per plan:** `docs/playbook/DELIVERY.md`. Day-by-day sequence from "paid" to "live" for each of the 3 plans:
   - who does what (HQ/AI vs owner);
   - target hours that fit the owner's estimates (Website 4–8 h, + Booking 8–16 h, AI up to 24 h);
   - checklists for go-live.
5. **Owner actions list:** `docs/playbook/OWNER-ACTIONS.md`. Everything only the owner can do, in order, with the cost if any (e.g. buy a VoIP.ms/Twilio number for a client, create a Retell agent, Cal.com account or team seat, the client's domain DNS). Mark what must be done **now, before the first client**, vs per client.
   - Don't buy or sign up for anything. Costs are Estimates with sources.
6. Board:
   - add **WEB-085 Client template + delivery playbook** to the Backlog with the spec link (the owner moves it to Ready);
   - add `[idea]` cards for any big follow-ups;
   - update `docs/STATUS.md`.

## Hard rules
- Plan and docs only: no app code in this run (the build comes after the owner reads the plan).
- Don't buy, sign up or contact anyone. Never print secrets. Respect EN/FR/ES.

## Done means
- [ ] The 4 playbook files + the spec exist. The steps are small and resumable. The owner actions are clear and short.
- [ ] Fill in `## Result` below with the top 5 steps and the "do now" owner actions.

## Result
