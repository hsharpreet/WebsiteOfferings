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

/** Due and overdue dates first. Leads with no date sort last (they are not Follow-ups). */
export function sortFollowUps<T extends { follow_up: string | null }>(list: readonly T[]): T[] {
  return [...list].sort((a, b) => (a.follow_up ?? "9999").localeCompare(b.follow_up ?? "9999"));
}
