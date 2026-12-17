/** Stand-in for a photo we do not have yet. Never replaced with stock photos. */
export function PhotoPlaceholder({
  label = "TODO: fotografija",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`flex items-center justify-center border border-dashed border-muted bg-surface text-center text-xs tracking-[0.2em] text-foreground/60 uppercase ${className}`}
    >
      {label}
    </div>
  );
}
