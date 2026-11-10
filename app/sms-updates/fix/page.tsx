import type { Metadata } from "next";
import Link from "next/link";
import { PlainShell } from "@/components/legal/PlainShell";

export const metadata: Metadata = {
  title: "Check your details — Bookfront",
  robots: { index: false },
};

export default function SmsUpdatesFixPage() {
  return (
    <PlainShell>
      <h1 className="m-0 text-xl font-semibold">Please check your details</h1>
      <p className="mt-2 text-sm text-[#374151]">
        We need your name, a valid email and a mobile number with at least 10 digits. The text box is optional.
      </p>
      <p className="mt-4 text-sm">
        <Link href="/sms-updates" className="underline">Go back to the form</Link>
      </p>
    </PlainShell>
  );
}
