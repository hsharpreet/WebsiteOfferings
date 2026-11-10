import type { Metadata } from "next";
import Link from "next/link";
import { PlainShell } from "@/components/legal/PlainShell";
import { BOOKFRONT_SMS_OPT_IN } from "@/lib/sms-templates";
import { submitSmsSignup } from "./actions";

/**
 * Standalone SMS opt-in page for Twilio toll-free review (rejections 30506/30508, docs/19).
 * Server-rendered, one screen, no steps, works without JavaScript. The SMS box is optional and
 * starts unticked: no `checked`/`defaultChecked`, no saved state. Nothing else is pre-selected.
 */
export const metadata: Metadata = {
  title: "Text updates — Bookfront",
  description:
    "Get text updates about your Bookfront website request from Bookfront (Tru Agentic AI Inc.). Optional.",
};

const input =
  "mt-1 block w-full rounded-md border border-[#9ca3af] bg-white px-3 py-2 text-base text-[#111827] placeholder:text-[#6b7280] focus:border-[#111827] focus:outline-none";

export default function SmsUpdatesPage() {
  return (
    <PlainShell>
      <h1 className="m-0 text-xl font-semibold">Bookfront</h1>
      <p className="m-0 mt-1 text-sm text-[#374151]">Get text updates about your Bookfront website request.</p>

      <form action={submitSmsSignup} className="mt-4 grid gap-3">
        <label className="text-sm font-medium">
          Name
          <input name="name" type="text" required autoComplete="name" maxLength={120} className={input} />
        </label>
        <label className="text-sm font-medium">
          Email
          <input name="email" type="email" required autoComplete="email" maxLength={200} className={input} />
        </label>
        <label className="text-sm font-medium">
          Mobile phone
          <input name="phone" type="tel" required autoComplete="tel" maxLength={40} className={input} />
        </label>

        {/* Optional and unticked. Not `required`; the form submits fine without it. */}
        <div className="flex items-start gap-3 rounded-md border border-[#e5e7eb] p-3 text-sm leading-snug text-[#111827]">
          <input id="smsOptIn" name="smsOptIn" type="checkbox" value="yes" className="sms-optin-box" />
          <div>
            <label htmlFor="smsOptIn">{BOOKFRONT_SMS_OPT_IN}</label>{" "}
            <Link href="/terms" className="underline">Terms</Link>
            {" · "}
            <Link href="/privacy" className="underline">Privacy</Link>
          </div>
        </div>

        <button
          type="submit"
          className="mt-1 rounded-md bg-[#111827] px-4 py-3 text-base font-semibold text-white hover:bg-[#1f2937]"
        >
          Send request
        </button>
      </form>
    </PlainShell>
  );
}
