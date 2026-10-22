"use client";

import { ScrollReveal } from "@/components/portal/ScrollReveal";
import { usePortalCopy } from "@/lib/i18n/context";

/**
 * The customer path as a horizontal zig-zag of scattered blocks joined by
 * animated arrows. Steps alternate high/low for a relaxed diagonal scatter;
 * the arrows swing down then up (an S) between them. On a phone the whole thing
 * stacks into a single vertical column with plain down arrows.
 */
export function JourneyTimeline() {
  const t = usePortalCopy();
  const last = t.journey.length - 1;

  return (
    <div className="portal-flow">
      <div className="portal-flow-track">
        {t.journey.map((step, i) => (
          <ScrollReveal
            key={step.title}
            delay={i * 0.06}
            className={
              "portal-flow-step" +
              (i % 2 ? " is-low" : " is-high") +
              (i < last ? " has-next" : "") +
              (step.soon ? " portal-card-soon" : "")
            }
          >
            <div className="portal-flow-card pane">
              <span className="portal-flow-icon" aria-hidden>{step.icon}</span>
              {step.when ? <p className="portal-card-kicker">{step.when}</p> : null}
              <h3 className="portal-feature-title">{step.title}</h3>
              {step.body ? <p className="portal-feature-body">{step.body}</p> : null}
              {step.sms ? <p className="portal-feature-body portal-card-sms">{step.sms}</p> : null}
              {step.soon ? <p className="portal-addon-soon">{t.comingSoon}</p> : null}
            </div>
          </ScrollReveal>
        ))}
      </div>
    </div>
  );
}
