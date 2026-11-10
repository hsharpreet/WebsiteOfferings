/**
 * The /sms-updates form (Twilio opt-in proof, docs/19). Pure parsing so it can be tested.
 * The SMS box is optional: a missing value means "not opted in", and the form is valid either way.
 */
export interface SmsSignup {
  name: string;
  email: string;
  phone: string;
  smsOptIn: boolean;
}

export type SmsSignupResult = { ok: true; value: SmsSignup } | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function field(form: FormData, key: string, max: number): string {
  const v = form.get(key);
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export function parseSmsSignup(form: FormData): SmsSignupResult {
  const name = field(form, "name", 120);
  const email = field(form, "email", 200);
  const phone = field(form, "phone", 40);
  // A checkbox posts its value only when ticked. Anything else is "no".
  const smsOptIn = form.get("smsOptIn") === "yes";

  if (!name) return { ok: false, error: "name" };
  if (!EMAIL_RE.test(email)) return { ok: false, error: "email" };
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) return { ok: false, error: "phone" };

  return { ok: true, value: { name, email, phone, smsOptIn } };
}
