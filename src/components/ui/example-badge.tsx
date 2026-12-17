/** Marks placeholder content that the owner has not confirmed yet. */
export function ExampleBadge({ className = "" }: { className?: string }) {
  return (
    <span
      title="Primer: ovaj podatak nije potvrđen i biće zamenjen pravim"
      className={`inline-block border border-dashed border-accent-text px-1.5 py-0.5 align-middle font-body text-[10px] font-semibold tracking-[0.2em] text-accent-text normal-case ${className}`}
    >
      PRIMER
    </span>
  );
}
