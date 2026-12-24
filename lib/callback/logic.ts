import { createHash } from "node:crypto";

/**
 * WEB-132 call-back demo: should the AI ring a missed caller back, once?
 * Pure functions only. Rules: docs/specs/WEB-132-callback-demo.md.
 */

/** Bookfront's own line. The only number the demo answers for and calls from. */
export const BOOKFRONT_855 = "+18557722650";
/** The live sales agent. It must never make the return call. */
export const SALES_AGENT_ID = "agent_fd22fd061d8e5870533ec8f934";
/** A call this long was not a quick hang-up. `CALLBACK_MAX_MISSED_MS` overrides it. */
export const MAX_MISSED_MS = 15_000;
/** Limits over a rolling 24 hours: one call-back per number, and this many in total. */
export const LIMIT_WINDOW_MS = 24 * 60 * 60 * 1000;
export const DAILY_CALL_CAP = 20;
/** Retell's Edmonton data was an hour behind; Regina matches Alberta (docs/retell-bookfront-agent.md). */
export const QUIET_HOURS_ZONE = "America/Regina";

const E164 = /^\+[1-9]\d{7,14}$/;

export type EndedCall = {
  callId: string;
  direction: string;
  toNumber: string;
  fromNumber: string;
  durationMs: number | null;
  metadata: Record<string, unknown> | null;
};

export type SkipReason =
  | "flag_off"
  | "not_inbound"
  | "wrong_line"
  | "own_return_call"
  | NumberRefusal
  | "missing_duration"
  | "too_long"
  | "quiet_hours";

export type Decision = { call: true; to: string } | { call: false; reason: SkipReason };

/** On only when the variable is exactly "1". */
export function callbackEnabled(value: string | undefined): boolean {
  return value === "1";
}

/** Comma-separated E.164 numbers. Anything that is not strict E.164 is dropped. */
export function parseAllowList(value: string | undefined): string[] {
  return (value ?? "")
    .split(",")
    .map((n) => n.trim())
    .filter((n) => E164.test(n));
}

/** `CALLBACK_MAX_MISSED_MS` if it is a whole number above zero, else 15 seconds. */
export function maxMissedMs(value: string | undefined): number {
  const n = /^\d+$/.test(value?.trim() ?? "") ? Number(value) : 0;
  return n > 0 ? n : MAX_MISSED_MS;
}

/** +1, then a real area code and exchange (neither starts with 0 or 1). */
const NORTH_AMERICAN = /^\+1[2-9]\d{2}[2-9]\d{6}$/;
/** Toll-free, plus 900 premium-rate. */
const NEVER_AREA_CODES = /^\+1(800|833|844|855|866|877|888|900)/;
/** What a phone network sends for a blocked caller ("RESTRICTED" on a keypad). */
const BLOCKED_CALLER_IDS = ["+17378742833"];

/** Our 855, the Twilio and VoIP.ms numbers, and anything in `CALLBACK_OWN_NUMBERS`. */
export function ownNumbers(env: Record<string, string | undefined>): string[] {
  const listed = [env.TWILIO_FROM_NUMBER, env.VOIPMS_DID, ...(env.CALLBACK_OWN_NUMBERS ?? "").split(",")];
  const e164 = listed.map((n) => {
    const digits = (n ?? "").replace(/\D/g, "");
    return digits.length === 10 ? `+1${digits}` : `+${digits}`;
  });
  return [BOOKFRONT_855, ...e164.filter((n) => n.length > 1)];
}

export type NumberRefusal = "empty_allow_list" | "not_allowed" | "bad_number" | "toll_free" | "own_number";

export type NumberRule = { open: boolean; allowList: string[]; ownNumbers: string[] };

/**
 * Who may be rung. Used by the decision and again by the Retell client. Open = any caller;
 * closed = the allow list only. The number checks apply either way. Null means allowed.
 */
export function refuseNumber(to: string, rule: NumberRule): NumberRefusal | null {
  if (!rule.open) {
    if (rule.allowList.length === 0) return "empty_allow_list";
    if (!rule.allowList.includes(to)) return "not_allowed";
  }
  if (!NORTH_AMERICAN.test(to) || BLOCKED_CALLER_IDS.includes(to)) return "bad_number";
  if (NEVER_AREA_CODES.test(to)) return "toll_free";
  if (to === BOOKFRONT_855 || rule.ownNumbers.includes(to)) return "own_number";
  return null;
}

/** The fields we need from a Retell `call_ended` payload. Anything else returns null. */
export function parseEndedCall(payload: unknown): EndedCall | null {
  if (!payload || typeof payload !== "object") return null;
  if ((payload as { event?: unknown }).event !== "call_ended") return null;
  const call = (payload as { call?: unknown }).call;
  if (!call || typeof call !== "object") return null;
  const row = call as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  const callId = str(row.call_id);
  if (!callId) return null;
  const duration = row.duration_ms;
  return {
    callId,
    direction: str(row.direction),
    toNumber: str(row.to_number),
    fromNumber: str(row.from_number),
    durationMs: typeof duration === "number" && Number.isFinite(duration) && duration >= 0 ? duration : null,
    metadata: row.metadata && typeof row.metadata === "object" ? (row.metadata as Record<string, unknown>) : null,
  };
}

/** Weekdays 9:00 to 21:30, weekends 10:00 to 18:00, on the Alberta clock. The closing minute is outside. */
export function insideCallingHours(now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: QUIET_HOURS_ZONE,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? "";
  const minutes = Number(get("hour")) * 60 + Number(get("minute"));
  const weekend = get("weekday").startsWith("Sat") || get("weekday").startsWith("Sun");
  return weekend ? minutes >= 10 * 60 && minutes < 18 * 60 : minutes >= 9 * 60 && minutes < 21 * 60 + 30;
}

export function decideCallback(input: {
  enabled: boolean;
  allowList: string[];
  call: EndedCall;
  now: Date;
  open?: boolean;
  ownNumbers?: string[];
  maxMs?: number;
}): Decision {
  const { enabled, allowList, call, now, open = false, maxMs = MAX_MISSED_MS } = input;
  const skip = (reason: SkipReason): Decision => ({ call: false, reason });
  if (!enabled) return skip("flag_off");
  if (call.direction !== "inbound") return skip("not_inbound");
  if (call.fromNumber === BOOKFRONT_855 || String(call.metadata?.callback ?? "") === "1") return skip("own_return_call");
  if (call.toNumber !== BOOKFRONT_855) return skip("wrong_line");
  const refused = refuseNumber(call.fromNumber, { open, allowList, ownNumbers: input.ownNumbers ?? [] });
  if (refused) return skip(refused);
  if (call.durationMs === null) return skip("missing_duration");
  if (call.durationMs >= maxMs) return skip("too_long");
  if (!insideCallingHours(now)) return skip("quiet_hours");
  return { call: true, to: call.fromNumber };
}

/** Same inbound call, same key. Hex keeps it inside Retell's 5-255 letters, digits, "_" and "-". */
export function idempotencyKey(inboundCallId: string): string {
  return `callback-${createHash("sha256").update(inboundCallId).digest("hex")}`;
}
