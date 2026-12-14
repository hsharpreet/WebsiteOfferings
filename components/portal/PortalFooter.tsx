"use client";

import Link from "next/link";
import { Peeker } from "@/components/after-hours/Peeker";
import { CanadaFlag } from "@/components/i18n/CanadaFlag";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";

/** Stripe's no-code Customer Portal login link (manage card, invoices, cancel). Hidden until set. */
const PORTAL_URL = process.env.NEXT_PUBLIC_STRIPE_PORTAL_URL ?? "";

/** Shared footer, re-skinned to demo 3: who runs Bookfront, legal links, AI disclosure. */
export function PortalFooter() {
  const t = usePortalCopy();
  const p = usePagesCopy();

  return (
    <footer className="ah-foot">
      <div className="ah-wrap">
        <div className="ah-foot-edge">
          <Peeker slot="footer" />
        </div>
        <p className="ah-small ah-ai-disclosure">{t.aiDisclosure}</p>
        <div className="ah-foot-grid">
          <div>
            <p>{p.footer.operatedBy}</p>
            <p className="ah-foot-email">
              <a href="mailto:hello@bookfront.ca">hello@bookfront.ca</a>
            </p>
            <p>
              <span className="ah-foot-canada">
                <CanadaFlag className="ah-foot-flag" /> {t.footerCanada}
              </span>{" "}
              · {t.rights}
            </p>
          </div>
          <nav aria-label="Footer">
            <ul className="ah-foot-links">
              <li><Link href="/support">{p.footer.support}</Link></li>
              <li><Link href="/privacy">{t.privacy}</Link></li>
              <li><Link href="/terms">{t.terms}</Link></li>
              <li><Link href="/what-you-get">{p.footer.whatYouGet}</Link></li>
              <li><Link href="/refund">{p.footer.refund}</Link></li>
              <li><Link href="/offer">{p.footer.offer}</Link></li>
              <li><Link href="/messaging">{p.footer.messaging}</Link></li>
              {PORTAL_URL && (
                <li>
                  <a href={PORTAL_URL} target="_blank" rel="noopener noreferrer">
                    {p.footer.manage}
                  </a>
                </li>
              )}
            </ul>
          </nav>
          <p className="ah-foot-note">{p.footer.note}</p>
        </div>
      </div>
    </footer>
  );
}
