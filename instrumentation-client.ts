/** Sentry in the browser (WEB-130). The DSN is fixed at build time; empty = off. */
import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "./lib/observability/sentry-options";

const options = sentryOptions(process.env.NEXT_PUBLIC_SENTRY_DSN, window.location.hostname);
if (options) Sentry.init(options);

export const onRouterTransitionStart = Sentry.captureRouterTransitionStart;
