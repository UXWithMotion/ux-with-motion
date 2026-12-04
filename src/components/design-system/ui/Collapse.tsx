import type { ReactNode } from "react";

/** Animates to its natural height in CSS; closed content is inert. */
export function Collapse({ open, children, id }: { open: boolean; children: ReactNode; id?: string }) {
  return (
    <div id={id} className="ds-collapse" data-open={open} inert={!open}>
      <div>{children}</div>
    </div>
  );
}
