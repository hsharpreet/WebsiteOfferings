"use client";

import Link from "next/link";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { Flow, FlowBlock, FlowIntro, PortalShell } from "@/components/portal/PortalShell";
import { PricingTable } from "@/components/portal/PricingTable";
import { usePagesCopy, usePortalCopy } from "@/lib/i18n/context";
import {
  CANCEL,
  EXTRAS,
  PRICING,
  SMS_ALLOWANCE,
  TEAM_MEMBERS,
} from "@/lib/pricing";

interface ExtraRow {
  label: string;
  /** One plain sentence, for extras a non-technical reader would otherwise have to guess at. */
  sub?: string;
  value: string;
}

function ExtrasGroup({ title, rows }: { title: string; rows: ExtraRow[] }) {
  return (
    <>
      <h3 className="portal-extras-group">{title}</h3>
      <table className="portal-extras">
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">
                {row.label}
                {row.sub && <span className="portal-extras-sub">{row.sub}</span>}
              </th>
              <td>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

/**
 * The one place prices are listed (WEB-049). The plan table, packs and custom requests are the
 * shared PricingTable; below it the website extras. Every number comes from lib/pricing (the same
 * constants checkout charges from). CHRISTMAS is 60% off when the setup and 12 months are paid up
 * front, with the end date in the fine print (Competition Act, ADR 0012).
 */
export function PricingView() {
  const t = usePortalCopy();
  const p = usePagesCopy();
  const r = p.pricing;
  const s = p.services;
  const $ = p.price;
  const mo = p.perMonth;
  const coded = (regular: number, launch: number, unit = "") => `${$(regular)}${unit} (${r.extras.withCode(`${$(launch)}${unit}`)})`;

  const siteExtras: ExtraRow[] = [
    { label: r.extras.team, sub: r.extras.teamSub(TEAM_MEMBERS.textsEach, TEAM_MEMBERS.maxExtra), value: r.extras.addOnValue($(TEAM_MEMBERS.setupFee), $(TEAM_MEMBERS.monthly)) },
    { label: r.extras.texts, sub: r.extras.textsSub(SMS_ALLOWANCE.included, SMS_ALLOWANCE.perMember, SMS_ALLOWANCE.oneTextChars), value: r.extras.textsValue($(SMS_ALLOWANCE.blockPrice), SMS_ALLOWANCE.blockSize) },
    { label: r.extras.ownDomain, value: r.extras.free },
    { label: r.extras.domain, sub: r.extras.domainSub, value: coded(EXTRAS.managedDomainMonthly, EXTRAS.managedDomainLaunch, mo) },
    { label: r.extras.domainEmail, sub: r.extras.domainEmailSub, value: r.extras.free },
    { label: r.extras.mailbox, sub: r.extras.mailboxSub, value: r.extras.quoted },
    { label: r.extras.domainRelease, sub: r.extras.domainReleaseSub, value: $(EXTRAS.domainReleaseFee) },
    { label: r.extras.priority, value: coded(PRICING.priorityFee, PRICING.priorityLaunch) },
    { label: r.extras.revision, value: $(EXTRAS.extraRevision) },
    { label: r.extras.reviews, value: coded(EXTRAS.liveReviewsRegular, EXTRAS.liveReviewsLaunch, mo) },
    { label: r.extras.languages, value: r.extras.quoted },
    { label: r.extras.logo, sub: r.extras.logoSub, value: $(EXTRAS.logoDesign) },
    { label: r.extras.ads, sub: r.extras.adsSub, value: r.extras.quoted },
  ];

  return (
    <PortalShell>
      <Flow>
      <FlowIntro title={r.title} lead={r.lead} />

      <FlowBlock>
        <PricingTable withOrder />
      </FlowBlock>

      <FlowBlock>
        <div>
          <h2 className="portal-flow-title">{r.extrasTitle}</h2>
          <p className="portal-flow-lead">{r.extrasLead}</p>
          <ExtrasGroup title={r.extrasSiteGroup} rows={siteExtras} />
        </div>
      </FlowBlock>

      <FlowBlock>
        <div className="portal-two-up">
          <div>
            <h2 className="portal-flow-title">{r.includedTitle}</h2>
            {/* The full list lives on /services (WEB-033: one home per block). */}
            <Link href="/services" className="home-link">{r.seeAll} →</Link>
          </div>
          <div>
            <h2 className="portal-flow-title">{r.notIncludedTitle}</h2>
            <ul className="portal-list portal-list-no">
              {s.notIncluded.map((item) => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </div>
      </FlowBlock>

      <FlowBlock>
        <div className="portal-two-up">
          <div className="pane portal-guarantee">
            <div className="portal-guarantee-badge"><AddonIcon kind="check" /></div>
            <h2 className="portal-flow-title">{r.guaranteeTitle}</h2>
            <p className="text-chrome">{r.guaranteeBody(CANCEL.days, CANCEL.freeMinutes, $(CANCEL.perMinute), CANCEL.freeTexts, $(CANCEL.perText))}</p>
            <Link href="/refund" className="text-ice underline text-sm">{p.footer.refund} →</Link>
          </div>
          <div className="pane portal-guarantee">
            <div className="portal-guarantee-badge"><AddonIcon kind="star" /></div>
            <h2 className="portal-flow-title">{r.yearsTitle}</h2>
            <p className="text-chrome">{r.yearsBody}</p>
          </div>
        </div>
      </FlowBlock>

      <FlowBlock>
        <div className="text-center">
          <p className="portal-fineprint">{r.carrierNote}</p>
          <p className="portal-fineprint">
            {r.smallPrint} <Link href="/terms" className="underline">{t.terms}</Link> · <Link href="/offer" className="underline">{t.offerTerms}</Link>
          </p>
        </div>
      </FlowBlock>
      </Flow>
    </PortalShell>
  );
}
