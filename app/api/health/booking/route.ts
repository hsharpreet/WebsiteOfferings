import { connection, NextResponse } from "next/server";
import { selfTestAndAlert } from "@/lib/booking/alerts";
import type { SelfTestResult } from "@/lib/booking/self-test";

/** Public, so one run is reused for 30 s: repeated calls cannot hammer the database. */
const REUSE_MS = 30_000;
let last: { at: number; result: Promise<SelfTestResult> } | null = null;

/** GET /api/health/booking (WEB-089 step 8). 503 when down, so an uptime ping notices. */
export async function GET() {
  await connection();
  if (!last || Date.now() - last.at >= REUSE_MS) last = { at: Date.now(), result: selfTestAndAlert() };
  const result = await last.result;
  return NextResponse.json(result, {
    status: result.booking === "down" ? 503 : 200,
    headers: { "Cache-Control": "no-store" },
  });
}
