"use client";

import { useRef } from "react";
import { AddonIcon } from "@/components/portal/AddonIcon";
import { Reveal, ScrollLine } from "@/components/portal/StageMotion";
import { usePortalCopy } from "@/lib/i18n/context";

/**
 * The customer's side, as one connected vertical timeline (WEB-033). The connector draws as the
 * reader scrolls (the page's one scroll-linked effect); each step rises once when reached.
 * Same layout on a phone and a laptop: it sits in the right column on wide screens.
 */
export function JourneyTimeline() {
  const t = usePortalCopy();
  const ref = useRef<HTMLDivElement>(null);

  return (
    <div className="home-journey">
      <h3 className="home-col-title">{t.journeyTitle}</h3>
      <p className="home-col-lead">{t.journeyLead}</p>
      <div className="home-journey-track" ref={ref}>
        <span className="home-journey-rail" aria-hidden />
        <ScrollLine target={ref} className="home-journey-line" />
        <ol className="home-journey-steps">
          {t.journey.map((step) => (
            <li key={step.title} className={`home-journey-step${step.soon ? " is-soon" : ""}`}>
              <Reveal y={12} className="home-journey-row">
                <span className="home-journey-dot">
                  <AddonIcon kind={step.icon} />
                </span>
                <div className="home-journey-body">
                  <h4 className="home-journey-title">
                    {step.title}
                    {step.when ? <span className="home-journey-when">{step.when}</span> : null}
                  </h4>
                  {step.body ? <p className="home-journey-text">{step.body}</p> : null}
                  {step.sms ? <p className="home-journey-sms">{step.sms}</p> : null}
                  {step.soon ? <p className="portal-addon-soon">{t.comingSoon}</p> : null}
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
