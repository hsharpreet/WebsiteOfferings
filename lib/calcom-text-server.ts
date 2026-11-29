/** Live wiring (database + Twilio) for lib/calcom-text.ts. Server only. */
import { dbCount, dbDelete, dbInsert, dbInsertIgnoreCreated, dbUpdate } from "@/lib/db";
import { sendSms } from "@/lib/sms";
import type { CalDeps } from "@/lib/calcom-text";

const enc = encodeURIComponent;

export function liveCalDeps(): CalDeps {
  return {
    isDemoBooking: async (uid) => (await dbCount("demo_bookings", `cal_uid=eq.${enc(uid)}`).catch(() => 0)) > 0,
    isOptedOut: async (phone) => (await dbCount("sms_optouts", `phone=eq.${enc(phone)}`).catch(() => 0)) > 0,
    claim: (key, job) =>
      dbInsertIgnoreCreated("calcom_text_events", { event_key: key, booking_uid: job.uid, trigger_event: job.event, status: "pending" }, "event_key"),
    release: (key) => dbDelete("calcom_text_events", `event_key=eq.${enc(key)}`),
    setStatus: async (key, status) => {
      await dbUpdate("calcom_text_events", `event_key=eq.${enc(key)}`, { status });
    },
    send: (to, body, from) => sendSms(to, body, from),
    resolveSender: (envVar) => process.env[envVar]?.trim() || undefined,
    log: async (row) => {
      await dbInsert("sms_log", { ...row, provider: "twilio" });
    },
  };
}
