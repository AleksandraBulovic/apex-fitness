/**
 * Stand-in for a photo we do not have yet. Never replaced with stock photos.
 * Calm graphite panel with the APEX wordmark; the label still says plainly what is missing.
 */
export function PhotoPlaceholder({
  label = "TODO: fotografija",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden bg-surface bg-[radial-gradient(ellipse_at_top,rgb(245_245_244/0.06),transparent_60%)] ${className}`}
    >
      <span aria-hidden="true" className="font-heading text-6xl font-extrabold tracking-tight text-foreground/[0.06] uppercase">
        APEX
      </span>
      <span className="absolute bottom-5 left-5 text-[0.625rem] font-semibold tracking-[0.3em] text-foreground/50 uppercase">
        {label}
      </span>
    </div>
  );
}
