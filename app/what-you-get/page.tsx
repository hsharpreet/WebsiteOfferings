import type { Metadata } from "next";
import { WhatYouGetView } from "@/components/portal/WhatYouGetView";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata("/what-you-get");

export default function WhatYouGetPage() {
  return <WhatYouGetView />;
}
