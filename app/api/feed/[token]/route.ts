import { bookingRepoAvailable, getBookingRepo } from "@/lib/booking/get-repo";
import { getBookingSite } from "@/lib/booking/settings-store";
import { buildShopFeed, feedRange } from "@/lib/calendar/feed";
import { feedConfigured, feedVersion, readFeedToken } from "@/lib/calendar/feed-token";

/**
 * GET /api/feed/<token>[.ics]: a shop's (or one staff member's) bookings as a calendar
 * subscription (WEB-018, ADR 0010). Public URL; the signed token is the only credential.
 * Holds personal data, so it is never cached or indexed.
 */

const PRIVATE = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" };

const fail = (status: 404 | 503) =>
  new Response(status === 404 ? "Not found" : "Unavailable", { status, headers: PRIVATE });

export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }): Promise<Response> {
  if (!feedConfigured() || !bookingRepoAvailable()) return fail(503);
  const target = readFeedToken((await params).token.replace(/\.ics$/, ""));
  if (!target) return fail(404);

  // An error must be a 503, never an empty calendar: that would clear the subscriber's events.
  try {
    if (target.version !== (await feedVersion(target.shop))) return fail(404);
    // Strict read: a failed one is a 503, never a stale staff list.
    const site = await getBookingSite(target.shop);
    if (!site) return fail(404);
    // Removing someone from the shop also turns off their personal link.
    if (target.staffId !== "all" && !site.staff.some((m) => m.id === target.staffId)) return fail(404);
    const now = new Date();
    const { from, to } = feedRange(site.timezone, now);
    const staffId = target.staffId === "all" ? undefined : target.staffId;
    const bookings = await getBookingRepo().listForShop(site.slug, from, to, staffId);
    return new Response(buildShopFeed(site, bookings, target.staffId, now), {
      headers: {
        ...PRIVATE,
        "Content-Type": "text/calendar; charset=utf-8",
        "Content-Disposition": 'inline; filename="bookings.ics"',
      },
    });
  } catch (error) {
    // The token is a credential: it is never logged.
    console.error("[feed] read failed", error instanceof Error ? error.name : "unknown");
    return fail(503);
  }
}
