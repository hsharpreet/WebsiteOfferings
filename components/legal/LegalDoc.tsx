"use client";

import Link from "next/link";
import { LanguageSwitch } from "@/components/i18n/LanguageSwitch";
import { ThemeSwitch } from "@/components/portal/ThemeSwitch";
import { useLegalCopy } from "@/lib/i18n/context";
import { PRICING } from "@/lib/pricing";

export function LegalDoc({ kind }: { kind: "privacy" | "terms" | "refund" | "offer" }) {
  const t = useLegalCopy();
  const sections = kind === "privacy" ? t.privacy : kind === "refund" ? t.refund : kind === "offer" ? t.offer : t.terms;
  const title = kind === "privacy" ? t.privacyTitle : kind === "refund" ? t.refundTitle : kind === "offer" ? t.offerTitle : t.termsTitle;

  return (
    <>
      <div className="backdrop" aria-hidden>
        <div className="glow glow-red" style={{ top: "-8%", left: "10%" }} />
        <div className="glow glow-blue" style={{ top: "40%", right: "0" }} />
      </div>
      <header className="portal-nav">
        <Link href="/" className="display text-xl text-ice">Bookfront</Link>
        <div className="flex items-center gap-3">
          <a href={PRICING.phoneHref} className="text-sm text-ice">{PRICING.phoneDisplay}</a>
          <LanguageSwitch />
          <ThemeSwitch />
        </div>
      </header>
      <main className="legal-wrap">
        <p className="portal-eyebrow">{t.updated}</p>
        <h1 className="display text-3xl text-ice mb-6">{title}</h1>
        {sections.map((section) => (
          <section key={section.h} className="legal-section">
            <h2>{section.h}</h2>
            <p>{section.p}</p>
          </section>
        ))}
        <p className="mt-8">
          <Link href="/" className="text-ice underline">{t.back}</Link>
        </p>
      </main>
    </>
  );
}
