import * as Sentry from "@sentry/nextjs";

export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") await import("./sentry.server.config");
  if (process.env.NEXT_RUNTIME === "edge") await import("./sentry.edge.config");
}

/** Errors from pages, server components, route handlers and the proxy. Does nothing when Sentry is off. */
export const onRequestError = Sentry.captureRequestError;
