# Leads: newest first in Completed/Follow-ups, and one search across all lists (phone + name)
- From: owner via Telegram, 2026-12-02 20:43 UTC (msg 1188). Owner approved live release with tonight's batch.
- Agent: frontend-dev + backend-dev (small). Run AFTER r97 (same files).

## Owner's words
"The list when it goes to completed or follow-ups, it is in the ascending order of when we call them. It needs to be in the opposite; the last one should be the first one on the list."
"We also need the ability to search the businesses by the phone number because we have received callbacks for the people who could not attend, and it's really hard to find out which business is calling us back. So let's put a search feature on the top which would search in all the lists at the same time quickly. This would help us narrow down, find the business, add the notes ..."

## Do
1. `/leads` Completed and Follow-up lists: sort by the last call/update time, newest first. Other lists keep their current order.
2. A search box at the top of `/leads` (EN/FR/ES placeholder: "Search by phone or business name"). It searches every list at once: To call, Follow-ups, Completed, and any other tab.
   - Phone match ignores formatting: digits only, last 7 or 10 digits match ("4035550123", "(403) 555-0123", "555-0123", "+1 403…" all find the same lead). Also match business name, owner name and notes (case-insensitive).
   - Results show as normal lead cards with a small tag for which list each is in, so notes and outcome can be edited right there. Clearing the box returns to the normal view. Results appear while typing (debounced about 200 ms). It must stay fast with a few thousand leads (search server-side or on the already-loaded data, whichever the page uses now; the same leads password protects it).
3. Tests: newest-first order, phone formats, name/notes match, cross-list results, empty query.
4. Screenshots (1280 and 380 px) of a search by phone into `docs/test-reports/2026-12-02-r98/`.

## Rules
No deploy, no texts. Lint, typecheck, full tests. Update `docs/STATUS.md`, add `## Result` here.

## Result
- **Files changed:**
  - `lib/leads/types.ts` — added `updated_at` to `Lead` and `LEAD_COLUMNS` (existing column from `0004_leads.sql`, no migration needed) plus optional `owner_name`.
  - `app/api/leads/text-info/route.ts` — included `updated_at: at` on the fallback lead payload after sending an info text.
  - `lib/leads/list-filter.ts` — added `leadActivityMs`, `sortNewestFirst`, and `sortForFilter` so `completed` and `follow_up` sort by last call/update time newest first while `to_call` and `all` keep their existing order.
  - `lib/leads/search.ts` — new pre-indexed cross-list search helper (`SEARCH_DEBOUNCE_MS = 200`, `SEARCH_RESULT_LIMIT = 100`, `indexLeadsForSearch`, `searchIndexedLeads`, `searchLeads`): ignores phone formatting and `+1` prefixes, matches last 7 or 10 digits (plus alternate numbers in notes), and matches business name, owner name, and notes case-insensitively without false digit matches on alphanumeric names.
  - `lib/i18n/leads-list.ts` — added EN/FR/ES search placeholder (`"Search by phone or business name"` / `"Rechercher par téléphone ou nom d'entreprise"` / `"Buscar por teléfono o nombre del negocio"`), label, Clear button, match count, empty state, and show-all strings.
  - `components/leads/LeadsView.tsx` — added the top search bar (debounced 200 ms, immediate clear) searching every list at once from any tab, rendering normal editable `LeadCard`s with a list tag (`To call` / `Follow-ups` / `Completed`) and visible phone line in the header, updating list tags live on Save, and sorting Completed & Follow-ups newest first via `sortForFilter`.
  - `app/globals.css` — styled `.leads-search-bar`, `.leads-search-clear`, `.leads-search-meta`, `.leads-head-phone`, and light/dark `.leads-list-tag` pills (`to_call`, `follow_up`, `completed`).
  - Tests: `lib/leads/search.test.ts` (new), `lib/leads/list-filter.test.ts`, and `tests/unit/leads-call-lists.test.ts`.
  - Docs & screenshots: `docs/BOARD.md` (`WEB-117` in Review), `docs/STATUS.md`, and screenshots in `docs/test-reports/2026-12-02-r98/`.
- **How it was checked:**
  - `npm run lint`: 0 errors, 0 warnings.
  - `npx tsc --noEmit`: clean.
  - `npm test`: **904 passed (88 files)** (+9 tests covering newest-first Completed/Follow-ups order vs preserved To call/All order, all phone formats including 10-digit/7-digit/`+1`/formatted/notes numbers, case-insensitive business name/owner/notes matching, cross-list tags, inline edit & live tag update, empty/cleared query, EN/FR/ES placeholders, and 3,000-lead search speed).
  - `npm run build`: green (81 static pages + Proxy).
  - Headless Chrome screenshots at 1280 px and 380 px (mocked `/api/leads`, no real texts, 0 px horizontal overflow, 0 console/page errors):
    - `docs/test-reports/2026-12-02-r98/leads-phone-search-1280.png`
    - `docs/test-reports/2026-12-02-r98/leads-phone-search-380.png`
- **What's left:**
  - HQ reviews the diff and screenshots in `docs/test-reports/2026-12-02-r98/`, then deploys live with tonight's batch (owner pre-approved; no deploy and no texts sent in this run).
