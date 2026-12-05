/** Sentry on the edge runtime (WEB-130). Empty NEXT_PUBLIC_SENTRY_DSN = off. */
import * as Sentry from "@sentry/nextjs";
import { sentryOptions } from "./lib/observability/sentry-options";

const options = sentryOptions(process.env.NEXT_PUBLIC_SENTRY_DSN, process.env.NEXT_PUBLIC_APP_URL);
if (options) Sentry.init(options);
