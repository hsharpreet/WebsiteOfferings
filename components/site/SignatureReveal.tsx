"use client";

/**
 * One signature scene per trade. They share the Motion scroll hooks and the
 * shop's theme colours, and nothing else.
 *
 * Earlier one-shot versions: SignatureReveal_backup.tsx
 * Apex-only step, before these three: SignatureReveal_apex_only_backup.tsx
 */

import { BarberAssemblyScene } from "@/components/site/BarberAssemblyScene";
import { BarberFilmScene } from "@/components/site/BarberFilmScene";
import { CarScrollScene } from "@/components/site/CarScrollScene";
import { DentalSparkleScene } from "@/components/site/DentalSparkleScene";
import { NailDripScene } from "@/components/site/NailDripScene";
import { TownhomeTiles } from "@/components/site/TownhomeTiles";
import type { TenantSite } from "@/lib/site/types";

export function SignatureReveal({ site }: { site: TenantSite }) {
  if (site.signatureScene === "scroll_film") {
    return <BarberFilmScene site={site} />;
  }
  switch (site.kind) {
    case "auto_detailing":
      return <CarScrollScene />;
    case "barbershop":
      return <BarberAssemblyScene />;
    case "dental":
      return <DentalSparkleScene />;
    case "nail_studio":
      return <NailDripScene />;
    case "real_estate":
      return <TownhomeTiles />;
    default:
      return null;
  }
}
