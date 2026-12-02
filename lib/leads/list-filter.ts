import { type LeadStatus } from "@/lib/leads/types";

/**
 * Which call list a lead sits on.
 * `new` is always To call, even if a date is filled in (the caller has not saved a result).
 * Any other status with a real follow-up date is Follow-ups, except a final status
 * (do not call, not interested, signed up), which is Completed even with a date.
 * Everything else is Completed.
 */
export type LeadListFilter = "to_call" | "follow_up" | "completed" | "all";
export type LeadListBucket = Exclude<LeadListFilter, "all">;

export const LEAD_LIST_FILTERS: readonly LeadListFilter[] = ["to_call", "follow_up", "completed", "all"];

/** A saved result that leaves the call list even when a date is still on the card. */
const FINAL_STATUS = new Set<LeadStatus>(["do_not_call", "not_interested", "customer"]);

export interface LeadListItem {
  status: LeadStatus;
  follow_up: string | null;
}

function hasFollowUp(value: string | null): boolean {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function leadListBucket(lead: LeadListItem): LeadListBucket {
  if (lead.status === "new") return "to_call";
  if (hasFollowUp(lead.follow_up) && !FINAL_STATUS.has(lead.status)) return "follow_up";
  return "completed";
}

/** True when this lead belongs on the chip the caller has selected. */
export function matches(lead: LeadListItem, filter: LeadListFilter): boolean {
  if (filter === "all") return true;
  return leadListBucket(lead) === filter;
}

export interface LeadActivityTimes {
  last_called_at?: string | null;
  updated_at?: string | null;
}

function parseActivityMs(value: string | null | undefined): number {
  if (!value) return -1;
  const ms = Date.parse(value);
  return Number.isFinite(ms) ? ms : -1;
}

/** Most recent call or update time in epoch milliseconds, or -1 if neither is present. */
export function leadActivityMs(lead: LeadActivityTimes): number {
  return Math.max(parseActivityMs(lead.last_called_at), parseActivityMs(lead.updated_at));
}

/** Sort by last call/update time, newest first. Ties preserve original order. */
export function sortNewestFirst<T extends LeadActivityTimes>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => leadActivityMs(b) - leadActivityMs(a));
}

/** Completed and Follow-ups show the most recently called/updated lead first; other lists keep their order. */
export function sortForFilter<T extends LeadActivityTimes>(list: readonly T[], filter: LeadListFilter): T[] {
  if (filter === "completed" || filter === "follow_up") return sortNewestFirst(list);
  return [...list];
}
