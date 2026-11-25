import type { Metadata } from "next";
import { IntakeForm } from "@/components/intake/IntakeForm";
import { PortalShell } from "@/components/portal/PortalShell";
import { CANCEL } from "@/lib/pricing";

export const metadata: Metadata = {
  title: "Request your website — Bookfront",
  description:
    `Build your plan and pay securely by Stripe: setup and your first month, or the year with CHRISTMAS. Cancel within ${CANCEL.days} days for a full refund.`,
};

export default function RequestPage() {
  return (
    <PortalShell showRequest={false}>
      <div className="intake-wrap">
        <IntakeForm />
      </div>
    </PortalShell>
  );
}
