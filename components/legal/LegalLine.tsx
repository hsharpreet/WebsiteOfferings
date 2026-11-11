import { PRICING } from "@/lib/pricing";

/** "Bookfront is operated by Tru Agentic AI Inc. · BN … · email" — same line as the site footer. */
export function LegalLine() {
  return (
    <>
      Bookfront is operated by {PRICING.legalName} · BN {PRICING.businessNumber} ·{" "}
      <a href={`mailto:${PRICING.email}`} className="underline">{PRICING.email}</a>
    </>
  );
}
