# E3 · Lead email wording editable from HQ Control (WebsiteOfferings side)
- From: owner Tg 2007 (2026-12-11): "move the email wording into the HQ dashboard under Bookfront settings and have a little edit icon there … if I ever want to edit the wording for a custom AI receptionist or business website with a booking system".

## Steps
- [x] 1. Store the editable parts of the lead email in `app_settings` (key `lead_email_template`, JSON): subject (both / website only / AI only), greeting/intro paragraph, the "Website or booking system" block, the "Custom AI receptionist" block, and the closing. Placeholders allowed: `{business}` only. Missing or invalid → the current text in `lib/leads/info-email.ts` (keep it as the default). The send route reads it on every send (no restart, no midnight job).
- [x] 2. `GET /api/hq/settings` returns `leadEmailTemplate: {fields, updatedAt, updatedBy, isDefault}`; `POST` accepts `leadEmailTemplate` (or `leadEmailTemplateReset: true`). Validation: plain text, each field ≤ 600 chars (subject ≤ 120), no line breaks in subject, only the `{business}` placeholder, and refuse any of the banned overclaims ("day or night", "24/7", "24x7", "always on", "every call", "never miss") with a clear 400 message. The footer (address, unsubscribe line) and the links stay fixed in code and cannot be edited. Tests; `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`. Tick; `## Result` with the JSON shape for the HQ dashboard job.

## Rules
- No deploy, no migration (app_settings exists). Stop and write Result if near the $2 cap.

## Result
Both steps done (built as WEB-153).

**Changed:** new `lib/leads/lead-email-template.ts` (defaults = the old wording, validation, `{business}` fill), `lib/leads/lead-email-template-store.ts` (app_settings read/write, falls back to defaults), `lib/leads/info-email.ts` (takes the template), `app/api/leads/email/route.ts` (reads it on every send), `app/api/hq/settings/route.ts` (GET/POST), tests `tests/unit/lead-email-template.test.ts` and `hq-settings-route.test.ts`, allowlist in `lib/i18n/pricing-table.test.ts`.

**JSON shape for the HQ dashboard job** (Bearer `HQ_SETTINGS_SECRET`):
- `GET /api/hq/settings` adds `leadEmailTemplate: { fields: { subjectWebsite, subjectAi, subjectBoth, intro, websiteBlock, aiBlock, closing }, updatedAt, updatedBy, isDefault }`.
- `POST { leadEmailTemplate: { all 7 fields } }` saves; `POST { leadEmailTemplateReset: true }` goes back to the default. Both return the full settings.
- Bad input: `400 { error: "bad_template", message, field }`. Limits: subjects 120 chars and one line, other fields 600, plain text (no `<` `>`), only `{business}`; banned: day or night, 24/7, 24x7, always on, every call, never miss.
- `intro` and `closing` may hold line breaks. Fixed in code: prices line, contact line, unsubscribe line, address footer.

**Checked:** tsc, lint, vitest (1263 pass), build. Mocks only; no real database or email send.
**Left:** the edit screen (pencil icon) in the HQ dashboard; qa-tester pass.
