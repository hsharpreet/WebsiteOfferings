/**
 * One set of Sentry settings for the browser, Node and edge runtimes (WEB-130).
 * Errors only: no Session Replay, no session pings, no personal data. Off when the DSN is empty.
 */
import type * as Sentry from "@sentry/nextjs";
import { scrubBreadcrumb, scrubEvent } from "./scrub";

type Options = NonNullable<Parameters<typeof Sentry.init>[0]>;

const SESSION_INTEGRATIONS = new Set(["BrowserSession", "ProcessSession"]);

/** "test" for the test site and local runs, "production" only for bookfront.ca and its subdomains. */
export function sentryEnvironment(hostOrUrl: string | undefined): "production" | "test" {
  const host = (hostOrUrl ?? "").replace(/^https?:\/\//, "").split(/[/:]/)[0].toLowerCase();
  const live = host === "bookfront.ca" || (host.endsWith(".bookfront.ca") && !/^(test|bookfront-test)\./.test(host));
  return live ? "production" : "test";
}

/** Null means "do not start Sentry". */
export function sentryOptions(dsn: string | undefined, hostOrUrl: string | undefined): Options | null {
  const clean = dsn?.trim();
  if (!clean) return null;
  return {
    dsn: clean,
    environment: sentryEnvironment(hostOrUrl),
    tracesSampleRate: 0.1,
    // Sentry 11 replaced `sendDefaultPii: false` with these switches.
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false,
      databaseQueryData: false,
      stackFrameVariables: false,
      queues: false,
      genAI: { inputs: false, outputs: false },
      mcp: { inputs: false, outputs: false },
    },
    integrations: (defaults) => defaults.filter((i) => !SESSION_INTEGRATIONS.has(i.name)),
    beforeSend: (event) => scrubEvent(event),
    beforeSendSpan: (span) => scrubEvent(span),
    beforeBreadcrumb: (breadcrumb) => scrubBreadcrumb(breadcrumb),
  };
}
