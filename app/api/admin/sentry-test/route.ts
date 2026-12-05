import * as Sentry from "@sentry/nextjs";
import { connection, NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_COOKIE,
  ADMIN_RESPONSE_HEADERS,
  adminEnabled,
  isAdminCookieValid,
} from "@/lib/admin/auth";

/**
 * Sends one test error to Sentry and logs what the ingest call answered (WEB-130).
 * Locked twice: 404 unless SENTRY_TEST_ROUTE=1 on the server (off by default), then the /admin cookie.
 */
const json = (body: object, status = 200) => NextResponse.json(body, { status, headers: ADMIN_RESPONSE_HEADERS });

export async function GET(req: NextRequest) {
  await connection();
  if (process.env.SENTRY_TEST_ROUTE !== "1" || !adminEnabled()) return json({ error: "not_configured" }, 404);
  if (!isAdminCookieValid(req.cookies.get(ADMIN_COOKIE)?.value)) return json({ error: "unauthorised" }, 401);

  const client = Sentry.getClient();
  if (!client) return json({ error: "sentry_off" }, 503);

  const statuses = new Map<string, number | undefined>();
  const stop = client.on("afterSendEvent", (event, response) => {
    if (event.event_id) statuses.set(event.event_id, response.statusCode);
  });
  const eventId = Sentry.captureException(new Error("Bookfront Sentry test error"));
  await Sentry.flush(5000);
  stop();

  const ingestStatus = statuses.get(eventId) ?? null;
  console.log(`[sentry-test] event ${eventId} ingest status ${ingestStatus ?? "none"}`);
  return json({ eventId, ingestStatus }, ingestStatus === 200 ? 200 : 502);
}
