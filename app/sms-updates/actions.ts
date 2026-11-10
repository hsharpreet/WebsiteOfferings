"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { PRICING } from "@/lib/pricing";
import { parseSmsSignup } from "@/lib/sms-signup";
import { BOOKFRONT_SMS_OPT_IN } from "@/lib/sms-templates";

/**
 * /sms-updates submit. Works without JavaScript (a plain form POST to a Server Action).
 * Until Supabase is wired, the consent record goes to the server log (docker logs bookfront)
 * and, when RESEND_API_KEY is set, an email to hello@bookfront.ca. No text is sent from here.
 */
export async function submitSmsSignup(formData: FormData): Promise<void> {
  const parsed = parseSmsSignup(formData);
  if (!parsed.ok) redirect(`/sms-updates/fix`);

  const s = parsed.value;
  const h = await headers();
  const record = {
    at: new Date().toISOString(),
    name: s.name,
    email: s.email,
    phone: s.phone,
    smsOptIn: s.smsOptIn,
    // Proof of what the person agreed to, word for word, and where.
    consentText: s.smsOptIn ? BOOKFRONT_SMS_OPT_IN : null,
    source: "bookfront.ca/sms-updates",
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? null,
    userAgent: h.get("user-agent") ?? null,
  };
  console.log("[sms-updates]", JSON.stringify(record));

  const key = process.env.RESEND_API_KEY;
  if (key) {
    try {
      await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          from: `Bookfront <${PRICING.email}>`,
          to: [PRICING.email],
          reply_to: s.email,
          subject: `New request from ${s.name}${s.smsOptIn ? " (opted in to texts)" : ""}`,
          text: JSON.stringify(record, null, 2),
        }),
      });
    } catch (err) {
      console.error("[sms-updates] email failed", err);
    }
  }

  redirect("/sms-updates/thanks");
}
