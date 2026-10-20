"use client";

import { motion, useReducedMotion } from "motion/react";

interface Step {
  icon: string;
  title: string;
  body: string | null;
  when?: string;
  sms: string | null;
  soon?: boolean;
}

const STEPS: Step[] = [
  {
    icon: "🔍",
    title: "Client finds your site",
    body: "Via Google, Instagram link in bio, or the QR sticker on your mirror.",
    sms: null,
  },
  {
    icon: "👆",
    title: "Books in under 60 seconds",
    body: "Service → person → time → name + phone. Four taps. No account needed.",
    sms: null,
  },
  {
    icon: "✅",
    title: "Booking confirmed",
    body: "Lands on your calendar in real time.",
    when: "Immediately",
    sms: "Booked! Haircut with Marcus\nTue Oct 21 · 2:00 pm\nNorthline Barber Co.",
  },
  {
    icon: "⏰",
    title: "Day-before reminder",
    body: null,
    when: "24 h before",
    sms: "Reminder: your appointment\ntomorrow at 2:00 pm is confirmed.",
  },
  {
    icon: "📍",
    title: "Morning reminder",
    body: null,
    when: "Morning of",
    sms: "See you at 2pm today!\nNorthline Barber Co.",
  },
  {
    icon: "⭐",
    title: "Google review request",
    body: "Turns satisfied clients into public Google stars — automatically.",
    when: "2 h after visit",
    sms: "How was your visit?\nA quick Google review helps others find us:\ng.page/northline ⭐",
  },
  {
    icon: "🎁",
    title: "Re-engagement offer",
    body: "Quietly re-activates clients who have gone quiet.",
    when: "30 days later",
    sms: "Haven't seen you in a while!\nHere's 10% off your next visit:\nCOMEBACK10",
    soon: true,
  },
];

export function JourneyTimeline() {
  const reduce = useReducedMotion();

  return (
    <div className="journey-wrap">
      {/* The glowing rail — absolute, spans full height of container */}
      <div className="journey-rail" aria-hidden />

      {STEPS.map((step, i) => {
        const isRight = i % 2 === 0; // even → card on right, odd → card on left

        const cardInitial = reduce
          ? { opacity: 1, x: 0, scale: 1 }
          : { opacity: 0, x: isRight ? 40 : -40, scale: 0.96 };
        const cardAnimate  = { opacity: 1, x: 0, scale: 1 };
        const cardTrans    = { duration: 0.65, ease: "easeOut" as const };

        const nodeInitial  = reduce ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.5 };
        const nodeAnimate  = { opacity: 1, scale: 1 };
        const nodeTrans    = { duration: 0.4,  ease: "easeOut" as const };

        return (
          <div key={i} className={`journey-row${isRight ? " journey-row-right" : " journey-row-left"}`}>

            {/* ── Left slot ── */}
            <div className="journey-slot journey-slot-left">
              {!isRight && (
                <motion.div
                  className={`pane journey-card${step.soon ? " journey-card-soon" : ""}`}
                  initial={cardInitial}
                  whileInView={cardAnimate}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={cardTrans}
                >
                  <CardContent step={step} />
                </motion.div>
              )}
            </div>

            {/* ── Node ── */}
            <div className="journey-node-col">
              <motion.div
                className={`journey-node${step.soon ? " journey-node-soon" : ""}`}
                initial={nodeInitial}
                whileInView={nodeAnimate}
                viewport={{ once: true, margin: "-40px" }}
                transition={nodeTrans}
              >
                <span className="journey-node-icon">{step.icon}</span>
                {step.when && (
                  <span className="journey-node-when">{step.when}</span>
                )}
              </motion.div>
            </div>

            {/* ── Right slot ── */}
            <div className="journey-slot journey-slot-right">
              {isRight && (
                <motion.div
                  className={`pane journey-card${step.soon ? " journey-card-soon" : ""}`}
                  initial={cardInitial}
                  whileInView={cardAnimate}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={cardTrans}
                >
                  <CardContent step={step} />
                </motion.div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function CardContent({ step }: { step: Step }) {
  return (
    <>
      {step.soon && (
        <span className="journey-soon-badge">Coming soon</span>
      )}
      <h3 className="journey-card-title">{step.title}</h3>
      {step.body && <p className="journey-card-body">{step.body}</p>}
      {step.sms && (
        <div className="journey-sms">
          <span className="journey-sms-label">📱 SMS sent automatically</span>
          <p className="journey-sms-text">{step.sms}</p>
        </div>
      )}
    </>
  );
}
