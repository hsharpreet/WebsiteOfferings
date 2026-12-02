import { leadListBucket, type LeadListBucket } from "@/lib/leads/list-filter";
import type { Lead } from "@/lib/leads/types";

export const SEARCH_DEBOUNCE_MS = 200;
export const SEARCH_RESULT_LIMIT = 100;

export interface NormalizedPhone {
  raw: string;
  last10: string;
  last7: string;
}

export type SearchableLead = Pick<Lead, "name" | "phone" | "notes" | "status" | "follow_up"> &
  Partial<Pick<Lead, "category" | "address" | "city" | "owner_name">>;

export interface IndexedLead<T extends SearchableLead = SearchableLead> {
  lead: T;
  bucket: LeadListBucket;
  phone: NormalizedPhone;
  notePhones: NormalizedPhone[];
  text: string;
}

export interface LeadSearchResult<T extends SearchableLead = SearchableLead> {
  lead: T;
  bucket: LeadListBucket;
}

interface ParsedSearchQuery {
  isPhoneLike: boolean;
  rawDigits: string;
  normDigits: string;
  tokens: string[];
}

const NOTE_PHONE_RE = /(?:\+?1[\s().-]*)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}\b|\b\d{3}[\s.-]\d{4}\b/g;

export function digitsOnly(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function normalizePhoneDigits(raw: string | null | undefined): NormalizedPhone {
  const digits = digitsOnly(raw ?? "");
  return {
    raw: digits,
    last10: digits.length >= 10 ? digits.slice(-10) : digits,
    last7: digits.length >= 7 ? digits.slice(-7) : digits,
  };
}

function extractNotePhones(notes: string | null | undefined): NormalizedPhone[] {
  if (!notes) return [];
  const matches = notes.match(NOTE_PHONE_RE);
  if (!matches) return [];
  return matches.map((m) => normalizePhoneDigits(m)).filter((p) => p.raw.length >= 7);
}

/** Pre-computes normalized phone digits and lowercase text once per lead list for sub-ms search. */
export function indexLeadsForSearch<T extends SearchableLead>(leads: readonly T[]): IndexedLead<T>[] {
  return leads.map((lead) => ({
    lead,
    bucket: leadListBucket(lead),
    phone: normalizePhoneDigits(lead.phone),
    notePhones: extractNotePhones(lead.notes),
    text: [
      lead.name,
      lead.owner_name ?? "",
      lead.notes,
      lead.category ?? "",
      lead.address ?? "",
      lead.city ?? "",
      lead.phone,
    ]
      .join(" ")
      .toLowerCase(),
  }));
}

export function parseSearchQuery(raw: string): ParsedSearchQuery | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const hasLetters = /[a-zA-Z\u00C0-\u024F]/.test(trimmed);
  const rawDigits = digitsOnly(trimmed);
  const isPhoneLike = !hasLetters && rawDigits.length > 0;

  let normDigits = rawDigits;
  if (isPhoneLike && rawDigits.length > 1 && rawDigits.startsWith("1")) {
    const hasCountryPrefix =
      trimmed.startsWith("+1") || /^\+?1[\s(.-]/.test(trimmed) || rawDigits.length === 11;
    if (hasCountryPrefix) normDigits = rawDigits.slice(1);
  }

  return {
    isPhoneLike,
    rawDigits,
    normDigits,
    tokens: trimmed.toLowerCase().split(/\s+/).filter(Boolean),
  };
}

function matchesPhoneTarget(target: NormalizedPhone, rawDigits: string, normDigits: string): boolean {
  if (!target.raw) return false;
  if (normDigits.length >= 10) {
    const q10 = normDigits.slice(-10);
    if (target.raw.length >= 10) return target.last10 === q10;
    if (target.raw.length >= 7) return target.last7 === q10.slice(-7);
    return false;
  }
  if (normDigits.length === 7) {
    return target.last7 === normDigits || target.last10.includes(normDigits);
  }
  return target.last10.includes(normDigits) || target.raw.includes(rawDigits);
}

function matchesIndexedEntry(entry: IndexedLead, parsed: ParsedSearchQuery): boolean {
  if (parsed.isPhoneLike) {
    if (matchesPhoneTarget(entry.phone, parsed.rawDigits, parsed.normDigits)) return true;
    if (
      parsed.normDigits.length >= 7 &&
      entry.notePhones.some((p) => matchesPhoneTarget(p, parsed.rawDigits, parsed.normDigits))
    ) {
      return true;
    }
  }
  return parsed.tokens.every((token) => entry.text.includes(token));
}

/** Searches pre-indexed leads across every list at once (phone digits + case-insensitive name/owner/notes). */
export function searchIndexedLeads<T extends SearchableLead>(
  indexed: readonly IndexedLead<T>[],
  query: string,
): LeadSearchResult<T>[] {
  const parsed = parseSearchQuery(query);
  if (!parsed) return [];
  const results: LeadSearchResult<T>[] = [];
  for (const entry of indexed) {
    if (matchesIndexedEntry(entry, parsed)) {
      results.push({ lead: entry.lead, bucket: entry.bucket });
    }
  }
  return results;
}

/** Convenience wrapper for searching an unindexed list directly. */
export function searchLeads<T extends SearchableLead>(leads: readonly T[], query: string): LeadSearchResult<T>[] {
  return searchIndexedLeads(indexLeadsForSearch(leads), query);
}
