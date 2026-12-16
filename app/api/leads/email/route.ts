import { NextResponse, type NextRequest } from "next/server";
import { dbInsert, dbSelect, dbUpdate, isDbConfigured } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { isLeadsCookieValid, LEADS_COOKIE, leadsEnabled } from "@/lib/leads/auth";
import { isMissingSettingsTable } from "@/lib/leads/daily-pause";
import {
  LEAD_EMAIL_ADDRESS,
  LEAD_EMAIL_RESEND_DAYS,
  LEAD_EMAILS_OFF_MESSAGE,
  cleanLeadEmail,
  cleanLeadEmailInterests,
  leadInfoEmail,
  type LeadEmailInterest,
} from "@/lib/leads/info-email";
import { leadEmailTemplateForSend } from "@/lib/leads/lead-email-template-store";
import { readLeadEmailsSwitch } from "@/lib/leads/lead-email-switch";
import type { LeadEmailFacts } from "@/lib/leads/lead-email-template";
import { allowRequest, clientIp } from "@/lib/rate-limit";

/**
 * /api/leads/email (WEB-146). Same password cookie as /api/leads.
 *   GET  -> { on, ready, sent: [{ lead_id, email, interests, sent_at }] }  (newest first)
 *   POST { id, email, interests: ("website"|"ai")[], confirm?: boolean } -> sends one info email
 * Needs the lead_emails table (migration 0016). Without it nothing is sent, because a send
 * could not be recorded or checked against the 7-day block.
 */

const headers = { "Cache-Control": "no-store" };
const reply = (body: Record<string, unknown>, status = 200) => NextResponse.json(body, { status, headers });

const DAILY_CAP = 100;
const DOUBLE_CLICK_MS = 60_000;
/** Sends still running in this server, so two clicks at the same moment cannot both pass the checks. */
const inFlight = new Set<string>();

interface SentRow {
  id?: string;
  lead_id: string;
  email: string;
  interests: LeadEmailInterest[];
  sent_at: string;
}

function guard(req: NextRequest) {
  if (!leadsEnabled() || !isDbConfigured()) return reply({ error: "not_configured" }, 501);
  if (!isLeadsCookieValid(req.cookies.get(LEADS_COOKIE)?.value)) return reply({ error: "unauthorised" }, 401);
  return null;
}

export async function GET(req: NextRequest) {
  const blocked = guard(req);
  if (blocked) return blocked;
  const { enabled: on } = await readLeadEmailsSwitch();
  try {
    const sent = await dbSelect<SentRow>(
      "lead_emails",
      "result=eq.sent&select=lead_id,email,interests,sent_at&order=sent_at.desc&limit=1000",
    );
    return reply({ on, ready: true, sent });
  } catch (err) {
    if (isMissingSettingsTable(err)) return reply({ on, ready: false, sent: [] });
    throw err;
  }
}

export async function POST(req: NextRequest) {
  const blocked = guard(req);
  if (blocked) return blocked;
  if (!allowRequest(`lead-email:${clientIp(req.headers)}`, 10, 60_000)) return reply({ error: "rate_limited" }, 429);

  const body = ((await req.json().catch(() => null)) ?? {}) as Record<string, unknown>;
  const id = typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id) ? body.id : "";
  if (!id) return reply({ error: "bad_request" }, 400);
  const email = cleanLeadEmail(body.email);
  if (!email) return reply({ error: "bad_email" }, 400);
  const interests = cleanLeadEmailInterests(body.interests);
  if (interests.length === 0) return reply({ error: "no_interest" }, 400);

  if (!(await readLeadEmailsSwitch()).enabled) {
    return reply({ error: "emails_off", message: LEAD_EMAILS_OFF_MESSAGE }, 503);
  }

  const leads = await dbSelect<LeadEmailFacts & { id: string; status: string }>(
    "call_list",
    `id=eq.${id}&select=id,name,status,category,city,rating,review_count`,
  );
  const lead = leads[0];
  if (!lead) return reply({ error: "not_found" }, 404);
  if (lead.status === "do_not_call") return reply({ error: "no_call" }, 409);

  const key = `${id}:${email}`;
  if (inFlight.has(key)) return reply({ error: "just_sent" }, 409);
  inFlight.add(key);
  try {
    return await checkAndSend(lead, email, interests, body.confirm === true);
  } finally {
    inFlight.delete(key);
  }
}

