"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ApexImage } from "@/config/images";
import { ApexPhoto } from "@/components/ui/apex-photo";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";

const AUTOPLAY_MS = 4500;

/**
 * Photo strip that drifts on its own, one photo at a time, and loops.
 * - Arrows move left / right; swipe and trackpad still work (native scroll, no scrollbar shown).
 * - Pauses on hover, focus, touch, when off screen or the tab is hidden.
 * - No autoplay at all for visitors who prefer reduced motion.
 */
export function PhotoCarousel({ images }: { images: ApexImage[] }) {
  const track = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const paused = useRef(false);
  const visible = useRef(false);

  const step = useCallback(() => {
    const el = track.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return 0;
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0;
    return card.offsetWidth + gap;
  }, []);

  const move = useCallback(
    (dir: 1 | -1) => {
      const el = track.current;
      if (!el) return;
      const max = el.scrollWidth - el.clientWidth;
      const atEnd = el.scrollLeft >= max - 4;
      const atStart = el.scrollLeft <= 4;
      // Loop around at both ends.
      if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
      else if (dir === -1 && atStart) el.scrollTo({ left: max, behavior: "smooth" });
      else el.scrollBy({ left: dir * step(), behavior: "smooth" });
    },
    [step],
  );

  // Progress hairline follows the scroll position.
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => {
      const max = el.scrollWidth - el.clientWidth;
      setProgress(max > 0 ? el.scrollLeft / max : 0);
    };
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // Autoplay: only while on screen, tab visible, not paused, and motion is welcome.
  useEffect(() => {
    const el = track.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    const id = window.setInterval(() => {
      if (visible.current && !paused.current && !document.hidden) move(1);
    }, AUTOPLAY_MS);
    return () => {
      io.disconnect();
      window.clearInterval(id);
    };
  }, [move]);

  const pause = () => (paused.current = true);
  const resume = () => (paused.current = false);

  const arrow =
    "flex size-11 items-center justify-center border border-foreground/25 text-base transition-colors duration-300 ease-premium hover:border-foreground hover:bg-foreground hover:text-graphite";

  return (
    <section aria-label="Fotografije iz APEX-a" className="pb-24 md:pb-36">
      <Container className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <Eyebrow className="mb-0!">Iz sale</Eyebrow>
        <div className="flex items-center gap-8">
          <Link
            href="/galerija"
            className="group hidden items-center gap-3 text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/80 uppercase transition-colors hover:text-foreground sm:flex"
          >
            Cela galerija
            <span aria-hidden="true" className="transition-transform duration-500 ease-premium group-hover:translate-x-1.5">→</span>
          </Link>
          <div className="flex gap-2">
            <button type="button" className={arrow} onClick={() => move(-1)} aria-label="Prethodne fotografije">←</button>
            <button type="button" className={arrow} onClick={() => move(1)} aria-label="Sledeće fotografije">→</button>
          </div>
        </div>
      </Container>

      <div
        ref={track}
        onMouseEnter={pause}
        onMouseLeave={resume}
        onFocus={pause}
        onBlur={resume}
        onTouchStart={pause}
        onTouchEnd={() => window.setTimeout(resume, 6000)}
        className="flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto overscroll-x-contain px-6 [scrollbar-width:none] md:scroll-px-10 md:gap-6 md:px-10 lg:scroll-px-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:px-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] [&::-webkit-scrollbar]:hidden"
      >
        {images.map((img, i) => (
          <figure key={img.src} className="group relative aspect-[3/4] w-[72vw] max-w-[22rem] shrink-0 snap-start overflow-hidden sm:w-80 lg:w-[26rem] lg:max-w-none">
            <ApexPhoto image={img} sizes="(min-width: 1024px) 416px, 72vw" zoom />
            <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 bg-linear-to-t from-graphite/80 to-transparent p-5 pt-16 text-xs text-foreground/90 opacity-0 transition-opacity duration-500 ease-premium group-hover:opacity-100">
              <span>{img.alt}</span>
              <span aria-hidden="true" className="text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/60">{String(i + 1).padStart(2, "0")}</span>
            </figcaption>
          </figure>
        ))}
      </div>

      {/* Progress hairline instead of a scrollbar */}
      <Container className="mt-8 flex items-center gap-6">
        <div className="relative h-px flex-1 bg-foreground/15">
          <div
            className="absolute inset-y-0 left-0 bg-foreground transition-[width] duration-500 ease-premium"
            style={{ width: `${Math.max(8, progress * 100)}%` }}
          />
        </div>
        <Link href="/galerija" className="text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/80 uppercase hover:text-foreground sm:hidden">
          Galerija →
        </Link>
      </Container>
    </section>
  );
}
