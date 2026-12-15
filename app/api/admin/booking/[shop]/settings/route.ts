import { connection, NextResponse, type NextRequest } from "next/server";
import { ADMIN_COOKIE, ADMIN_RESPONSE_HEADERS, adminEnabled, isAdminCookieValid } from "@/lib/admin/auth";
import { parseSettings, settingsFromSite } from "@/lib/booking/settings";
import { readSettings, SettingsNotReady, writeSettings } from "@/lib/booking/settings-store";
import { getSite } from "@/lib/site/get-site";
import { localNow } from "@/lib/time/local";

/**
 * GET + PUT one shop's booking settings (WEB-089 step 6a). Needs the bf_admin cookie (WEB-081).
 * GET returns the saved settings, or what the site config says today (`source: "default"`).
 */
type Context = { params: Promise<{ shop: string }> };

const reply = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: ADMIN_RESPONSE_HEADERS });

/** The refusal to send, or null when the request is from the signed-in owner. */
function refusal(req: NextRequest) {
  if (!adminEnabled()) return reply({ error: "not_configured" }, 404);
  if (!isAdminCookieValid(req.cookies.get(ADMIN_COOKIE)?.value)) return reply({ error: "unauthorised" }, 401);
  return null;
}

export async function GET(req: NextRequest, { params }: Context) {
  await connection();
  const refused = refusal(req);
  if (refused) return refused;
  const site = await getSite((await params).shop);
  if (!site) return reply({ error: "not_found" }, 404);
  const today = localNow(site.timezone).date;
  try {
    const saved = await readSettings(site.slug);
    const settings = saved
      ? { ...saved, closedDates: saved.closedDates.filter((d) => d >= today) }
      : settingsFromSite(site, today);
    return reply({ shop: site.slug, source: saved ? "saved" : "default", settings });
  } catch (err) {
    console.error("[admin] booking settings read failed", err);
    return reply({ error: "failed" }, 500);
  }
}

export async function PUT(req: NextRequest, { params }: Context) {
  await connection();
  const refused = refusal(req);
  if (refused) return refused;
  const site = await getSite((await params).shop);
  if (!site) return reply({ error: "not_found" }, 404);
  const body: unknown = await req.json().catch(() => null);
  const parsed = parseSettings(body, localNow(site.timezone).date);
  if (!parsed.ok) return reply({ error: "invalid", fields: parsed.fields }, 400);
  try {
    await writeSettings(site.slug, parsed.settings);
    return reply({ shop: site.slug, source: "saved", settings: parsed.settings });
  } catch (err) {
    if (err instanceof SettingsNotReady) return reply({ error: "storage_not_set_up" }, 503);
    console.error("[admin] booking settings write failed", err);
    return reply({ error: "failed" }, 500);
  }
}
