import Link from "next/link";
import type { ReactNode } from "react";
import { PRICING } from "@/lib/pricing";

/** Bookfront mark: a storefront with a "B" in the window. Plain SVG, no JS, and no tick anywhere. */
export function BookfrontLogo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="Bookfront logo">
      <rect x="1" y="1" width="38" height="38" rx="9" fill="#0c1422" />
      <path d="M8 14h24l-2-5H10z" fill="#ff4d5e" />
      <rect x="9" y="16" width="22" height="15" rx="2" fill="none" stroke="#ffffff" strokeWidth="2.2" />
      <text x="20" y="28.2" textAnchor="middle" fontSize="11" fontWeight="700" fill="#ffffff" fontFamily="Arial, sans-serif">B</text>
    </svg>
  );
}

/** "Bookfront is operated by Tru Agentic AI Inc. · BN … · email" — same line as the site footer. */
export function LegalLine() {
  return (
    <>
      Bookfront is operated by {PRICING.legalName} · BN {PRICING.businessNumber} ·{" "}
      <a href={`mailto:${PRICING.email}`} className="underline">{PRICING.email}</a>
    </>
  );
}

/**
 * A plain light page for carrier-review pages (/sms-updates). Everything is server-rendered and
 * readable without JavaScript, on a white background so form controls look like standard ones.
 */
export function PlainShell({ children }: { children: ReactNode }) {
  return (
    <div className="plain-page min-h-screen bg-white text-[#111827]" style={{ colorScheme: "light" }}>
      <header className="mx-auto flex max-w-xl items-center gap-3 px-4 pt-6">
        <Link href="/" className="flex items-center gap-3 text-[#111827] no-underline">
          <BookfrontLogo />
          <span className="text-2xl font-bold tracking-tight">Bookfront</span>
        </Link>
      </header>
      <main className="mx-auto max-w-xl px-4 pb-6 pt-4">{children}</main>
      <footer className="mx-auto max-w-xl border-t border-[#e5e7eb] px-4 py-5 text-xs text-[#4b5563]">
        <p className="m-0">
          <LegalLine />
        </p>
        <p className="m-0 mt-2">
          <Link href="/terms" className="underline">Terms</Link>
          {" · "}
          <Link href="/privacy" className="underline">Privacy</Link>
          {" · "}
          <Link href="/messaging" className="underline">Messaging terms</Link>
        </p>
      </footer>
    </div>
  );
}
