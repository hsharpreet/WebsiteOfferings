import { connection, NextResponse, type NextRequest } from "next/server";
import { DEMO_SHOP, type BookingLocale } from "@/lib/demo-shop/reminders";
import { openSlots } from "@/lib/demo-shop/service";
import { slotDays } from "@/lib/demo-shop/slots";

/** Open times for the demo shop. Never cached (CLAUDE.md rule 6). */
export async function GET(req: NextRequest) {
  // Availability is read at request time, never at build time.
  await connection();
  const type = req.nextUrl.searchParams.get("type") === "appt_30" ? "appt_30" : "call_15";
  const lang = req.nextUrl.searchParams.get("lang");
  const locale: BookingLocale = type === "appt_30" && (lang === "fr" || lang === "es") ? lang : "en";
  try {
    const { slots, source } = await openSlots(new Date(), type);
    return NextResponse.json({ days: slotDays(slots, DEMO_SHOP.timeZone, locale), source }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[demo-shop] slots failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
