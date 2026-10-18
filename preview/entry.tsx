/**
 * Client-only entry for the shareable design preview (scripts/build-preview.mjs).
 * Renders the same TenantSitePage the Next.js route uses, without the Next.js runtime,
 * so it can be published as one self-contained HTML file.
 */
import { createRoot } from "react-dom/client";
import { TenantSitePage } from "@/components/site/TenantSitePage";
import { northline } from "@/lib/demo/northline";

const el = document.getElementById("root");
if (el) createRoot(el).render(<TenantSitePage site={northline} />);
