/**
 * Removes personal data from anything sent to Sentry (WEB-130): emails, phone numbers, request and
 * form bodies, cookies, query strings, private link tokens and the user object. Pure, no SDK import.
 */

const EMAIL = /[\p{L}\p{M}\p{N}._%+-]+(?:@|%40)[\p{L}\p{M}\p{N}.-]+\.\p{L}{2,}/gu;
/** "+14037131007", "(403) 713-1007", "403.713.1007", "1-855-772-2650". Not digits inside ids or words. */
const PHONE = /(?<![\w.+-])(?:(?:\+|%2B)\d{8,15}|(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4})(?![\w-])/gi;
/** Query strings and fragments on full or site-relative URLs: they can carry names, emails or tokens. */
const FULL_URL_QUERY = /(https?:\/\/[^\s?#"'<>]*)[?#][^\s"'<>]*/gi;
const PATH_QUERY = /(\/[\w\-./%[\]]*)\?[^\s"'<>]*=[^\s"'<>]*/g;
/** Private links: /b/<code>, /d/<token>, /m/<token>, /api/m/<token>. */
const PRIVATE_PATH = /\/(b|d|m)\/(?!\[)[^/\s?#"'<>]+/g;

/** Ids, times and SDK bookkeeping: left alone so a long run of digits is not mistaken for a phone. */
const KEEP = new Set([
  "event_id", "trace_id", "span_id", "parent_span_id", "segment_id", "timestamp", "start_timestamp",
  "end_timestamp", "release", "debug_id", "debug_meta", "sdk", "modules", "sdkProcessingMetadata",
]);
/** Dropped wherever they appear. `vars` are local variables on a stack frame. */
const DROP = /^(?:vars|user|cookie|cookies|query_string|body|request_?body|response_?body|form|form_?data|payload)$|(?:^|\.)(?:body|cookies?|query|fragment)(?:\.|$)|^user\./i;
const SECRET_KEY = /^(?:e-?mail|phone|mobile|password|secret|token|authorization)$/i;

const MAX_DEPTH = 12;

export function scrubText(text: string): string {
  return text
    .replace(FULL_URL_QUERY, "$1")
    .replace(PATH_QUERY, "$1")
    .replace(PRIVATE_PATH, "/$1/[token]")
    .replace(EMAIL, "[email]")
    .replace(PHONE, "[phone]");
}

function walk(value: unknown, depth: number): unknown {
  if (typeof value === "string") return scrubText(value);
  if (value === null || typeof value !== "object") return value;
  if (depth >= MAX_DEPTH) return "[removed]";
  if (Array.isArray(value)) return value.map((item) => walk(item, depth + 1));
  const out: Record<string, unknown> = {};
  for (const [key, item] of Object.entries(value)) {
    if (KEEP.has(key)) out[key] = item;
    else if (DROP.test(key)) continue;
    else if (SECRET_KEY.test(key)) out[key] = "[removed]";
    else out[key] = walk(item, depth + 1);
  }
  return out;
}

/** The request keeps only method, scrubbed URL and the browser name. */
function scrubRequest(request: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  if (typeof request.method === "string") out.method = request.method;
  if (typeof request.url === "string") out.url = scrubText(request.url);
  const headers = request.headers as Record<string, unknown> | undefined;
  const agent = headers?.["User-Agent"] ?? headers?.["user-agent"];
  if (typeof agent === "string") out.headers = { "User-Agent": agent };
  return out;
}

/** For Sentry's `beforeSend` (and spans): returns a cleaned copy of the event. */
export function scrubEvent<T extends object>(event: T): T {
  const { request, ...rest } = event as Record<string, unknown>;
  const out = walk(rest, 0) as Record<string, unknown>;
  if (request && typeof request === "object") out.request = scrubRequest(request as Record<string, unknown>);
  return out as T;
}

/** Console and click/typing trails can hold names or message text, so they are never recorded. */
export function scrubBreadcrumb<T extends { category?: string }>(breadcrumb: T): T | null {
  const category = breadcrumb.category ?? "";
  if (category === "console" || category.startsWith("ui.")) return null;
  return walk(breadcrumb, 0) as T;
}
