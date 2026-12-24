import { dbDelete, dbInsertIgnoreCreated, dbSelect, dbUpdate } from "@/lib/db";

export type Outcome = "placed" | "skipped" | "error";

export type AttemptRow = {
  inbound_call_id: string;
  to_e164: string;
  from_e164: string;
  decided_at: string;
  outbound_call_id: string | null;
  outcome: Outcome;
};

export type AttemptStore = {
  /** False when this inbound call already has a row. That is the one-attempt lock. */
  claim(row: AttemptRow): Promise<boolean>;
  finish(inboundCallId: string, outcome: Outcome, outboundCallId: string | null): Promise<void>;
  /** Other calls placed or being placed since `sinceIso`. Skipped rows do not count. */
  recent(sinceIso: string, exceptInboundCallId: string): Promise<{ to_e164: string }[]>;
};

export const KEEP_DAYS = 7;

/** `callback_attempts` (migration 0018), with the service-role key. */
export const supabaseAttemptStore: AttemptStore = {
  async claim(row) {
    // Old rows go when a new call comes in. A failed clean-up must not stop the call-back.
    const cutoff = new Date(Date.parse(row.decided_at) - KEEP_DAYS * 24 * 60 * 60 * 1000).toISOString();
    await dbDelete("callback_attempts", `decided_at=lt.${encodeURIComponent(cutoff)}`).catch((err) =>
      console.error("[callback] clean-up failed", err),
    );
    return dbInsertIgnoreCreated("callback_attempts", row, "inbound_call_id");
  },
  async finish(inboundCallId, outcome, outboundCallId) {
    await dbUpdate("callback_attempts", `inbound_call_id=eq.${encodeURIComponent(inboundCallId)}`, {
      outcome,
      outbound_call_id: outboundCallId,
    });
  },
  recent(sinceIso, exceptInboundCallId) {
    return dbSelect<{ to_e164: string }>(
      "callback_attempts",
      `select=to_e164&decided_at=gte.${encodeURIComponent(sinceIso)}&outcome=neq.skipped` +
        `&inbound_call_id=neq.${encodeURIComponent(exceptInboundCallId)}&limit=1000`,
    );
  },
};
