import type { Interval } from "@/lib/booking/slots";
import type { TenantSite } from "@/lib/site/types";
import { windowsFor } from "@/lib/booking/slots";

/** Small deterministic PRNG so a demo day always shows the same bookings. */
function seeded(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * Fake existing bookings for the demo so the calendar looks like a real, busy shop.
 * Replaced by a Supabase query of `appointments` in week 5.
 */
export function demoBusy(site: TenantSite, date: string): Record<string, Interval[]> {
  const out: Record<string, Interval[]> = {};
  for (const member of site.staff) {
    const rand = seeded(`${site.slug}:${member.id}:${date}`);
    const busy: Interval[] = [];
    for (const w of windowsFor(site, member, date)) {
      for (let t = w.start; t < w.end; t += 30) {
        if (rand() < 0.45) busy.push({ start: t, end: t + 30 });
      }
    }
    out[member.id] = busy;
  }
  return out;
}
