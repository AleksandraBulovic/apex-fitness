import type { ReactNode } from "react";

/** Small uppercase label above headings, echoing "F I T N E S S" in the logo. */
export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <p className="mb-5 text-xs font-semibold tracking-[0.35em] text-accent-text uppercase">
      {children}
    </p>
  );
}
