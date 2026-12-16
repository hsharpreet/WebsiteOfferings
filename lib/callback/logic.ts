import { createHash } from "node:crypto";

/**
 * WEB-132 call-back demo: should the AI ring a missed caller back, once?
 * Pure functions only. Rules: docs/specs/WEB-132-callback-demo.md.
 */

/** Bookfront's own line. The only number the demo answers for and calls from. */
export const BOOKFRONT_855 = "+18557722650";
/** The live sales agent. It must never make the return call. */
export const SALES_AGENT_ID = "agent_fd22fd061d8e5870533ec8f934";
/** A call this long was a real conversation. */
export const MAX_MISSED_MS = 45_000;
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
  | "empty_allow_list"
  | "not_allowed"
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
}): Decision {
  const { enabled, allowList, call, now } = input;
  const skip = (reason: SkipReason): Decision => ({ call: false, reason });
  if (!enabled) return skip("flag_off");
  if (call.direction !== "inbound") return skip("not_inbound");
  if (call.fromNumber === BOOKFRONT_855 || String(call.metadata?.callback ?? "") === "1") return skip("own_return_call");
  if (call.toNumber !== BOOKFRONT_855) return skip("wrong_line");
  if (allowList.length === 0) return skip("empty_allow_list");
  if (!allowList.includes(call.fromNumber)) return skip("not_allowed");
  if (call.durationMs === null) return skip("missing_duration");
  if (call.durationMs >= MAX_MISSED_MS) return skip("too_long");
  if (!insideCallingHours(now)) return skip("quiet_hours");
  return { call: true, to: call.fromNumber };
}

/** Same inbound call, same key. Hex keeps it inside Retell's 5-255 letters, digits, "_" and "-". */
export function idempotencyKey(inboundCallId: string): string {
  return `callback-${createHash("sha256").update(inboundCallId).digest("hex")}`;
}
