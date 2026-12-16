import { inhouseBookingOff } from "@/lib/booking/kill-switch";
import { normalizeHost }from "@/lib/site/host";
import type { TenantSite } from "@/lib/site/types";

/** Hosts where every shop with a booking page can be booked, so the flow can be tried. */
const TEST_HOSTS: ReadonlySet<string> = new Set([
  "localhost",
  "127.0.0.1",
  "bookfront-test.truagenticai.com",
  "bookfront-test.bookfront.ca",
  "test.bookfront.ca",
]);
const LIVE_HOSTS: ReadonlySet<string> = new Set(["bookfront.ca", "www.bookfront.ca"]);

/**
 * Whether /api/book may save for this shop (security review M2). SERVER ONLY.
 * Live: only a real shop with `onlineBooking: true`. TEST host and localhost: any shop with booking.
 * `host` is the Host header (what Traefik routes on). A deploy whose NEXT_PUBLIC_APP_URL is the
 * live site never counts as a test host, whatever the header says.
 */
export function bookingOpen(
  site: TenantSite,
  host: string | null,
  env: Record<string, string | undefined> = process.env,
): boolean {
  if (site.simple && !site.simple.booking) return false;
  if (inhouseBookingOff(site.slug, env)) return false;
  // Bracket access so the value is read at run time, not baked in at build time.
  const appHost = normalizeHost(env["NEXT_PUBLIC_APP_URL"]);
  if (TEST_HOSTS.has(normalizeHost(host)) && !LIVE_HOSTS.has(appHost)) return true;
  return !site.isDemo && site.onlineBooking === true;
}
