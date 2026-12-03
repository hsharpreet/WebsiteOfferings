import { NextResponse, type NextRequest } from "next/server";
import { dbCount, dbSelect, dbUpdate, isDbConfigured } from "@/lib/db";
import { isLeadsCookieValid, LEADS_COOKIE, leadsEnabled } from "@/lib/leads/auth";
import {
  DEFAULT_INFO_TEXT_INTEREST,
  INFO_TEXT_MAX_CHARS,
  INFO_TEXT_MAX_SEGMENTS,
  MAX_INFO_TEXT_NUMBERS,
  NOT_SMS_MESSAGE,
  SMS_TIMEOUT_MESSAGE,
  TEXTS_OFF_MESSAGE,
  appendInfoTextNote,
  cleanCaller,
  consentNote,
  formatLeadPhone,
  infoTextDemoLink,
  infoTextMaxSegments,
  infoTextNoteLine,
  infoTextPrices,
  infoTextPricingLink,
  isInfoInterest,
  isInfoLocale,
  leadInfoMessage,
  leadsTextInfoEnabled,
  normaliseLeadPhone,
  splitInfoText,
  validateCustomInfoText,
  voipmsCannotText,
  voipmsTimedOut,
  type InfoTextInterest,
  type InfoTextLocale,
  type InfoTextRecipientResult,
  type InfoTextSegmentCount,
} from "@/lib/leads/text-info";
import { infoTextTooSoon } from "@/lib/leads/text-info-time";
import { readLeadsTextInfoSwitch } from "@/lib/leads/text-info-switch";
import { LEAD_COLUMNS, type Lead } from "@/lib/leads/types";
import { appBase } from "@/lib/short-links";
import { isVoipmsConfigured, sendSmsVoipms } from "@/lib/sms";
import { smsSegments } from "@/lib/booking/texts";

/**
 * POST /api/leads/text-info
 * Sends the sales text from the VoIP.ms number after a verbal yes.
 * Same password cookie as /api/leads. Off unless LEADS_TEXT_INFO_ENABLED=1, VOIPMS_* is set,
 * AND the admin portal switch (app_settings.leads_text_info_on) is On.
 * Body: { id, consent: true, to?: string[], locale?: "en"|"fr"|"es", interest?: "website"|"booking"|"ai"|"all", caller?: string, notes?: string, message?: string }
 */

const off = () => NextResponse.json({ error: "not_configured" }, { status: 501 });
const denied = () => NextResponse.json({ error: "unauthorised" }, { status: 401 });
const noStore = { "Cache-Control": "no-store" };

function demoLink(): string {
  return infoTextDemoLink(appBase());
}

