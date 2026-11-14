import { connection, NextResponse } from "next/server";
import { openSlots } from "@/lib/demo-shop/service";
import { slotDays } from "@/lib/demo-shop/slots";

/** Open times for the demo shop. Never cached (CLAUDE.md rule 6). */
export async function GET() {
  // Availability is read at request time, never at build time.
  await connection();
  try {
    const { slots, source } = await openSlots();
    return NextResponse.json({ days: slotDays(slots), source }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    console.error("[demo-shop] slots failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
