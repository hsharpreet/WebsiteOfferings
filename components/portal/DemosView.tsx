"use client";

import { DemoGrid } from "@/components/portal/DemoGrid";
import { PageIntro, PortalShell } from "@/components/portal/PortalShell";
import { usePagesCopy } from "@/lib/i18n/context";

/** The five demo shops. Real client sites stay on the unlisted /clients page until the client agrees. */
export function DemosView() {
  const d = usePagesCopy().demos;

  return (
    <PortalShell>
      <PageIntro eyebrow={d.eyebrow} title={d.title} lead={d.lead} />
      <section className="portal-section portal-spread">
        <DemoGrid />
        <p className="text-center text-chrome text-xs mt-6">{d.note}</p>
      </section>
    </PortalShell>
  );
}
