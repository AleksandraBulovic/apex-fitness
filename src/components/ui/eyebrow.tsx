import type { ReactNode } from "react";

/**
 * Small uppercase label above headings, echoing "F I T N E S S" in the logo.
 * Muted text with a short APEX-red hairline: the red stays an accent, not a text colour.
 */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`mb-6 flex items-center gap-4 text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/65 uppercase ${className}`}>
      <span aria-hidden="true" className="h-px w-8 shrink-0 bg-accent" />
      <span className="flex flex-wrap items-center gap-2">{children}</span>
    </p>
  );
}
