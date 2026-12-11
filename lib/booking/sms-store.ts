import {
  bookingLine,
  getDevSmsStore,
  type BookingSmsStore,
  type PendingConfirmChoice,
  type PendingConfirmOption,
} from "@/lib/booking/texts";
import { dbCount, dbDelete, dbInsertIgnore, dbSelect, dbUpsert, isDbConfigured } from "@/lib/db";
import type { Locale } from "@/lib/i18n/types";

/**
 * STOP/START and pending replies in Supabase (WEB-089 step 4e, migration 0015). SERVER ONLY.
 * Errors are thrown, never swallowed: a sender that cannot check an opt-out must not send.
 */

const OPTOUTS = "booking_sms_optouts";
const PENDING = "booking_sms_pending";
const enc = encodeURIComponent;

interface PendingRow {
  options: PendingConfirmOption[];
  locale: Locale;
  created_at: string;
  expires_at: string;
}

export function createSupabaseSmsStore(): BookingSmsStore {
  return {
    async isOptedOut(phone, line) {
      // A STOP on the shared number covers every Bookfront booking text, whatever line sends it.
      const lines = [...new Set([bookingLine(line), bookingLine()])];
      const filter = `client_phone=eq.${enc(phone)}&shop_line=in.(${lines.map(enc).join(",")})`;
      return (await dbCount(OPTOUTS, filter)) > 0;
    },
    async setOptOut(phone, optedOut, at, line) {
      const shopLine = bookingLine(line);
      if (optedOut) {
        const row = { shop_line: shopLine, client_phone: phone, opted_out_at: at };
        await dbInsertIgnore(OPTOUTS, row, "shop_line,client_phone");
      } else {
        await dbDelete(OPTOUTS, `shop_line=eq.${enc(shopLine)}&client_phone=eq.${enc(phone)}`);
      }
    },
    async getPendingConfirm(phone): Promise<PendingConfirmChoice | null> {
      const [row] = await dbSelect<PendingRow>(PENDING, `client_phone=eq.${enc(phone)}&select=*`);
      if (!row) return null;
      return { phone, options: row.options, locale: row.locale, createdAt: row.created_at, expiresAt: row.expires_at };
    },
    async setPendingConfirm(choice) {
      const row = {
        client_phone: choice.phone,
        options: choice.options,
        locale: choice.locale,
        created_at: choice.createdAt,
        expires_at: choice.expiresAt,
      };
      await dbUpsert(PENDING, row, "client_phone");
    },
    async clearPendingConfirm(phone) {
      await dbDelete(PENDING, `client_phone=eq.${enc(phone)}`);
    },
  };
}

/** False in a production build with no database: STOP must never live only in memory there. */
export function smsStoreAvailable(): boolean {
  return isDbConfigured() || process.env.NODE_ENV !== "production";
}

/** Supabase whenever it is configured; the in-memory store only in dev and tests. */
export function getSmsStore(): BookingSmsStore {
  return isDbConfigured() ? createSupabaseSmsStore() : getDevSmsStore();
}
