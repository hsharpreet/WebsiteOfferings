import type { ReactNode } from "react";

/** A fold-out section (demo 3 "After hours" look), openable with a click or key press. */
export function Fold({ title, id, children }: { title: string; id?: string; children: ReactNode }) {
  return (
    <details className="ah-fold" id={id}>
      <summary>{title}</summary>
      <div className="ah-fold-body">{children}</div>
    </details>
  );
}
