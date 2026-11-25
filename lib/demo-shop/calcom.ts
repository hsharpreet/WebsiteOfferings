/**
 * Cal.com's public API for Harpreet's "Free 15-min Bookfront call" event. No key is needed: these
 * are the same calls Cal.com's own booking page makes. Cal.com stays the calendar of record, so a
 * time booked here cannot also be booked by the phone agent or on cal.com.
 * Every function returns null/false on failure instead of throwing; callers fall back.
 */
import { DEMO_SHOP } from "@/lib/demo-shop/reminders";

const BASE = "https://api.cal.com/v2";
const TIMEOUT_MS = 8000;

async function cal<T>(path: string, version: string, init?: RequestInit): Promise<T | null> {
  try {
    const res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: { "cal-api-version": version, "Content-Type": "application/json", ...(init?.headers ?? {}) },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    const json = (await res.json()) as { status?: string; data?: T; error?: { message?: string } };
    if (!res.ok || json.status !== "success") {
      console.error("[calcom]", path.split("?")[0], res.status, json.error?.message ?? "");
      return null;
    }
    return json.data ?? null;
  } catch (err) {
    console.error("[calcom] unreachable", path.split("?")[0], err);
    return null;
  }
}

/** Open start times (UTC ISO strings) between two calendar dates, inclusive. Null when Cal.com is unreachable. */
export async function calSlots(fromDate: string, toDate: string, eventTypeSlug: string = DEMO_SHOP.calEventSlug): Promise<string[] | null> {
  const q = new URLSearchParams({
    eventTypeSlug,
    username: DEMO_SHOP.calUsername,
    start: fromDate,
    end: toDate,
  });
  const data = await cal<Record<string, { start: string }[]>>(`/slots?${q}`, "2024-09-04");
  if (!data) return null;
  return Object.values(data)
    .flat()
    .map((s) => new Date(s.start).toISOString())
    .sort();
}

export interface CalBooking {
  uid: string;
  meetingUrl: string;
}

export async function calBook(input: { startIso: string; name: string; email: string; phone: string; eventTypeSlug?: string }): Promise<CalBooking | null> {
  const data = await cal<{ uid: string; meetingUrl?: string; location?: string }>("/bookings", "2024-08-13", {
    method: "POST",
    body: JSON.stringify({
      start: input.startIso,
      eventTypeSlug: input.eventTypeSlug || DEMO_SHOP.calEventSlug,
      username: DEMO_SHOP.calUsername,
      attendee: { name: input.name, email: input.email, timeZone: DEMO_SHOP.timeZone, phoneNumber: input.phone, language: "en" },
      metadata: { source: "bookfront-demo-shop" },
    }),
  });
  return data?.uid ? { uid: data.uid, meetingUrl: data.meetingUrl ?? data.location ?? "" } : null;
}

/** Moves a booking. Cal.com gives the moved booking a new uid. */
export async function calReschedule(uid: string, startIso: string): Promise<CalBooking | null> {
  const data = await cal<{ uid: string; meetingUrl?: string; location?: string }>(`/bookings/${encodeURIComponent(uid)}/reschedule`, "2024-08-13", {
    method: "POST",
    body: JSON.stringify({ start: startIso, reschedulingReason: "Moved by the guest from the Bookfront demo shop" }),
  });
  return data?.uid ? { uid: data.uid, meetingUrl: data.meetingUrl ?? data.location ?? "" } : null;
}

export async function calCancel(uid: string): Promise<boolean> {
  const data = await cal<unknown>(`/bookings/${encodeURIComponent(uid)}/cancel`, "2024-08-13", {
    method: "POST",
    body: JSON.stringify({ cancellationReason: "Cancelled by the guest from the Bookfront demo shop" }),
  });
  return data !== null;
}
