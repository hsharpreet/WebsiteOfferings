"use client";

import { ScrollReveal } from "@/components/portal/ScrollReveal";
import { usePortalCopy } from "@/lib/i18n/context";

/** The customer path, as a casual connected pathway with curved dashed arrows between steps. */
export function JourneyTimeline() {
  const t = usePortalCopy();
  const last = t.journey.length - 1;

  return (
    <div className="portal-path">
      {t.journey.map((step, i) => (
        <ScrollReveal key={step.title}>
          <div
            className={
              "portal-path-row" +
              (i % 2 ? " is-alt" : "") +
              (i < last ? " has-next" : "") +
              (step.soon ? " portal-card-soon" : "")
            }
          >
            <div className="portal-path-node">
              <span className="portal-path-icon" aria-hidden>{step.icon}</span>
            </div>
            <div className="portal-path-card pane">
              {step.when ? <p className="portal-card-kicker">{step.when}</p> : null}
              <h3 className="portal-feature-title">{step.title}</h3>
              {step.body ? <p className="portal-feature-body">{step.body}</p> : null}
              {step.sms ? <p className="portal-feature-body portal-card-sms">{step.sms}</p> : null}
              {step.soon ? <p className="portal-addon-soon">{t.comingSoon}</p> : null}
            </div>
          </div>
        </ScrollReveal>
      ))}
    </div>
  );
}
