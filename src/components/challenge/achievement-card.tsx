"use client";

import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/button-link";
import { cardFileName, renderAchievementCard, type CardData } from "@/lib/challenge/card";

type Rendered = { key: string; url: string; file: File; canShare: boolean } | { key: string; error: string };

/**
 * Preview of the 9:16 achievement card with Download and Share.
 * The preview IS the exported PNG, so what you see is exactly what you get.
 * Share uses the native share sheet (mobile) only where files can be shared; otherwise it is hidden.
 */
export function AchievementCard({ data, className = "" }: { data: CardData; className?: string }) {
  const key = `${data.milestone}|${data.firstName}|${data.reachedOn ?? ""}|${data.sample ? 1 : 0}`;
  const [rendered, setRendered] = useState<Rendered | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    let url: string | null = null;
    renderAchievementCard(data)
      .then((blob) => {
        if (cancelled) return;
        const file = new File([blob], cardFileName(data.milestone), { type: "image/png" });
        url = URL.createObjectURL(blob);
        const canShare = typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
        setRendered({ key, url, file, canShare });
      })
      .catch((e: unknown) => !cancelled && setRendered({ key, error: e instanceof Error ? e.message : "Greška." }));
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
    // `key` captures every field of `data` that changes the image.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const ready = rendered && rendered.key === key && "url" in rendered ? rendered : null;
  const failed = rendered && rendered.key === key && "error" in rendered ? rendered.error : null;

  async function share() {
    if (!ready) return;
    setMessage(null);
    try {
      await navigator.share({ files: [ready.file], title: "APEX 45" });
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return; // closed the share sheet
      setMessage("Deljenje nije uspelo. Preuzmi karticu pa je podeli iz galerije.");
    }
  }

  return (
    <div className={className}>
      <div className="relative aspect-[9/16] w-full overflow-hidden bg-surface">
        {ready ? (
          // eslint-disable-next-line @next/next/no-img-element -- local blob URL, nothing to optimise
          <img src={ready.url} alt={`Kartica dostignuća: ${data.milestone} treninga u izazovu APEX 45`} className="size-full object-cover" />
        ) : (
          <p className="absolute inset-0 flex items-center justify-center p-6 text-center text-sm text-foreground/50">
            {failed ?? "Pravim karticu…"}
          </p>
        )}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
        {ready ? (
          <a href={ready.url} download={cardFileName(data.milestone)} className={buttonClass("light")}>
            Preuzmi karticu <span aria-hidden="true">↓</span>
          </a>
        ) : (
          <span className={`${buttonClass("light")} pointer-events-none opacity-40`}>Preuzmi karticu</span>
        )}
        {ready?.canShare && (
          <button type="button" onClick={share} className={buttonClass("text")}>
            Podeli <span aria-hidden="true">↗</span>
          </button>
        )}
      </div>
      {message && <p role="alert" className="mt-3 text-sm text-accent-text">{message}</p>}
    </div>
  );
}
