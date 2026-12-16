/**
 * Minimal Supabase (PostgREST) access for server routes, over fetch, with the service-role key.
 * Server only: the service-role key bypasses RLS. Call sites: the Stripe webhook, /api/onboarding,
 * /api/demo-shop/*, /api/cron/reminders (see supabase/migrations/0003), short links and VoIP.ms
 * (0006), /api/retell/inbound plus /api/retell/events (0008, ADR 0025), and `app_settings`
 * from /api/cron/leads plus /api/leads/daily (0009), and /api/leads/text-info (0014).
 * `callback_attempts` (0018): /api/retell/events, through lib/callback/store.ts.
 * `bookings` (0013, ADR 0030): the booking routes, through lib/booking/get-repo.ts.
 * `booking_settings` (0017): through lib/booking/settings-store.ts.
 * `app_settings` also holds the booking-text limit counts (lib/booking/sms-cap.ts).
 * `booking_sms_optouts` and `booking_sms_pending` (0015): through lib/booking/sms-store.ts.
 * Throws DbError on a failed request so callers can decide what a database outage means.
 */
export class DbError extends Error {
  /** The raw reply. It can quote a whole row (name, phone, email, token), so it is hidden from logs. */
  declare readonly body: string;

  constructor(
    public status: number,
    body: string,
  ) {
    const code = /"code"\s*:\s*"([A-Za-z0-9_]{1,20})"/.exec(body)?.[1];
    super(code ? `db ${status} ${code}` : `db ${status}`);
    Object.defineProperty(this, "body", { value: body, enumerable: false });
  }
}

export function isDbConfigured(): boolean {
  return Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

type Row = Record<string, unknown>;

async function request<T>(method: string, path: string, body?: unknown, prefer?: string): Promise<T> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) throw new DbError(0, "Supabase is not configured");
  const res = await fetch(`${base}/rest/v1/${path}`, {
    method,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(prefer ? { Prefer: prefer } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  const text = await res.text();
  if (!res.ok) throw new DbError(res.status, text);
  return (text ? JSON.parse(text) : []) as T;
}

/** `query` is a PostgREST filter string, e.g. "token=eq.abc&select=*". Values must be encoded by the caller. */
export function dbSelect<T = Row>(table: string, query: string): Promise<T[]> {
  return request<T[]>("GET", `${table}?${query}`);
}

export async function dbInsert<T = Row>(table: string, row: Row): Promise<T> {
  const rows = await request<T[]>("POST", table, row, "return=representation");
  return rows[0];
}

/** Insert, or do nothing when a row with the same `onConflict` column exists. */
export async function dbInsertIgnore(table: string, row: Row, onConflict: string): Promise<void> {
  await request("POST", `${table}?on_conflict=${onConflict}`, row, "resolution=ignore-duplicates,return=minimal");
}

/**
 * Like dbInsertIgnore, but says whether a new row was created (true) or one already existed
 * (false). PostgREST returns only the rows actually inserted. Used for webhook idempotency.
 */
export async function dbInsertIgnoreCreated(table: string, row: Row, onConflict: string): Promise<boolean> {
  const rows = await request<Row[]>(
    "POST",
    `${table}?on_conflict=${onConflict}&select=${onConflict}`,
    row,
    "resolution=ignore-duplicates,return=representation",
  );
  return Array.isArray(rows) && rows.length > 0;
}

/** Insert, or overwrite the row with the same `onConflict` column. */
export async function dbUpsert(table: string, row: Row, onConflict: string): Promise<void> {
  await request("POST", `${table}?on_conflict=${onConflict}`, row, "resolution=merge-duplicates,return=minimal");
}

export function dbUpdate<T = Row>(table: string, query: string, patch: Row): Promise<T[]> {
  return request<T[]>("PATCH", `${table}?${query}`, patch, "return=representation");
}

/** Deletes the rows matching a filter (the filter is required, so a call can never empty a table). */
export async function dbDelete(table: string, query: string): Promise<void> {
  if (!query.trim()) throw new DbError(0, "dbDelete needs a filter");
  await request("DELETE", `${table}?${query}`, undefined, "return=minimal");
}

/** Calls a Postgres function. The body is the named arguments. Service role only. */
export function dbRpc<T>(fn: string, args: Row): Promise<T> {
  return request<T>("POST", `rpc/${fn}`, args);
}

/** Number of rows matching a filter. */
export async function dbCount(table: string, query: string): Promise<number> {
  const rows = await dbSelect<{ count: number }>(table, `${query}${query ? "&" : ""}select=count`);
  return rows[0]?.count ?? 0;
}
