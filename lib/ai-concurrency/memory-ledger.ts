import { decide, normalizeE164, STALE_MS, type AiShopMatch, type ClaimResult, type ReleaseResult } from "@/lib/ai-concurrency/logic";

export type MemoryLine = {
  id: string;
  businessName: string;
  retellPhone: string;
  retellAgentId: string | null;
  shopPhone: string | null;
  maxConcurrent: number;
};

type LiveRow = {
  callId: string;
  lineId: string;
  action: "accept" | "forward" | "hold";
  forwardTo: string | null;
  fromNumber: string;
  startedAt: number;
  endedAt: number | null;
};

/**
 * In-memory twin of claim_ai_inbound / release_ai_call (migration 0008).
 * Tests use this. Production uses the SQL functions through the Supabase ledger.
 */
export class MemoryLedger {
  private lines: MemoryLine[] = [];
  private calls: LiveRow[] = [];
  private seq = 0;

  addLine(line: Omit<MemoryLine, "id"> & { id?: string }): MemoryLine {
    const saved: MemoryLine = {
      id: line.id ?? `line-${++this.seq}`,
      businessName: line.businessName,
      retellPhone: normalizeE164(line.retellPhone),
      retellAgentId: line.retellAgentId,
      shopPhone: line.shopPhone ? normalizeE164(line.shopPhone) : null,
      maxConcurrent: line.maxConcurrent,
    };
    this.lines.push(saved);
    return saved;
  }

  async claim(input: {
    retellNumber: string;
    callId: string;
    fromNumber: string;
    agentId: string | null;
    nowMs?: number;
  }): Promise<ClaimResult> {
    const now = input.nowMs ?? Date.now();
    if (!input.callId.trim()) return emptyClaim();

    const existing = this.calls.find((row) => row.callId === input.callId);
    if (existing) return this.snapshot(existing.lineId, existing.action, existing.forwardTo, true, now);

    const line = this.findLine(input.retellNumber, input.agentId);
    if (!line) return emptyClaim();

    const live = this.liveAccepts(line.id, now);
    const action = decide(live, line.maxConcurrent, line.shopPhone);
    const forwardTo = action === "forward" ? line.shopPhone : null;
    this.calls.push({
      callId: input.callId,
      lineId: line.id,
      action,
      forwardTo,
      fromNumber: input.fromNumber,
      startedAt: now,
      endedAt: null,
    });
    const liveAfter = action === "accept" ? live + 1 : live;
    return {
      action,
      forwardTo,
      idempotent: false,
      lineId: line.id,
      liveAccepts: liveAfter,
      maxConcurrent: line.maxConcurrent,
      retellPhone: line.retellPhone,
      shopPhone: line.shopPhone,
      atCap: liveAfter >= line.maxConcurrent,
    };
  }

  async release(callId: string, nowMs?: number): Promise<ReleaseResult | null> {
    const now = nowMs ?? Date.now();
    const row = this.calls.find((item) => item.callId === callId);
    if (!row) return null;
    if (row.endedAt === null) row.endedAt = now;
    const line = this.lines.find((item) => item.id === row.lineId);
    if (!line) return null;
    const live = this.liveAccepts(line.id, now);
    return {
      found: true,
      lineId: line.id,
      retellPhone: line.retellPhone,
      shopPhone: line.shopPhone,
      liveAccepts: live,
      maxConcurrent: line.maxConcurrent,
      belowCap: live < line.maxConcurrent,
    };
  }

  /** Phone only. Does not match a different shop by agent id, and does not count a call. */
  async findShop(retellNumber: string): Promise<AiShopMatch | null> {
    const line = this.findLine(retellNumber, null);
    if (!line) return null;
    return {
      businessName: line.businessName,
      retellPhone: line.retellPhone,
      shopPhone: line.shopPhone,
      maxConcurrent: line.maxConcurrent,
    };
  }

  private findLine(retellNumber: string, agentId: string | null): MemoryLine | undefined {
    const phone = normalizeE164(retellNumber);
    const byPhone = this.lines.find((line) => line.retellPhone === phone);
    if (byPhone) return byPhone;
    if (!agentId) return undefined;
    return this.lines.find((line) => line.retellAgentId === agentId);
  }

  private liveAccepts(lineId: string, now: number): number {
    return this.calls.filter(
      (row) => row.lineId === lineId && row.action === "accept" && row.endedAt === null && now - row.startedAt < STALE_MS,
    ).length;
  }

  private snapshot(lineId: string, action: LiveRow["action"] | "passthrough", forwardTo: string | null, idempotent: boolean, now: number): ClaimResult {
    const line = this.lines.find((item) => item.id === lineId);
    if (!line) return emptyClaim();
    const live = this.liveAccepts(line.id, now);
    return {
      action,
      forwardTo,
      idempotent,
      lineId: line.id,
      liveAccepts: live,
      maxConcurrent: line.maxConcurrent,
      retellPhone: line.retellPhone,
      shopPhone: line.shopPhone,
      atCap: live >= line.maxConcurrent,
    };
  }
}

function emptyClaim(): ClaimResult {
  return {
    action: "passthrough",
    forwardTo: null,
    idempotent: false,
    lineId: null,
    liveAccepts: 0,
    maxConcurrent: 0,
    retellPhone: null,
    shopPhone: null,
    atCap: false,
  };
}
