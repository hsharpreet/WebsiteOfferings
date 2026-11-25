"use client";

import Link from "next/link";
import { PortalShell } from "@/components/portal/PortalShell";
import { useLegalCopy } from "@/lib/i18n/context";

export function LegalDoc({ kind }: { kind: "privacy" | "terms" | "refund" | "offer" }) {
  const t = useLegalCopy();
  const sections = kind === "privacy" ? t.privacy : kind === "refund" ? t.refund : kind === "offer" ? t.offer : t.terms;
  const title = kind === "privacy" ? t.privacyTitle : kind === "refund" ? t.refundTitle : kind === "offer" ? t.offerTitle : t.termsTitle;

  return (
    <PortalShell>
      <div className="legal-wrap">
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
      </div>
    </PortalShell>
  );
}
