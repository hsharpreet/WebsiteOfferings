import { connection, NextResponse, type NextRequest } from "next/server";
import { allowRequest, clientIp } from "@/lib/rate-limit";
import { HQ_ACTOR, HQ_RESPONSE_HEADERS, hqSettingsEnabled, isHqSecretValid } from "@/lib/hq/auth";
import { leadsTextInfoEnabled } from "@/lib/leads/text-info";
import { readLeadsTextInfoSwitch, setLeadsTextInfoSwitch } from "@/lib/leads/text-info-switch";
import { readLeadEmailsSwitch, setLeadEmailsSwitch } from "@/lib/leads/lead-email-switch";
import { validateLeadEmailTemplate } from "@/lib/leads/lead-email-template";
import { readLeadEmailTemplate, setLeadEmailTemplate } from "@/lib/leads/lead-email-template-store";
import {
  LEADS_DAILY_COUNT_MAX,
  LEADS_DAILY_COUNT_MIN,
  readLeadsDailyCount,
  readLeadsDailyPause,
  setLeadsDailyCount,
  setLeadsDailyPause,
} from "@/lib/leads/daily-pause";

/**
 * HQ dashboard Settings → Bookfront API (r111, WEB-136).
 * Reads and flips the switches (info texts, daily leads, lead emails) and the weekday count:
 *   GET  /api/hq/settings -> { textInfo: {on, locked, updatedAt, updatedBy}, leadsDaily: {on, count, updatedAt, updatedBy},
 *                              leadEmails: {on, locked, updatedAt, updatedBy},
 *                              leadEmailTemplate: {fields, updatedAt, updatedBy, isDefault} }
 *   POST /api/hq/settings -> { textInfo?: boolean, leadsDaily?: boolean, leadsCount?: 1–50, leadEmails?: boolean,
 *                              leadEmailTemplate?: {all 9 fields; reviewLine and generalLine optional},leadEmailTemplateReset?: true }
 *   Bad template -> 400 { error: "bad_template", message, field }.
 * Auth is `Authorization: Bearer <HQ_SETTINGS_SECRET>`; the endpoint is 404 when that env var is
 * unset. Constant-time compare, per-IP rate limit, Cache-Control: no-store. /admin and /leads keep
 * their own switches working (both read the same app_settings rows).
 */

const off = () => NextResponse.json({ error: "not_configured" }, { status: 404, headers: HQ_RESPONSE_HEADERS });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401, headers: HQ_RESPONSE_HEADERS });
const rateLimited = () => NextResponse.json({ error: "rate_limited" }, { status: 429, headers: HQ_RESPONSE_HEADERS });
const badRequest = () => NextResponse.json({ error: "bad_request" }, { status: 400, headers: HQ_RESPONSE_HEADERS });
const failed = () => NextResponse.json({ error: "failed" }, { status: 500, headers: HQ_RESPONSE_HEADERS });

const authed = (req: NextRequest) => isHqSecretValid(req.headers.get("authorization"));

function rateLimitOk(req: NextRequest): boolean {
  return allowRequest(`hq-settings:${clientIp(req.headers)}`, 60, 60_000);
}

function latestUpdate(
  aAt: string | null,
  aBy: string | null,
  bAt: string | null,
  bBy: string | null,
): { updatedAt: string | null; updatedBy: string | null } {
  if (!aAt) return { updatedAt: bAt, updatedBy: bBy };
  if (!bAt) return { updatedAt: aAt, updatedBy: aBy };
  return aAt >= bAt ? { updatedAt: aAt, updatedBy: aBy } : { updatedAt: bAt, updatedBy: bBy };
}

async function readSettings() {
  const [text, pause, count, emails, template] = await Promise.all([
    readLeadsTextInfoSwitch(),
    readLeadsDailyPause(),
    readLeadsDailyCount(),
    readLeadEmailsSwitch(),
    readLeadEmailTemplate(),
  ]);
  const latest = latestUpdate(pause.updatedAt, pause.updatedBy, count.updatedAt, count.updatedBy);
  return {
    textInfo: {
      on: text.enabled,
      locked: !text.envEnabled,
      updatedAt: text.updatedAt,
      updatedBy: text.updatedBy,
    },
    leadsDaily: {
      on: !pause.paused,
      count: count.count,
      updatedAt: latest.updatedAt,
      updatedBy: latest.updatedBy,
    },
    leadEmails: {
      on: emails.enabled,
      locked: false,
      updatedAt: emails.updatedAt,
      updatedBy: emails.updatedBy,
    },
    leadEmailTemplate: {
      fields: template.fields,
      updatedAt: template.updatedAt,
      updatedBy: template.updatedBy,
      isDefault: template.isDefault,
    },
  };
}

