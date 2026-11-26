# Run 38 (Claude): fix the welcome email after the product rename (r37), and remove other name-based checks

- From: HQ, 2026-11-26. This is a follow-up to r37 ("Names go"), found by HQ's test run.

## What HQ found
After r37, `npx vitest run` has 1 failure: `lib/customer-emails.test.ts > welcomes the customer with what they ordered and the details link`.
Cause: `lib/customer-emails.ts:22` does `record.ordered.includes("website")` (lowercase). The old name "Business website" matched, but the new "Custom Website" doesn't. So a **website customer now gets the AI Receptionist welcome email**: no details link, and step 2 says "We set up your Custom AI Receptionist". Line 23 `includes("Custom AI Receptionist")` is fragile too.

## Do
1. Fix the welcome email so it works for the new names **and** for rows saved before the rename (old names: "Business website", "Business Website + Text Reminders", and any FR/ES names that could be in `ordered`). Prefer deciding from a stable plan key if the record has one. Otherwise use a case-insensitive match that covers old and new names.
2. Search the whole codebase for other places that decide behaviour from a product **display name** (`includes(`, `===`, `startsWith(` on `ordered`, plan names, line-item names). This covers signup-notify, signup-sms, the Stripe webhook, onboarding, leads, admin and emails. Fix them the same way, and list each in the Result.
3. Add tests:
   - a new-name website order gets the website email with the details link;
   - an old-name website order (saved before the rename) still works;
   - an AI-only order gets the AI text.

## Hard rules
- Don't change the product names or any user-visible wording from r37. Don't change stored keys.
- lint, typecheck, all tests and `npm run build` must pass. **Run them.** If you can't run commands, say so plainly in the Result.

## Done means
- [ ] `npx vitest run` passes with 0 failures, including the new tests.
- [ ] Every other name-based check found is listed and fixed.
- [ ] `## Result` filled in below.

## Result
**Changed:** `lib/signup-notify.ts` (new `orderedKinds()`: case-insensitive, covers old "Business website"/"Business Website + Text Reminders", new names, FR/ES words; `buildSignupEmail` uses it), `lib/customer-emails.ts` (welcome email uses it; also the "months prepaid" check), `lib/customer-emails.test.ts` (new-name website, 4 old/ES-name website, AI-only tests).
**Why not a plan key:** `SignupRecord` has no plan key, only the `ordered` text, so a tolerant match was used. Stored keys and wording untouched. An unrecognised name falls back to the website email.
**Other name-based checks found:** only `signup-notify.ts` `buildSignupEmail` (`includes("Custom AI Receptionist")`, fixed). Searched app/lib/components (webhook, onboarding, leads, admin, sms): the rest decide from metadata keys (`plan`, `addons`), not display names.
**Checked:** `npx vitest run` 37 files / 392 tests pass; lint clean; `tsc --noEmit` clean; `npm run build` OK.
**Left:** nothing.
