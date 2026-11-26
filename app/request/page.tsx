import type { Metadata } from "next";
import { IntakeForm } from "@/components/intake/IntakeForm";
import { PortalShell } from "@/components/portal/PortalShell";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/request");

export default function RequestPage() {
  return (
    <PortalShell showRequest={false}>
      <div className="intake-wrap">
        <IntakeForm />
      </div>
    </PortalShell>
  );
}
