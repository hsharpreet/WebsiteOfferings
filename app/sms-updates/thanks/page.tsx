import type { Metadata } from "next";
import Link from "next/link";
import { PlainShell } from "@/components/legal/PlainShell";

export const metadata: Metadata = {
  title: "Request received — Bookfront",
  robots: { index: false },
};

export default function SmsUpdatesThanksPage() {
  return (
    <PlainShell>
      <h1 className="m-0 text-xl font-semibold">Thanks, we got your request</h1>
      <p className="mt-2 text-sm text-[#374151]">
        We&rsquo;ll email your next steps within 1 business day. If you ticked the text box, you&rsquo;ll also
        get Bookfront updates by text. Reply STOP to any text to opt out.
      </p>
      <p className="mt-4 text-sm">
        <Link href="/" className="underline">Back to Bookfront</Link>
      </p>
    </PlainShell>
  );
}
