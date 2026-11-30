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
