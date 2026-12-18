"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type MouseEvent } from "react";
import type { ApexImage } from "@/config/images";
import { ApexPhoto } from "@/components/ui/apex-photo";
import { Reveal } from "@/components/ui/reveal";

/** One row of the editorial grid: "feature" = full width, "pair" = large landscape + small portrait, "duo" = two equal. */
export type PortfolioRow =
  | { kind: "feature"; photo: ApexImage }
  | { kind: "pair"; photos: [ApexImage, ApexImage]; reverse?: boolean }
  | { kind: "duo"; photos: [ApexImage, ApexImage] };

export type PortfolioChapter = { title: string; rows: PortfolioRow[] };

const RATIO = { landscape: "aspect-[3/2]", portrait: "aspect-[4/5]" } as const;

export function Portfolio({ chapters }: { chapters: PortfolioChapter[] }) {
  // Flat order for the viewer and numbering.
  const all: ApexImage[] = chapters.flatMap((c) =>
    c.rows.flatMap((r) => (r.kind === "feature" ? [r.photo] : r.photos)),
  );
  const indexOf = (p: ApexImage) => all.findIndex((x) => x.src === p.src);
  const [open, setOpen] = useState<number | null>(null);

  const tile = (p: ApexImage, ratio: string, sizes: string, extra = "") => {
    const i = indexOf(p);
    return (
      <a
        href={p.src}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${p.alt}: otvori veću fotografiju`}
        onClick={(e: MouseEvent) => {
          // With JS: open the in-page viewer. Without JS the link still opens the full photo.
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          setOpen(i);
        }}
        className={`group relative block overflow-hidden bg-surface ${ratio} ${extra}`}
      >
        <div className="reveal-mask absolute inset-0">
          <ApexPhoto image={p} sizes={sizes} zoom />
        </div>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-linear-to-t from-graphite/85 to-transparent p-5 pt-20 text-xs text-foreground/90 opacity-0 transition-opacity duration-500 ease-premium group-hover:opacity-100 group-focus-visible:opacity-100 md:p-6">
          <span className="max-w-xs">{p.alt}</span>
          <span aria-hidden="true" className="text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/60">
            {String(i + 1).padStart(2, "0")}
          </span>
        </span>
      </a>
    );
  };

  return (
    <>
      {chapters.map((chapter, ci) => (
        <section key={chapter.title} aria-labelledby={`poglavlje-${ci}`} className="mb-24 last:mb-0 md:mb-36">
          <Reveal className="mb-10 flex items-baseline gap-6 border-b border-foreground/10 pb-6 md:mb-14">
            <span className="text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/45">{String(ci + 1).padStart(2, "0")}</span>
            <h2 id={`poglavlje-${ci}`} className="text-2xl md:text-4xl">{chapter.title}</h2>
          </Reveal>

          <div className="grid gap-6 md:gap-8">
            {chapter.rows.map((row, ri) => {
              if (row.kind === "feature") {
                return (
                  <Reveal key={ri}>
                    {tile(row.photo, "aspect-[3/2] lg:aspect-[21/9]", "100vw")}
                  </Reveal>
                );
              }
              if (row.kind === "duo") {
                return (
                  <div key={ri} className="grid gap-6 md:grid-cols-2 md:gap-8">
                    {row.photos.map((p, k) => (
                      <Reveal key={p.src} delay={k * 120}>
                        {tile(p, RATIO[p.orientation], "(min-width: 768px) 50vw, 100vw")}
                      </Reveal>
                    ))}
                  </div>
                );
              }
              // pair: a large landscape (8 cols) and a small portrait (4 cols), optionally mirrored
              const [large, small] = row.photos;
              return (
                <div key={ri} className="grid items-end gap-6 md:grid-cols-12 md:gap-8">
                  <Reveal className={`md:col-span-8 ${row.reverse ? "md:order-2" : ""}`}>
                    {tile(large, RATIO[large.orientation], "(min-width: 768px) 66vw, 100vw")}
                  </Reveal>
                  <Reveal className={`md:col-span-4 ${row.reverse ? "md:order-1" : ""}`} delay={120}>
                    {tile(small, RATIO[small.orientation], "(min-width: 768px) 33vw, 100vw")}
                  </Reveal>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      {open !== null && <Viewer photos={all} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

/** Full-screen viewer: native <dialog> (focus trap, Escape), arrow keys, prev/next buttons. */
function Viewer({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: ApexImage[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const photo = photos[index];
  const go = useCallback((d: number) => onIndex((index + d + photos.length) % photos.length), [index, onIndex, photos.length]);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go]);

  const control =
    "flex size-12 items-center justify-center border border-foreground/25 text-lg transition-colors duration-300 hover:border-foreground hover:bg-foreground hover:text-graphite";

  return (
    <dialog
      ref={ref}
      aria-label="Pregled fotografija"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current?.close()}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-graphite/97 p-0 text-foreground backdrop:bg-graphite/80"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-6 py-5 text-[0.6875rem] font-semibold tracking-[0.4em] uppercase md:px-10">
          <span>
            {String(index + 1).padStart(2, "0")}
            <span className="text-foreground/45"> / {String(photos.length).padStart(2, "0")}</span>
          </span>
          <button type="button" onClick={() => ref.current?.close()} className="flex items-center gap-3 py-2 transition-colors hover:text-foreground/70">
            Zatvori <span aria-hidden="true" className="text-lg leading-none">×</span>
          </button>
        </div>

        <div className="relative mx-6 flex-1 md:mx-24">
          <Image
            key={photo.src}
            src={photo.src}
            alt={photo.alt}
            fill
            sizes="100vw"
            className="object-contain motion-safe:animate-hero-fade"
          />
        </div>

        <div className="flex items-center justify-between gap-6 px-6 py-6 md:px-10">
          <p className="max-w-xl text-sm text-foreground/75">{photo.alt}</p>
          <div className="flex shrink-0 gap-3">
            <button type="button" onClick={() => go(-1)} aria-label="Prethodna fotografija" className={control}>←</button>
            <button type="button" onClick={() => go(1)} aria-label="Sledeća fotografija" className={control}>→</button>
          </div>
        </div>
      </div>
    </dialog>
  );
}
