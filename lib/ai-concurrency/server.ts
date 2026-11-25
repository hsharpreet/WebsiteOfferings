import { applyRetellFallback, type FallbackChange } from "@/lib/ai-concurrency/fallback";
import type { Ledger } from "@/lib/ai-concurrency/handle";
import { supabaseLedger } from "@/lib/ai-concurrency/supabase-ledger";

let override: Ledger | null = null;

/** Tests swap in the in-memory ledger. Production uses the SQL functions. */
export function setLedgerForTests(ledger: Ledger | null): void {
  override = ledger;
}

export function getLedger(): Ledger {
  return override ?? supabaseLedger;
}

/** Off unless HQ sets this after the webhook URLs and ai_lines rows exist. Never edits the agent. */
export function retellFallbackEnabled(): boolean {
  return process.env.AI_CONCURRENCY_APPLY_RETELL === "1" && Boolean(process.env.RETELL_API_KEY);
}

export function fallbackApplier(): ((change: FallbackChange) => Promise<void>) | undefined {
  if (!retellFallbackEnabled()) return undefined;
  return (change) => applyRetellFallback(change);
}
