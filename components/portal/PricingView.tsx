"use client";

import Link from "next/link";
import { Flow, FlowBlock, FlowIntro, PortalShell } from "@/components/portal/PortalShell";
import { CustomRequestsBand, PricingTable } from "@/components/portal/PricingTable";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";

/**
 * The simplified pricing page (WEB-049, refined WEB-118 / r99):
 * 3 compact plan tiles with top key included items + collapsible "See everything included" inside
 * each tile, one short link to /pricing/details for add-on packs & how pricing is calculated,
 * the Custom requests band (#custom-requests), and legal links at the bottom.
 * Every number comes from lib/pricing (the same constants checkout charges from).
 */
export function PricingView() {
  const t = usePortalCopy();
  const p = usePagesCopy();
  const r = p.pricing;

  return (
    <PortalShell>
      <Flow>
        <FlowIntro title={r.title} lead={r.lead} />

        <FlowBlock>
          <PricingTable compact />
        </FlowBlock>

        <FlowBlock>
          <div className="pt-details-banner">
            <p className="pt-details-teaser">{r.detailsTeaser}</p>
            <Link href="/pricing/details" className="home-link pt-details-link">
              {r.detailsLink} →
            </Link>
            <p className="pt-details-teaser">
              <Link href="/messaging#how-texts-work" className="home-link">
                {p.ai.textsReplay.seeLink} →
              </Link>
            </p>
          </div>
        </FlowBlock>

        <FlowBlock>
          <CustomRequestsBand />
        </FlowBlock>

        <FlowBlock>
          <div className="text-center">
            <p className="portal-fineprint">{r.carrierNote}</p>
            <p className="portal-fineprint">
              {r.smallPrint}{" "}
              <Link href="/terms" className="underline">{t.terms}</Link> ·{" "}
              <Link href="/refund" className="underline">{p.footer.refund}</Link> ·{" "}
              <Link href="/offer" className="underline">{t.offerTerms}</Link>
            </p>
          </div>
        </FlowBlock>
      </Flow>
    </PortalShell>
  );
}
