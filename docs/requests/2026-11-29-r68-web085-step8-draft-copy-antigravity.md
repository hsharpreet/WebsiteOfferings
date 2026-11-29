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