function pricingLink(): string {
  return infoTextPricingLink(appBase());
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

  let explicitTargets: string[] | null = null;
  if (body.to !== undefined) {
    if (!Array.isArray(body.to) || body.to.some((entry) => typeof entry !== "string")) {
      return NextResponse.json({ error: "bad_to" }, { status: 400, headers: noStore });
    }
    const trimmed = (body.to as string[]).map((s) => s.trim()).filter(Boolean);
    if (trimmed.length === 0) {
      return NextResponse.json({ error: "bad_to" }, { status: 400, headers: noStore });
    }
    if (trimmed.length > MAX_INFO_TEXT_NUMBERS) {
      return NextResponse.json(
        { error: "too_many_numbers", max: MAX_INFO_TEXT_NUMBERS },
        { status: 400, headers: noStore },
      );
    }
    explicitTargets = trimmed;
  }

  const locale: InfoTextLocale = isInfoLocale(body.locale) ? body.locale : "en";
  const standardMessage = leadInfoMessage(locale, infoTextPrices(demoLink(), pricingLink()), interest, body.caller);

  let message = standardMessage;
  let wasEdited = false;
  let stopAppended = false;
  let messageSegments: InfoTextSegmentCount;

  if (body.message !== undefined) {
    if (typeof body.message !== "string") {
      return NextResponse.json({ error: "bad_message" }, { status: 400, headers: noStore });
    }
    const checked = validateCustomInfoText(body.message, locale);
    if (!checked.ok) {
      if (checked.error === "message_too_long") {
        return NextResponse.json(
          { error: "message_too_long", maxChars: INFO_TEXT_MAX_CHARS, chars: checked.chars },
          { status: 400, headers: noStore },
        );
      }
      if (checked.error === "message_too_many_segments") {
        return NextResponse.json(
          {
            error: "message_too_many_segments",
            maxSegments: INFO_TEXT_MAX_SEGMENTS,
            segments: checked.segments.segments,
            encoding: checked.segments.encoding,
          },
          { status: 400, headers: noStore },
        );
      }
      return NextResponse.json({ error: "bad_message" }, { status: 400, headers: noStore });
    }
    message = checked.text;
    wasEdited = checked.text !== standardMessage;
    stopAppended = checked.stopAppended;
    messageSegments = checked.segments;
  } else {
    messageSegments = smsSegments(standardMessage);
    const maxSegments = infoTextMaxSegments(interest);
    if (messageSegments.encoding !== "gsm7" || messageSegments.segments > maxSegments) {
      console.error("[leads] text-info message is too long", locale, interest, messageSegments);
      return NextResponse.json({ error: "text_failed" }, { status: 500, headers: noStore });
    }
  }

  // Env flag, VoIP.ms keys, and admin switch are checked before any lead read or send, so "off" never texts and never writes.
  if (!leadsTextInfoEnabled() || !isVoipmsConfigured()) {
    return NextResponse.json({ error: "texts_off", message: TEXTS_OFF_MESSAGE }, { status: 503, headers: noStore });
  }
  const textSwitch = await readLeadsTextInfoSwitch();
  if (!textSwitch.active) {
    return NextResponse.json({ error: "texts_off", message: TEXTS_OFF_MESSAGE }, { status: 503, headers: noStore });
  }

  const rows = await dbSelect<Lead>("call_list", `id=eq.${id}&select=${LEAD_COLUMNS}`);
  const lead = rows[0];
  if (!lead) return NextResponse.json({ error: "not_found" }, { status: 404, headers: noStore });
  if (lead.status === "do_not_call") {
    return NextResponse.json({ error: "no_call" }, { status: 409, headers: noStore });
  }

  let rawTargets: string[];
  if (explicitTargets) {
    rawTargets = explicitTargets;
  } else {
    const defaultPhone = normaliseLeadPhone(lead.phone ?? "");
    if (!defaultPhone) return NextResponse.json({ error: "no_phone" }, { status: 409, headers: noStore });
    rawTargets = [defaultPhone];
  }

  const now = new Date();
  if (infoTextTooSoon(lead.info_text_sent_at, now.getTime())) {
    return NextResponse.json(
      { error: "too_soon", sentAt: lead.info_text_sent_at, message: "Already sent in the last 24 hours." },
      { status: 409, headers: noStore },
    );
  }

  const split = splitInfoText(message);
  const parts = split.parts;
  const results: InfoTextRecipientResult[] = [];
  const seen = new Set<string>();

  for (const raw of rawTargets) {
    const e164 = normaliseLeadPhone(raw);
    if (!e164) {
      results.push({ to: raw, display: raw, status: "bad_number" });
      continue;
    }
    if (seen.has(e164)) continue;
    seen.add(e164);
    const display = formatLeadPhone(e164);

    let optedOut = 0;
    try {
      optedOut = await dbCount("sms_optouts", `phone=eq.${encodeURIComponent(e164)}`);
    } catch (err) {
      console.error("[leads] text-info opt-out check failed", err);
      results.push({ to: e164, display, status: "sms_failed", error: "optout_check_failed" });
      continue;
    }
    if (optedOut > 0) {
      results.push({ to: e164, display, status: "opted_out" });
      continue;
    }

    const partSids: string[] = [];
    let failedPart: number | undefined;
    let failedError: string | undefined;

    for (let idx = 0; idx < parts.length; idx += 1) {
      const sent = await sendSmsVoipms(e164, parts[idx]);
      if (sent.ok) {
        if (sent.sid) partSids.push(sent.sid);
        continue;
      }
      failedPart = idx + 1;
      failedError = sent.error;
      break;
    }

    if (failedPart === undefined) {
      results.push({
        to: e164,
        display,
        status: "sent",
        sid: partSids.join(","),
        partsSent: parts.length,
        partsTotal: parts.length,
      });
    } else if (voipmsTimedOut(failedError)) {
      console.warn(
        "[leads] text-info timeout",
        id,
        interest,
        locale,
        failedError,
        `part ${failedPart}/${parts.length}`,
        `***${e164.slice(-4)}`,
      );
      results.push({
        to: e164,
        display,
        status: "sms_timeout",
        ...(partSids.length > 0 ? { sid: partSids.join(",") } : {}),
        error: "sms_timeout",
        partsSent: failedPart - 1,
        partsTotal: parts.length,
        failedPart,
      });
    } else {
      console.warn(
        "[leads] text-info part failed",
        id,
        interest,
        locale,
        failedError,
        `part ${failedPart}/${parts.length}`,
        `***${e164.slice(-4)}`,
      );
      results.push({
        to: e164,
        display,
        status: "sms_failed",
        ...(partSids.length > 0 ? { sid: partSids.join(",") } : {}),
        error: failedError,
        partsSent: failedPart - 1,
        partsTotal: parts.length,
        failedPart,
      });
    }
  }

  const sentResults = results.filter((r) => r.status === "sent");
  if (sentResults.length === 0) {
    if (results.every((r) => r.status === "bad_number")) {
      return NextResponse.json({ error: "bad_number", results }, { status: 400, headers: noStore });
    }
    const nonBad = results.filter((r) => r.status !== "bad_number");
    if (nonBad.length > 0 && nonBad.every((r) => r.status === "opted_out")) {
      return NextResponse.json({ error: "opted_out", results }, { status: 409, headers: noStore });
    }
    const timedOut = results.filter((r) => r.status === "sms_timeout");
    if (timedOut.length > 0) {
      return NextResponse.json(
        {
          error: "sms_timeout",
          message: SMS_TIMEOUT_MESSAGE,
          results,
          partsTotal: parts.length,
          ...(timedOut[0].failedPart !== undefined ? { failedPart: timedOut[0].failedPart } : {}),
        },
        { status: 504, headers: noStore },
      );
    }
    const failed = results.filter((r) => r.status === "sms_failed");
    if (failed.length > 0 && failed.every((r) => voipmsCannotText(r.error) && (r.partsSent ?? 0) === 0)) {
      return NextResponse.json(
        { error: "not_sms", message: NOT_SMS_MESSAGE, results },
        { status: 422, headers: noStore },
      );
    }
    return NextResponse.json(
      {
        error: "text_failed",
        results,
        partsTotal: parts.length,
        ...(failed[0]?.failedPart !== undefined ? { failedPart: failed[0].failedPart } : {}),
      },
      { status: 502, headers: noStore },
    );
  }

  const at = now.toISOString();
  const caller = cleanCaller(body.caller);
  const note = consentNote(caller);
  const base = typeof body.notes === "string" ? body.notes : lead.notes;
  const sentNumbers = sentResults.map((r) => r.to);
  if (wasEdited) {
    console.info("[leads] text-info edited", id, interest, locale, {
      chars: message.length,
      segments: messageSegments.segments,
      parts: parts.length,
      encoding: messageSegments.encoding,
      stopAppended,
    });
  }
  const notes = appendInfoTextNote(
    base,
    infoTextNoteLine(at, locale, caller, interest, sentNumbers, wasEdited ? message : undefined),
  );
  const updated = await dbUpdate<Lead>("call_list", `id=eq.${id}&select=${LEAD_COLUMNS}`, {
    consent_text_at: at,
    consent_note: note,
    info_text_sent_at: at,
    notes,
    updated_at: at,
  });
  const sid = sentResults
    .map((r) => r.sid)
    .filter(Boolean)
    .join(",");
  return NextResponse.json(
    {
      lead: updated[0] ?? { ...lead, consent_text_at: at, consent_note: note, info_text_sent_at: at, notes, updated_at: at },
      sid,
      results,
      parts,
      edited: wasEdited,
      sentMessage: message,
    },
    { headers: noStore },
  );
}
