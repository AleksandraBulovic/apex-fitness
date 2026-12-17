import type { ReactNode } from "react";

export const fieldClass =
  "w-full border border-foreground/20 bg-graphite px-3 py-2 text-sm outline-none focus:border-accent-text";

export const smallButton =
  "border border-foreground/30 px-3 py-2 text-xs font-semibold tracking-wider uppercase transition-colors hover:border-foreground hover:bg-foreground hover:text-graphite disabled:opacity-40";

export const dangerButton =
  "border border-accent px-3 py-2 text-xs font-semibold tracking-wider uppercase text-accent-text transition-colors hover:bg-accent hover:text-white";

export const primaryButton =
  "border border-accent bg-accent px-3 py-2 text-xs font-semibold tracking-wider uppercase text-white transition-colors hover:bg-white hover:text-graphite hover:border-white";

export function Labeled({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-[11px] font-semibold tracking-[0.15em] text-foreground/60 uppercase">{label}</span>
      {children}
    </label>
  );
}

export function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="border border-foreground/10 bg-surface p-5 md:p-8">
      <h2 className="text-xl md:text-2xl">{title}</h2>
      {description && <p className="mt-2 max-w-2xl text-sm text-foreground/70">{description}</p>}
      <div className="mt-6">{children}</div>
    </section>
  );
}

export const newId = () => crypto.randomUUID();
