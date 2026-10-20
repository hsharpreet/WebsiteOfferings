import type { Metadata } from "next";
import Link from "next/link";
import { IntakeForm } from "@/components/intake/IntakeForm";

export const metadata: Metadata = {
  title: "Request your website — Bookfront",
  description:
    "Fill out our short form and we'll build your business website in 2 business days.",
};

export default function RequestPage() {
  return (
    <>
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" style={{ top: "5%", left: "20%" }} />
        <div className="glow glow-blue" style={{ top: "70%", right: "15%" }} />
      </div>

      {/* Nav */}
      <header className="portal-nav">
        <Link href="/" className="display text-xl text-ice">
          Bookfront
        </Link>
        <Link href="/s/northline" className="btn btn-glass text-sm py-2">
          See a demo
        </Link>
      </header>

      <div className="intake-wrap">
        <IntakeForm />
      </div>
    </>
  );
}