/** True when any lead this address was emailed for is now marked do-not-call. */
async function addressOptedOut(email: string): Promise<boolean> {
  const rows = await dbSelect<{ lead_id: string }>(
    "lead_emails",
    `email=eq.${encodeURIComponent(email)}&select=lead_id&order=sent_at.desc&limit=1000`,
  );
  const ids = [...new Set(rows.map((row) => row.lead_id))];
  if (ids.length === 0) return false;
  const stopped = await dbSelect("call_list", `id=in.(${ids.join(",")})&status=eq.do_not_call&select=id&limit=1`);
  return stopped.length > 0;
}

async function checkAndSend(
  lead: LeadEmailFacts & { id: string },
  email: string,
  interests: LeadEmailInterest[],
  confirmed: boolean,
) {
  const { id } = lead;
  const now = new Date();
  const ago = (ms: number) => new Date(now.getTime() - ms).toISOString();
  const counted = "result=in.(sent,sending)";
  let record: SentRow;
  try {
    // These three are never bypassed by `confirm`.
    if (await addressOptedOut(email)) return reply({ error: "address_no_contact" }, 409);

    const double = await dbSelect(
      "lead_emails",
      `lead_id=eq.${id}&email=eq.${encodeURIComponent(email)}&${counted}&sent_at=gte.${ago(DOUBLE_CLICK_MS)}&select=id&limit=1`,
    );
    if (double.length > 0) return reply({ error: "just_sent" }, 409);

    const today = await dbSelect("lead_emails", `${counted}&sent_at=gte.${ago(86_400_000)}&select=id&limit=${DAILY_CAP}`);
    if (today.length >= DAILY_CAP) return reply({ error: "daily_cap" }, 429);

    if (!confirmed) {
      const since = ago(LEAD_EMAIL_RESEND_DAYS * 86_400_000);
      const recent = await dbSelect<{ sent_at: string }>(
        "lead_emails",
        `email=eq.${encodeURIComponent(email)}&result=in.(sent,sending)&sent_at=gte.${since}&select=sent_at&order=sent_at.desc&limit=1`,
      );
      if (recent[0]) return reply({ error: "too_soon", sentAt: recent[0].sent_at }, 409);
    }
    // Recorded before sending, so an email never goes out without a row.
    record = await dbInsert<SentRow>("lead_emails", {
      lead_id: id,
      email,
      interests,
      sent_at: now.toISOString(),
      result: "sending",
    });
  } catch (err) {
    if (isMissingSettingsTable(err)) return reply({ error: "not_ready" }, 503);
    throw err;
  }

  const message = leadInfoEmail(lead, interests,await leadEmailTemplateForSend());
  const ok = await sendEmail({
    to: [email],
    bcc: [LEAD_EMAIL_ADDRESS],
    from: process.env.LEAD_EMAIL_FROM || `Bookfront <${LEAD_EMAIL_ADDRESS}>`,
    replyTo: LEAD_EMAIL_ADDRESS,
    subject: message.subject,
    text: message.text,
    html: message.html,
  });

  try {
    await dbUpdate("lead_emails", `id=eq.${record.id}`, { result: ok ? "sent" : "failed" });
  } catch (err) {
    // The row stays "sending", which still counts for the 7-day block.
    console.error("[leads] email result not saved", err);
  }

  if (!ok) return reply({ error: "send_failed" }, 502);
  return reply({ sent: { lead_id: id, email, interests, sent_at: now.toISOString() } });
}
