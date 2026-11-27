"use client";

import Link from "next/link";
import { CanadaFlag } from "@/components/i18n/CanadaFlag";
import { MailingAddress } from "@/components/legal/MailingAddress";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";

/** Stripe's no-code Customer Portal login link (manage card, invoices, cancel). Hidden until set. */
const PORTAL_URL = process.env.NEXT_PUBLIC_STRIPE_PORTAL_URL ?? "";

/** Shared footer: who runs Bookfront, legal links (standard place for them), billing portal. */
export function PortalFooter() {
  const t = usePortalCopy();
  const p = usePagesCopy();

  return (
    <footer className="portal-footer">
      <nav className="portal-footer-links" aria-label="Footer">
        <Link href="/support">{p.footer.support}</Link>
        <Link href="/privacy">{t.privacy}</Link>
        <Link href="/terms">{t.terms}</Link>
        <Link href="/what-you-get">{p.footer.whatYouGet}</Link>
        <Link href="/refund">{p.footer.refund}</Link>
        <Link href="/offer">{p.footer.offer}</Link>
        <Link href="/messaging">{p.footer.messaging}</Link>
        {PORTAL_URL && (
          <a href={PORTAL_URL} target="_blank" rel="noopener noreferrer">
            {p.footer.manage}
          </a>
        )}
      </nav>
      <p className="text-chrome text-sm">
        <CanadaFlag className="portal-flag-inline" /> {t.footerCanada} · {t.rights}
      </p>
      <p className="text-chrome text-sm mt-1">{p.footer.operatedBy}</p>
      <MailingAddress className="text-chrome text-sm mt-1" />
      <p className="text-chrome/80 text-xs mt-3 mx-auto max-w-xl">{p.footer.note}</p>
    </footer>
  );
}
