"use client";

import { LiveLine } from "@/components/portal/StageMotion";

/** Small looping mark for an add-on. The phone uses the same bars as the receptionist. */
export function AddonIcon({ kind }: { kind: string }) {
  if (kind === "phone") {
    return (
      <span className="addon-ico addon-ico-phone" aria-hidden>
        <LiveLine />
      </span>
    );
  }
  if (kind === "chat") {
    return (
      <span className="addon-ico addon-ico-chat" aria-hidden>
        <i /><i /><i />
      </span>
    );
  }
  if (kind === "star") return <span className="addon-ico addon-ico-star" aria-hidden>★</span>;
  if (kind === "calendar") return <span className="addon-ico addon-ico-cal" aria-hidden />;
  if (kind === "camera") return <span className="addon-ico addon-ico-cam" aria-hidden />;
  if (kind === "megaphone") return <span className="addon-ico addon-ico-mega" aria-hidden />;
  return (
    <span className="addon-ico addon-ico-ads" aria-hidden>
      <i /><i /><i />
    </span>
  );
}
