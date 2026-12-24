import { BOOKFRONT_855, callbackEnabled, idempotencyKey, ownNumbers, refuseNumber, SALES_AGENT_ID } from "@/lib/callback/logic";

export type CallbackAgent = { id: string; version?: number };

/**
 * The separate call-back agent, from the server's env (WEB-132 step 9). Read on every use.
 * Null when `CALLBACK_AGENT_ID` is unset or badly formed, and then no call is ever placed.
 * An unset or badly formed `CALLBACK_AGENT_VERSION` leaves the version out of the request.
 */
export function callbackAgent(): CallbackAgent | null {
  const id = process.env.CALLBACK_AGENT_ID?.trim() ?? "";
  if (!/^agent_[0-9a-f]+$/.test(id)) return null;
  const version = process.env.CALLBACK_AGENT_VERSION?.trim() ?? "";
  return /^\d+$/.test(version) ? { id, version: Number(version) } : { id };
}

export type PlaceCall = (input: {
  to: string;
  inboundCallId: string;
  agent: CallbackAgent;
  allowList: string[];
}) => Promise<string>;

/** Retell create-phone-call. Returns the new call id. Throws on any failure; the caller does not retry. */
export const placeRetellCall: PlaceCall = async ({ to, inboundCallId, agent, allowList }) => {
  const key = process.env.RETELL_API_KEY;
  if (!key) throw new Error("retell_not_configured");
  const rule = { open: callbackEnabled(process.env.CALLBACK_OPEN), allowList, ownNumbers: ownNumbers(process.env) };
  if (refuseNumber(to, rule)) throw new Error("number_not_allowed");
  if (!agent.id || agent.id === SALES_AGENT_ID) throw new Error("wrong_agent");
  const res = await fetch("https://api.retellai.com/v2/create-phone-call", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from_number: BOOKFRONT_855,
      to_number: to,
      override_agent_id: agent.id,
      override_agent_version: agent.version,
      idempotency_key: idempotencyKey(inboundCallId),
      metadata: { callback: "1", inbound_call_id: inboundCallId },
      honor_internal_dnc: true,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(5000),
  });
  // The reply can quote the phone number, so only the status goes into the error.
  if (!res.ok) throw new Error(`retell_create_call_${res.status}`);
  const json = (await res.json()) as { call_id?: unknown };
  if (typeof json.call_id !== "string" || !json.call_id) throw new Error("retell_create_call_no_id");
  return json.call_id;
};
