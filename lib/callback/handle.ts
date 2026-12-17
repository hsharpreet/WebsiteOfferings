import { BOOKFRONT_855, callbackEnabled, decideCallback, parseAllowList, parseEndedCall } from "@/lib/callback/logic";
import { callbackAgent, placeRetellCall,type CallbackAgent, type PlaceCall } from "@/lib/callback/retell-call";
import { supabaseAttemptStore, type AttemptStore } from "@/lib/callback/store";

type Deps = { store: AttemptStore; agent: CallbackAgent | null; place: PlaceCall; now: () => Date };

const production: Omit<Deps, "agent"> = {
  store: supabaseAttemptStore,
  place: placeRetellCall,
  now: () => new Date(),
};

let override: Partial<Deps> | null = null;

/** Tests swap in a fake store, agent, client or clock. */
export function setCallbackDepsForTests(deps: Partial<Deps> | null): void {
  override = deps;
}

/**
 * Beside the slot release on `call_ended`. With the flag off it returns at once. It never
 * throws: one attempt per inbound call, and an error must not make Retell resend the event.
 */
export async function handleCallback(payload: unknown): Promise<void> {
  if (!callbackEnabled(process.env.CALLBACK_DEMO_ENABLED)) return;
  try {
    const call = parseEndedCall(payload);
    if (!call) return;
    const { store, agent, place, now } = { ...production, agent: callbackAgent(), ...override };
    const at = now();
    const allowList = parseAllowList(process.env.CALLBACK_DEMO_ALLOW_E164);
    const decision = decideCallback({ enabled: true, allowList, call, now: at });
    const row = {
      inbound_call_id: call.callId,
      from_e164: BOOKFRONT_855,
      decided_at: at.toISOString(),
      outbound_call_id: null,
    };
    if (!decision.call) {
      // Only an allow-listed number is ever stored. A quiet-hours skip is kept so a resent
      // event after opening time cannot place the call late.
      if (decision.reason === "quiet_hours") await store.claim({ ...row, to_e164: call.fromNumber, outcome: "skipped" });
      return;
    }
    if (!agent) {
      console.warn("[callback] no call-back agent is set, so no call was placed");
      return;
    }
    // Saved as "error" first: if anything dies before Retell answers, the row does not claim a call.
    if (!(await store.claim({ ...row, to_e164: decision.to, outcome: "error" }))) return;
    const outboundId = await place({ to: decision.to, inboundCallId: call.callId, agent, allowList });
    await store.finish(call.callId, "placed", outboundId);
  } catch (err) {
    console.error("[callback] failed", safeReason(err));
  }
}

/**
 * Only our own short error codes are logged. Any other error (a JSON parse error, say) can quote
 * a reply that holds a phone number, so just its type goes in the log.
 */
function safeReason(err: unknown): string {
  if (!(err instanceof Error)) return "unknown";
  return /^(db \d|retell_|number_not_allowed|wrong_agent)/.test(err.message) ? err.message : err.name;
}
