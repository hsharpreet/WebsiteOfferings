import { NextResponse, type NextRequest } from "next/server";
import { dbCount, dbSelect, dbUpdate, isDbConfigured } from "@/lib/db";
import { isLeadsCookieValid, LEADS_COOKIE, leadsEnabled } from "@/lib/leads/auth";
import {
  DEFAULT_INFO_TEXT_INTEREST,
  NOT_SMS_MESSAGE,
  TEXTS_OFF_MESSAGE,
  appendInfoTextNote,
  cleanCaller,
  consentNote,
  infoTextDemoLink,
  infoTextMaxSegments,
  infoTextNoteLine,
  infoTextPrices,
  isInfoInterest,
  isInfoLocale,
  leadInfoMessage,
  leadsTextInfoEnabled,
  voipmsCannotText,
  type InfoTextInterest,
  type InfoTextLocale,
} from "@/lib/leads/text-info";
import { infoTextTooSoon } from "@/lib/leads/text-info-time";
import { LEAD_COLUMNS, type Lead } from "@/lib/leads/types";
import { appBase } from "@/lib/short-links";
import { isVoipmsConfigured, normalisePhone, sendSmsVoipms } from "@/lib/sms";
import { smsSegments } from "@/lib/booking/texts";

/**
 * POST /api/leads/text-info
 * Sends the sales text from the VoIP.ms number after a verbal yes.
 * Same password cookie as /api/leads. Off unless LEADS_TEXT_INFO_ENABLED=1 and VOIPMS_* is set.
 * Body: { id, consent: true, locale?: "en"|"fr"|"es", interest?: "website"|"booking"|"ai"|"all", caller?: string, notes?: string }
 */

const off = () => NextResponse.json({ error: "not_configured" }, { status: 501 });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401 });
const noStore = { "Cache-Control": "no-store" };

function demoLink(): string {
  return infoTextDemoLink(appBase());
}

export async function POST(req: NextRequest) {
  if (!leadsEnabled() || !isDbConfigured()) return off();
  if (!isLeadsCookieValid(req.cookies.get(LEADS_COOKIE)?.value)) return denied();

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const id = typeof body.id === "string" && /^[0-9a-f-]{36}$/.test(body.id) ? body.id : "";
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400, headers: noStore });
  if (body.consent !== true) {
    return NextResponse.json({ error: "no_consent" }, { status: 400, headers: noStore });
  }
  let interest: InfoTextInterest = DEFAULT_INFO_TEXT_INTEREST;
  if (body.interest !== undefined) {
    if (!isInfoInterest(body.interest)) {
      return NextResponse.json({ error: "bad_interest" }, { status: 400, headers: noStore });
    }
    interest = body.interest;
  }
  // Flag and keys are checked before any read or send, so "off" never texts and never writes.
  if (!leadsTextInfoEnabled() || !isVoipmsConfigured()) {
    return NextResponse.json({ error: "texts_off", message: TEXTS_OFF_MESSAGE }, { status: 503, headers: noStore });
  }

  const rows = await dbSelect<Lead>("call_list", `id=eq.${id}&select=${LEAD_COLUMNS}`);
  const lead = rows[0];
  if (!lead) return NextResponse.json({ error: "not_found" }, { status: 404, headers: noStore });
  if (lead.status === "do_not_call") {
    return NextResponse.json({ error: "no_call" }, { status: 409, headers: noStore });
  }
  const phone = normalisePhone(lead.phone);
  if (!phone) return NextResponse.json({ error: "no_phone" }, { status: 409, headers: noStore });

  const now = new Date();
  if (infoTextTooSoon(lead.info_text_sent_at, now.getTime())) {
    return NextResponse.json(
      { error: "too_soon", sentAt: lead.info_text_sent_at, message: "Already sent in the last 24 hours." },
      { status: 409, headers: noStore },
    );
  }

  let optedOut = 0;
  try {
    optedOut = await dbCount("sms_optouts", `phone=eq.${encodeURIComponent(phone)}`);
  } catch (err) {
    console.error("[leads] text-info opt-out check failed", err);
    return NextResponse.json({ error: "text_failed" }, { status: 502, headers: noStore });
  }
  if (optedOut > 0) {
    return NextResponse.json({ error: "opted_out" }, { status: 409, headers: noStore });
  }

  const locale: InfoTextLocale = isInfoLocale(body.locale) ? body.locale : "en";
  const message = leadInfoMessage(locale, infoTextPrices(demoLink()), interest);
  const segments = smsSegments(message);
  const maxSegments = infoTextMaxSegments(interest);
  if (segments.encoding !== "gsm7" || segments.segments > maxSegments) {
    console.error("[leads] text-info message is too long", locale, interest, segments);
    return NextResponse.json({ error: "text_failed" }, { status: 500, headers: noStore });
  }

  const sent = await sendSmsVoipms(phone, message);
  if (!sent.ok) {
    if (voipmsCannotText(sent.error)) {
      return NextResponse.json({ error: "not_sms", message: NOT_SMS_MESSAGE }, { status: 422, headers: noStore });
    }
    return NextResponse.json({ error: "text_failed" }, { status: 502, headers: noStore });
  }

  const at = now.toISOString();
  const note = consentNote(cleanCaller(body.caller));
  const base = typeof body.notes === "string" ? body.notes : lead.notes;
  const notes = appendInfoTextNote(base, infoTextNoteLine(at, locale, note, interest));
  const updated = await dbUpdate<Lead>("call_list", `id=eq.${id}&select=${LEAD_COLUMNS}`, {
    consent_text_at: at,
    consent_note: note,
    info_text_sent_at: at,
    notes,
    updated_at: at,
  });
  return NextResponse.json({ lead: updated[0] ?? { ...lead, consent_text_at: at, consent_note: note, info_text_sent_at: at, notes }, sid: sent.sid }, { headers: noStore });
}
