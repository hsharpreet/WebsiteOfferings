/**
 * WEB-012: the thank-you text a new sign-up gets from Bookfront's toll-free number, and the
 * request number shown in that text, the owner email and the welcome email. Pure except
 * `sendSignupThankYou`. Copy is EN/FR/ES, Canadian spelling.
 */
import { after } from "next/server";
import { dbInsert, isDbConfigured } from "@/lib/db";
import type { SignupRecord } from "@/lib/signup-notify";
import { normalisePhone, sendSms, type SmsResult } from "@/lib/sms";
import { BOOKFRONT_SENDER } from "@/lib/sms-templates";

export type SmsLang = "en" | "fr" | "es";

/** A short human request number from the Stripe session id: "BF-7K3QXZ". Same every time for one sign-up. */
export function requestNumber(stripeSession: string): string {
  const tail = stripeSession.replace(/[^A-Za-z0-9]/g, "").slice(-6).toUpperCase();
  return tail ? `BF-${tail}` : "BF-000000";
}

/** The customer's language for texts: the first of English/French/Spanish among their chosen site languages, else English. */
export function smsLanguage(languages: string): SmsLang {
  for (const raw of languages.split(",")) {
    const l = raw.trim().toLowerCase();
    if (l === "english" || l === "en") return "en";
    if (l === "french" || l === "français" || l === "francais" || l === "fr") return "fr";
    if (l === "spanish" || l === "español" || l === "espanol" || l === "es") return "es";
  }
  return "en";
}

export function signupThankYouSms(number: string, lang: SmsLang): string {
  const p = `${BOOKFRONT_SENDER}: `;
  if (lang === "fr")
    return `${p}Merci de votre inscription! Nous avons reçu votre demande (n° ${number}). Quelqu'un communiquera bientôt avec vous. Répondez ici si vous avez des instructions particulières. Des frais de messagerie peuvent s'appliquer. Répondez STOP pour vous désabonner.`;
  if (lang === "es")
    return `${p}¡Gracias por registrarse! Recibimos su solicitud (n.º ${number}). Alguien se pondrá en contacto pronto. Responda aquí con cualquier instrucción especial. Pueden aplicar tarifas de mensajes. Responda STOP para cancelar.`;
  return `${p}Thanks for signing up! We got your request (#${number}). Someone will be in touch soon. Reply here with any special instructions. Msg & data rates may apply. Reply STOP to opt out.`;
}

/**
 * Sends the thank-you once, only when the person ticked the text box. Never throws: a text problem
 * must never fail the Stripe webhook. The caller only calls this for a newly saved sign-up, which is
 * what makes it once per sign-up.
 */
export async function sendSignupThankYou(
  record: SignupRecord,
  send: (to: string, body: string) => Promise<SmsResult> = sendSms,
): Promise<"sent" | "skipped" | "failed"> {
  try {
    if (record.sms_opt_in !== "yes") return "skipped";
    const to = normalisePhone(record.phone);
    if (!to) return "skipped";
    const body = signupThankYouSms(requestNumber(record.stripe_session), smsLanguage(record.languages));
    const res = await send(to, body);
    if (isDbConfigured()) {
      await dbInsert("sms_log", {
        kind: "signup_thank_you",
        to_phone: to,
        body,
        provider: "twilio",
        twilio_sid: res.sid ?? null,
        ok: res.ok,
        error: res.error ?? null,
      }).catch((err) => console.error("[signup-sms] sms_log failed", err));
    }
    if (!res.ok) console.error("[signup-sms] thank-you text failed", res.error);
    return res.ok ? "sent" : "failed";
  } catch (err) {
    console.error("[signup-sms] thank-you text crashed", err);
    return "failed";
  }
}

/** Runs the text after the webhook has answered (Next `after`); outside a request it just starts it. Never throws. */
export function sendSignupThankYouAfterResponse(record: SignupRecord): void {
  const work = async () => {
    await sendSignupThankYou(record);
  };
  try {
    after(work);
  } catch {
    void work();
  }
}
