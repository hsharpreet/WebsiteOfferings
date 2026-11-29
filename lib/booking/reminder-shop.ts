/**
 * WEB-085 step 18: which shop name and which Twilio sender a reminder uses.
 *
 * Client shops are the same map as the Cal.com webhook (Run 67): `CalShopConfig.id`
 * is the site slug, and `senderEnvVar` names the env var that holds that shop's number.
 * Numbers never live in git. A client shop with no sender, or whose sender is Bookfront's
 * own 855 (`TWILIO_FROM_NUMBER`), is skipped. It never falls back to that number.
 * A booking with no client-shop row keeps the shared in-house sender (WEB-089), which is
 * not the 855.
 */
import { BOOKFRONT_SENDER_ENV, getCalShops, type CalShopConfig } from "@/lib/calcom-text";

export interface ReminderDispatch {
  /** Name printed in the text. Client shops use the map's shopName. */
  shopName: string;
  /** Sender for a client shop. Null when the text must not be sent. */
  from: string | null;
  /**
   * True when this booking belongs to a client shop in the Cal.com map.
   * The caller must send from `from` and must not use Bookfront's 855.
   */
  ownSender: boolean;
}

export function resolveReminderDispatch(
  site: { slug: string; name: string },
  shops: readonly CalShopConfig[],
  readSender: (envVar: string) => string | undefined,
): ReminderDispatch {
  const client = shops.find((shop) => !shop.isBookfrontCall && shop.id === site.slug);
  if (!client) return { shopName: site.name, from: null, ownSender: false };

  if (client.senderEnvVar === BOOKFRONT_SENDER_ENV) {
    return { shopName: client.shopName, from: null, ownSender: true };
  }
  const raw = (readSender(client.senderEnvVar) ?? "").trim();
  const bookfront = (readSender(BOOKFRONT_SENDER_ENV) ?? "").trim();
  if (!raw || (bookfront !== "" && raw === bookfront)) {
    return { shopName: client.shopName, from: null, ownSender: true };
  }
  return { shopName: client.shopName, from: raw, ownSender: true };
}

/** What the reminder cron uses: shop map from env, sender values from env, no numbers in code. */
export function reminderShopFromEnv(
  site: { slug: string; name: string },
  env: NodeJS.ProcessEnv = process.env,
): ReminderDispatch {
  return resolveReminderDispatch(site, getCalShops(env), (name) => env[name]);
}
