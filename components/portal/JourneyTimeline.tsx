"use client";

import { SettleRow } from "@/components/portal/StageMotion";
import { usePortalCopy } from "@/lib/i18n/context";

/** The customer path, as the same size of card as the rest of the homepage rows. */
export function JourneyTimeline() {
  const t = usePortalCopy();

  return (
    <SettleRow>
      {t.journey.map((step) => (
        <div key={step.title} className={`pane portal-feature${step.soon ? " portal-card-soon" : ""}`}>
          <span className="portal-feature-icon">{step.icon}</span>
          {step.when ? <p className="portal-card-kicker">{step.when}</p> : null}
          <h3 className="portal-feature-title">{step.title}</h3>
          {step.body ? <p className="portal-feature-body">{step.body}</p> : null}
          {step.sms ? <p className="portal-feature-body portal-card-sms">{step.sms}</p> : null}
          {step.soon ? <p className="portal-addon-soon">{t.comingSoon}</p> : null}
        </div>
      ))}
    </SettleRow>
  );
}
