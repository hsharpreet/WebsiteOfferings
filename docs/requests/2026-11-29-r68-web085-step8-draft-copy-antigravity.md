# Run 68 (Antigravity): WEB-085 step 8 — `scripts/draft-copy.mjs` (client site copy draft)
- From: HQ queue. WEB-085 in Ready; steps 5–7 (Run 66) and 11/14/16 (Run 67) PASS. Step 8 as written in `docs/specs/WEB-085-client-template.md`.
- Agent: lead

## Do
1. `scripts/draft-copy.mjs <intake.json> [--client lib/clients/<slug>.ts] [--dry-run]`: builds a prompt from the intake (business type, services, tone, city, languages) and asks **Claude Haiku** (latest Haiku model id per the repo's existing Anthropic usage; check how the repo already calls Anthropic and reuse it) for: hero headline + subline, about (60–90 words), 3–5 FAQ, one blurb per service — **EN, FR, ES**, Canadian spelling, no invented prices/awards/years/claims not in the intake.
2. Writes the draft into the client file in a clearly marked `draftCopy` block (or the existing copy fields if the type already has them) for human review; never overwrites reviewed copy without `--force`.
3. `--dry-run` prints the prompt and makes **no API call**. Uses the existing `ANTHROPIC_API_KEY` (no new env var); fails with a clear message if it's missing. Never prints the key.
4. Tests: prompt building, output parsing/validation (rejects missing languages, prices not in the intake, over-length), file write/`--force`, with the API **mocked**. **No real API call in tests or in this run.**
5. `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`. Tick step 8; STATUS "Next step". Document usage in `docs/playbook/DELIVERY.md`.

## Hard rules
- **No real Anthropic calls in this run** (HQ does one sample call later). No deploy. No real client data in git.
- Update `docs/STATUS.md` and the Result below.

## Result

### What changed
- `lib/site/types.ts`: added `DraftCopy`, `DraftCopyLocale` (`"en" | "fr" | "es"`), and `DraftCopyLocaleContent` types.
- `lib/site/draft-copy.ts`: pure module implementing:
  - `buildCopyPrompt(intake)` — builds system + user prompts and strict JSON schema (`DRAFT_COPY_SCHEMA`) from intake business type, services, tone (`feelWords`), city, hours/policies, and languages; instructs Claude Haiku to output EN (Canadian spelling), FR, and ES (hero headline + subline, 60–90 word about, 3–5 FAQ, one blurb per service) with prompt-injection and anti-hallucination guardrails (no invented prices, awards, founding years, or experience claims).
  - `resolveCopyModel(env)` — uses existing `ANTHROPIC_COPY_MODEL` (already in `.env.example`) defaulting to `claude-haiku-5-5` (matching `lib/leads/judge.ts`).
  - `parseAndValidateDraftCopy(raw, intake)` — parses JSON (including fenced JSON), rejects missing EN/FR/ES locales, enforces length/word-count/FAQ-count bounds, verifies one blurb per intake service with no unknown services, and rejects prices, founding years, experience claims, awards, and US spellings not present in the intake.
  - `draftCopyWithClient(intake, { client, model })` — calls `@anthropic-ai/sdk` `messages.create` with `output_config: { effort: "low", format: { type: "json_schema", schema } }` (same pattern as `lib/leads/judge.ts`) and validates the response.
  - `checkClientFileWritable` & `applyDraftCopyToClientFile` — writes a clearly marked `// BEGIN DRAFT COPY` … `// END DRAFT COPY` (`export const draftCopy: DraftCopy`) block and merges the `DraftCopy` type import; refuses to overwrite reviewed copy (files without a `DRAFT:` placeholder or with `indexable: true`) or an existing `draftCopy` block unless `--force` is passed.
- `scripts/draft-copy.mjs`: CLI `node scripts/draft-copy.mjs <intake.json> [--client lib/clients/<slug>.ts] [--dry-run] [--force]` loading `lib/site/intake.ts` and `lib/site/draft-copy.ts` via `esbuild` (matching `scripts/new-client.mjs`). `--dry-run` prints the prompt with no API call and no file writes. Uses existing `ANTHROPIC_API_KEY` (no new env var), fails clearly if missing, checks target file writability before making any API call, and never prints the key.
- `lib/site/draft-copy.test.ts`: 21 unit & CLI tests covering prompt building, model resolution, output parsing/validation (missing languages, invented prices across EN/FR/ES formats, over/under-length, missing/unknown services, invented years/awards/US spellings, and allowed intake notes), mocked Haiku API calls, file write / `--force` protection, `--dry-run`, missing `ANTHROPIC_API_KEY`, and key non-leakage. **Zero real API calls.**
- `docs/playbook/DELIVERY.md`: documented `scripts/draft-copy.mjs` usage, flags, validation, and human review workflow under Generator and client files (WEB-085 steps 5–8).
- `docs/specs/WEB-085-client-template.md`, `docs/STATUS.md`, `docs/BOARD.md`: ticked step 8 and updated next steps and board summary.

### How it was checked
- `node scripts/draft-copy.mjs docs/playbook/sample-intake.json --dry-run` (exited 0, printed prompt, no API call, no files written)
- `npm run lint`: 0 errors, 0 warnings
- `npm run typecheck`: clean (`next typegen && tsc --noEmit`)
- `npm test`: 68 test files passed, 706/706 tests passed (+21 new; all API calls mocked)
- `npm run build`: green (69 routes + Proxy)

### What's left
- HQ runs one live sample call of `scripts/draft-copy.mjs` against a sample/client intake when ready to verify real Haiku output quality.
- No deploy in this run; no real client data added to git. Remaining non-owner WEB-085 steps: 13, 18, 19, 21, 22, 24–25.

**HQ review (2026-11-29): PASS.** HQ re-ran: 706/706 tests, lint ok, typecheck ok. Model default claude-haiku-5-5 (same as leads judge); no real API call made. HQ live sample call queued (cents).
