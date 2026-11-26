import { connection, NextResponse } from "next/server";
import pkg from "@/package.json";

const DB_TIMEOUT_MS = 2_000;

type DbStatus = "ok" | "degraded" | "skipped";

/**
 * Lightweight read-only Supabase liveness ping using the public anon key (never service-role).
 * Times out in 2 s and never exposes URLs, keys, or upstream error bodies.
 */
async function checkSupabaseReadOnly(): Promise<DbStatus> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!base || !anonKey) return "skipped";

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), DB_TIMEOUT_MS);
  try {
    const res = await fetch(`${base.replace(/\/+$/, "")}/rest/v1/`, {
      method: "GET",
      headers: { apikey: anonKey, Accept: "application/openapi+json" },
      cache: "no-store",
      signal: controller.signal,
    });
    return res.status < 500 ? "ok" : "degraded";
  } catch {
    return "degraded";
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Public liveness endpoint (WEB-029).
 * Returns { ok: true, version, db } with no secrets, no caching, and no database writes.
 */
export async function GET() {
  await connection();
  const db = await checkSupabaseReadOnly();
  return NextResponse.json({ ok: true, version: pkg.version, db }, { headers: { "Cache-Control": "no-store" } });
}
