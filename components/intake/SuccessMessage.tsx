"use client";

import Link from "next/link";
import { useSupportCopy } from "@/lib/i18n/context";

/** The thank-you text after payment, in the visitor's language. */
export function SuccessMessage() {
  const s = useSupportCopy().success;
  return (
    <>
      <h2 className="display text-2xl mb-3 text-ice">{s.title}</h2>
      <p className="text-chrome mb-6">{s.body}</p>
    </>
  );
}

/** The button to the details form (the server works out the link with the checkout session). */
export function DetailsButton({ href }: { href: string }) {
  const s = useSupportCopy().success;
  return <Link href={href} className="btn btn-primary mb-3">{s.details}</Link>;
}

export function DemoButton() {
  const s = useSupportCopy().success;
  return <Link href="/demos" className="btn btn-glass">{s.demo}</Link>;
}
