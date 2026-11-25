"use client";

import Link from "next/link";
import { Flow, FlowBlock, FlowIntro, PortalShell } from "@/components/portal/PortalShell";
import { useWhatYouGetCopy } from "@/lib/i18n/context";
import { PRICING } from "@/lib/pricing";

/**
 * Plain-language summary of what each plan includes, when it goes live, how monthly billing works,
 * the 7-day refund & cancel-anytime rules, and how to reach Bookfront (WEB-065, EN/FR/ES).
 */
export function WhatYouGetView() {
  const c = useWhatYouGetCopy();

  return (
    <PortalShell>
      <Flow>
        <FlowIntro title={c.title} lead={c.lead} />

        {/* 1. What each plan includes */}
        <FlowBlock title={c.plansTitle} lead={c.plansLead}>
          <div className="wyg-plans">
            {c.plans.map((plan) => (
              <section key={plan.title} className="pane wyg-plan-card">
                <h3 className="wyg-card-title">{plan.title}</h3>
                <ul className="portal-list portal-list-yes m-0">
                  {plan.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
          <p className="mt-4 mb-0 text-sm">
            <Link href="/pricing" className="home-link">
              {c.seePricingLink} →
            </Link>
          </p>
        </FlowBlock>

        {/* 2. Timeline: payment today -> details -> first version -> review -> go live */}
        <FlowBlock title={c.timelineTitle} lead={c.timelineLead}>
          <ol className="wyg-steps">
            {c.steps.map((step, i) => (
              <li key={step.title} className="wyg-step">
                <span className="wyg-step-num" aria-hidden>
                  {i + 1}
                </span>
                <div className="wyg-step-body">
                  <h3 className="wyg-step-title">{step.title}</h3>
                  <p className="m-0 text-chrome text-sm">
                    {step.body}
                    {step.linkHref && step.linkLabel && (
                      <Link href={step.linkHref} className="text-ice underline">
                        {step.linkLabel}
                      </Link>
                    )}
                    {step.afterLink}
                  </p>
                </div>
              </li>
            ))}
          </ol>
          <p className="wyg-note mt-4 mb-0 text-chrome text-sm">{c.carrierNote}</p>
        </FlowBlock>

        {/* 3. What is monthly and when it is charged */}
        <FlowBlock title={c.monthlyTitle}>
          <div className="portal-two-up">
            <section className="pane wyg-card">
              <h3 className="wyg-card-title">{c.monthlyCoversTitle}</h3>
              <ul className="portal-list portal-list-yes m-0">
                {c.monthlyCovers.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
            <section className="pane wyg-card">
              <h3 className="wyg-card-title">{c.billingWhenTitle}</h3>
              <p className="text-chrome text-sm mt-0 mb-3">{c.billingRegular}</p>
              <p className="text-chrome text-sm mt-0 mb-3">{c.billingChristmas}</p>
              <p className="text-chrome text-xs m-0">{c.billingReceipts}</p>
            </section>
          </div>
        </FlowBlock>

        {/* 4. 7-day full refund & cancel anytime */}
        <FlowBlock title={c.refundTitle}>
          <div className="portal-two-up">
            <section className="pane wyg-card">
              <h3 className="wyg-card-title">{c.refund7Title}</h3>
              <p className="text-chrome text-sm mt-0 mb-3">{c.refund7Body}</p>
              <p className="text-chrome text-xs m-0">{c.refund7Timing}</p>
            </section>
            <section className="pane wyg-card">
              <h3 className="wyg-card-title">{c.cancelTitle}</h3>
              <p className="text-chrome text-sm mt-0 mb-3">{c.cancelBody}</p>
              <p className="text-chrome text-xs mt-0 mb-3">{c.cancelDomain}</p>
              <p className="text-sm m-0 flex flex-wrap gap-4">
                <Link href="/terms" className="text-ice underline">
                  {c.readTerms}
                </Link>
                <Link href="/refund" className="text-ice underline">
                  {c.readRefund}
                </Link>
              </p>
            </section>
          </div>
        </FlowBlock>

        {/* 5. How to reach us */}
        <FlowBlock title={c.reachTitle} lead={c.reachLead}>
          <div className="wyg-reach">
            <p className="m-0 text-sm text-chrome">
              <strong className="text-ice">{c.reachEmailLabel}:</strong>{" "}
              <a href={`mailto:${PRICING.email}`} className="text-ice underline">
                {PRICING.email}
              </a>{" "}
              — {c.reachEmailNote}
            </p>
            <p className="m-0 text-sm text-chrome">
              <strong className="text-ice">{c.reachPhoneLabel}:</strong>{" "}
              <a href={PRICING.phoneHref} className="text-ice underline nowrap">
                {PRICING.phoneDisplay}
              </a>
            </p>
            <div className="flex flex-wrap gap-3 mt-4">
              <Link href="/request" className="btn btn-primary">
                {c.startOrder}
              </Link>
              <Link href="/pricing" className="btn btn-glass">
                {c.seePricing}
              </Link>
              <a
                href={PRICING.bookCallHref}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-glass"
              >
                {c.reachCallLabel}
              </a>
            </div>
          </div>
        </FlowBlock>
      </Flow>
    </PortalShell>
  );
}
