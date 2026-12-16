/**
 * In-house booking kill switch (WEB-089 step 8). SERVER ONLY.
 * BOOKING_INHOUSE_OFF = shop slugs separated by commas, or "all". Empty = in-house booking stays on.
 * Read at run time: changing it needs a restart, not a code deploy.
 */
export function inhouseBookingOff(slug: string, env: Record<string, string | undefined> = process.env): boolean {
  const off = (env["BOOKING_INHOUSE_OFF"] ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  return off.includes("all") || off.includes(slug.toLowerCase());
}