export async function GET(req: NextRequest) {
  await connection();
  if (!hqSettingsEnabled()) return off();
  if (!rateLimitOk(req)) return rateLimited();
  if (!authed(req)) return denied();
  try {
    return NextResponse.json(await readSettings(), { headers: HQ_RESPONSE_HEADERS });
  } catch (err) {
    console.error("[hq] settings read failed", err);
    return failed();
  }
}

export async function POST(req: NextRequest) {
  await connection();
  if (!hqSettingsEnabled()) return off();
  if (!rateLimitOk(req)) return rateLimited();
  if (!authed(req)) return denied();

  const parsed: unknown = await req.json().catch(() => ({}));
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return badRequest();
  const body = parsed as Record<string, unknown>;
  const has = (key: string) => Object.prototype.hasOwnProperty.call(body, key);

  // Validate everything up front so a bad request never causes a partial write.
  if (has("textInfo") && typeof body.textInfo !== "boolean") return badRequest();
  if (has("leadsDaily") && typeof body.leadsDaily !== "boolean") return badRequest();
  if (has("leadEmails") && typeof body.leadEmails !== "boolean") return badRequest();
  if (has("leadsCount")) {
    const n = body.leadsCount;
    if (typeof n !== "number" || !Number.isInteger(n) || n < LEADS_DAILY_COUNT_MIN || n > LEADS_DAILY_COUNT_MAX) {
      return NextResponse.json(
        { error: "bad_count", min: LEADS_DAILY_COUNT_MIN, max: LEADS_DAILY_COUNT_MAX },
        { status: 400, headers: HQ_RESPONSE_HEADERS },
      );
    }
  }

  const reset = body.leadEmailTemplateReset === true;
  if (has("leadEmailTemplateReset") && !reset) return badRequest();
  if (reset && has("leadEmailTemplate")) return badRequest();
  const template = has("leadEmailTemplate") ? validateLeadEmailTemplate(body.leadEmailTemplate) : null;
  if (template && !template.ok) {
    return NextResponse.json(
      { error: "bad_template", message: template.error, field: template.field },
      { status: 400, headers: HQ_RESPONSE_HEADERS },
    );
  }

  try {
    if (reset || template) {
      const state = await setLeadEmailTemplate(template?.ok ? template.fields : null, HQ_ACTOR);
      if (!state.available) {
        return NextResponse.json({ error: "unavailable" }, { status: 503, headers: HQ_RESPONSE_HEADERS });
      }
    }
    if (has("textInfo")) {
      if (!leadsTextInfoEnabled()) {
        return NextResponse.json(
          { error: "locked_off_on_server", ...(await readSettings()) },
          { status: 409, headers: HQ_RESPONSE_HEADERS },
        );
      }
      const state = await setLeadsTextInfoSwitch(body.textInfo as boolean, HQ_ACTOR);
      if (!state.available) {
        return NextResponse.json({ error: "unavailable" }, { status: 503, headers: HQ_RESPONSE_HEADERS });
      }
    }
    if (has("leadsDaily")) {
      const state = await setLeadsDailyPause(!(body.leadsDaily as boolean), HQ_ACTOR);
      if (!state.available) {
        return NextResponse.json({ error: "unavailable" }, { status: 503, headers: HQ_RESPONSE_HEADERS });
      }
    }
    if (has("leadsCount")) {
      const state = await setLeadsDailyCount(body.leadsCount as number, HQ_ACTOR);
      if (!state.available) {
        return NextResponse.json({ error: "unavailable" }, { status: 503, headers: HQ_RESPONSE_HEADERS });
      }
    }
    if (has("leadEmails")) {
      const state = await setLeadEmailsSwitch(body.leadEmails as boolean, HQ_ACTOR);
      if (!state.available) {
        return NextResponse.json({ error: "unavailable" }, { status: 503, headers: HQ_RESPONSE_HEADERS });
      }
    }
    return NextResponse.json(await readSettings(), { headers: HQ_RESPONSE_HEADERS });
  } catch (err) {
    console.error("[hq] settings write failed", err);
    return failed();
  }
}
