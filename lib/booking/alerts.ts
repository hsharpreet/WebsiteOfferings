import { runBookingSelfTest, type SelfTestResult } from "@/lib/booking/self-test";

/**
 * Telegram alert to the owner when the booking self-test is not ok (WEB-089 step 8). SERVER ONLY.
 * Off unless BOOKING_ALERTS_ENABLED=1. At most one alert an hour per reason, counted in memory
 * (a restart may repeat one).
 */
export type AlertSender = (text: string) => Promise<void>;

const HOUR_MS = 60 * 60 * 1000;
const sent = new Map<string, number>();

export function resetBookingAlerts(): void {
  sent.clear();
}

export const sendTelegram: AlertSender = async (text) => {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chat = process.env.TELEGRAM_ALERT_CHAT_ID?.trim();
  if (!token || !chat) throw new Error("Telegram alert env is not set");
  // The URL holds the bot token: never put it in an error or a log.
  const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chat, text }),
    signal: AbortSignal.timeout(5_000),
  });
  if (!res.ok) throw new Error(`Telegram answered ${res.status}`);
};

/** True when an alert went out. Never throws: an alert failure must not break the caller. */
export async function alertIfNotOk(
  result: SelfTestResult,
  sender: AlertSender = sendTelegram,
  now: number = Date.now(),
): Promise<boolean> {
  if (process.env.BOOKING_ALERTS_ENABLED !== "1" || result.booking === "ok") return false;
  const last = sent.get(result.reason);
  if (last !== undefined && now - last < HOUR_MS) return false;
  sent.set(result.reason, now);
  try {
    await sender(`Bookfront booking is ${result.booking}: ${result.reason}. See docs/runbooks/booking-restore.md`);
    return true;
  } catch (err) {
    sent.delete(result.reason); // try again on the next check
    console.error("[book] alert failed", err instanceof Error ? err.name : "unknown");
    return false;
  }
}

export async function selfTestAndAlert(sender?: AlertSender): Promise<SelfTestResult> {
  const result = await runBookingSelfTest();
  await alertIfNotOk(result, sender);
  return result;
}
