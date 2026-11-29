# Run 75 (Claude): booking opt-in checkbox must LOOK clearly unticked (white inside, dark border)
- From: owner on Telegram 2026-11-29 (msg 686): on /book/royal-fades the "Text me booking confirmations" checkbox looks greyed out, almost as if it were checked. Twilio rejected us before for an opt-in that "appears pre-selected"; reviewers glance, they don't inspect. Owner is waiting to submit the 888 verification, so be quick.
- Agent: frontend-dev

## Do
1. `components/booking/EmbedBooking.tsx` (the `smsOptIn` checkbox, currently a native box with `accent-[var(--bf-accent)]`): draw it explicitly so the **unchecked** state is unmistakable on every browser and in screenshots:
   - `appearance-none`, `size-6`, `rounded-md`, **`bg-white`**, **`border-2 border-slate-700`** when unchecked;
   - when checked: filled with the accent colour, white tick (an inline SVG tick or a background-image), border = accent;
   - visible keyboard focus ring; `cursor-pointer`; keep the real `<input type="checkbox">` (accessible, same `name`, same state, same label).
   - Tap target stays ≥ 44 px through the label.
2. Use the same look for any other opt-in checkbox on the site if it shares this style (sign-up form), only if trivial.
3. A test that the unchecked input has `bg-white` + dark border classes and is not checked by default. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## Hard rules
- No deploy (HQ deploys). Don't change the checkbox text, default (unticked) or consent logic. Be fast.
- Update `docs/STATUS.md` and the Result below.

## Result
- `components/booking/EmbedBooking.tsx`: opt-in checkbox drawn explicitly via exported `SMS_OPTIN_BOX_CLASS`: `appearance-none size-6 rounded-md bg-white border-2 border-slate-700` unchecked; checked = accent fill + accent border + inline SVG white tick; `cursor-pointer`; visible focus ring. Still a real `<input type="checkbox" name="smsOptIn">`, same label, text, default (unticked) and consent logic. Tap target is the whole label row.
- `IntakeForm` and `BookingSheet` already share the hand-drawn `.sms-optin-box` CSS (white, dark border), so no change there.
- Test added in `lib/booking/sms-consent.test.ts` (bg-white + dark border classes, default unticked).
- Checks: lint, typecheck, test (732 pass), build all green. Not viewed in a real browser; check /book/royal-fades after HQ deploys. Not deployed.

**HQ review (2026-11-29): PASS.** HQ re-ran 732/732, lint, typecheck, build; viewed at 380 px locally: white box, dark border, Terms/Privacy line under it. Ready to deploy with r74.
