# Run 84c (Grok): fix the production build error from r84b
- From: HQ review (FAIL on r84b).

`npm run build` fails during "Running TypeScript":
```
lib/site/follows-you.test.ts(186,9): error TS2769: No overload matches this call.
  Argument of type '{ site: TenantSite; }' is not assignable to parameter of type 'Attributes & { site: TenantSite; children: ReactNode; }'.
  Property 'children' is missing in type '{ site: TenantSite; }' but required in type '{ site: TenantSite; children: ReactNode; }'.
```
Fix the test (pass `children`, or render the component the right way) without changing app behaviour. Also check why `npm run typecheck` passed but the build's type check did not (tsconfig include/exclude for test files) and make `npm run typecheck` catch the same errors as the build, if that's a one-line config change; otherwise just note it.

## Done means
`npm run build` green (paste the last lines), `npm run lint`, `npm run typecheck`, `npm test` pass. Result + STATUS updated. **Always run `npm run build` before reporting done.**

## Result

The production build type-checks again. Only the test render changed. The chair, the shop copy, and `BookingProvider` itself are unchanged.

**Files:** `lib/site/follows-you.test.ts`. `BookingProvider` is rendered with `BarberFilmScene` as an extra `createElement` argument. A narrow cast makes `children` optional on that call so React 19's types and `react/no-children-prop` both accept it (same pattern as `tests/unit/site-booking-buttons.test.ts`).

**Why typecheck looked clean in r84b:** It is not an include/exclude gap. `tsconfig.json` includes `**/*.ts` and `**/*.tsx` and excludes only `node_modules`. Before the fix, `npx tsc --noEmit --pretty false` and the same command with `--incremental false` both printed `lib/site/follows-you.test.ts(186,9): error TS2769`. `npm run typecheck` is `next typegen && tsc --noEmit`, so it sees that error. Next.js 16.4 runs the build's TypeScript step with the project `tsc` CLI (`experimental.useTypeScriptCli` defaults to true). That CLI checks the whole tsconfig, including tests. The older in-process checker drops diagnostics from `*.test.*` and `*.spec.*`; this build does not use it (the HQ message is the CLI's `file(line,col): error TS…` form). No one-line tsconfig change. The r84b "typecheck clean" was not reproduced — the check likely ran before this `createElement` was saved (Vitest does not typecheck), or a stale gitignored `*.tsbuildinfo` was reused.

**Checked:** `npm run lint` exit 0. `npm run typecheck` exit 0 (`Types generated successfully`, tsc silent). `npm test` 795 passed (77 files). `npm run build` exit 0. Last lines:

```
✓ Generating static pages using 7 workers (72/72) in 1336ms
  Finalizing page optimization ...
…72 routes…
ƒ Proxy (Middleware)

○  (Static)             prerendered as static content
◐  (Partial Prerender)  prerendered as static HTML with dynamic server-streamed content
ƒ  (Dynamic)            server-rendered on demand
```

TypeScript step: `Finished TypeScript in 5.7s`.

**Left:** HQ reviews WEB-101 (runs 84, 84b, 84c) and deploys to TEST. Not deployed.

HQ review (2026-11-30): **PASS**. HQ re-ran lint, typecheck, 795 tests and `npm run build` (72/72 pages). Deployed TEST (commit 5bb2726): smoke 16 passed; /s/northline-film shows the chair section with shop copy. LIVE after owner OK.
