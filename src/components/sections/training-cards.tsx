import Image from "next/image";
import Link from "next/link";
import { gymImages, type ApexImage } from "@/config/images";
import type { SessionType } from "@/lib/booking/types";
import { ExampleBadge } from "@/components/ui/example-badge";
import { Reveal } from "@/components/ui/reveal";

/**
 * Real APEX photo per training type.
 * TODO: there is no yoga photo yet. "joga" uses the calm standing back photo until the owner sends one.
 */
const PHOTOS: Record<string, ApexImage> = {
  personalni: gymImages.medicineBall,
  probni: gymImages.space, // "upoznaj prostor": the room itself
  grupni: gymImages.kettlebellInGym,
  joga: gymImages.backStanding,
};
const FALLBACK_PHOTOS = [gymImages.plate3, gymImages.rings, gymImages.kettlebellLunge, gymImages.plate2];

/**
 * Editorial grid: a large lead card, a smaller one set lower, then a wide landscape card
 * and a narrow portrait one. Two image proportions only (4:5 and 3:2) so it stays calm.
 */
const SLOTS = [
  { card: "lg:col-span-6", image: "aspect-[4/5]", sizes: "(min-width: 1024px) 50vw, (min-width: 768px) 50vw, 100vw" },
  { card: "md:mt-28 lg:col-span-5 lg:col-start-8 lg:mt-48", image: "aspect-[4/5]", sizes: "(min-width: 1024px) 40vw, (min-width: 768px) 50vw, 100vw" },
  { card: "lg:col-span-7", image: "aspect-[4/5] lg:aspect-[3/2]", sizes: "(min-width: 1024px) 60vw, (min-width: 768px) 50vw, 100vw" },
  { card: "md:mt-28 lg:col-span-4 lg:col-start-9 lg:mt-36", image: "aspect-[4/5]", sizes: "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw" },
];
const EXTRA_SLOT = { card: "lg:col-span-6", image: "aspect-[4/5]", sizes: "(min-width: 768px) 50vw, 100vw" };

const pad = (n: number) => String(n).padStart(2, "0");

export function TrainingCards({ types }: { types: SessionType[] }) {
  const total = pad(types.length);

  return (
    <div className="grid gap-y-16 md:grid-cols-2 md:gap-x-10 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-24">
      {types.map((t, i) => {
        const slot = SLOTS[i] ?? EXTRA_SLOT;
        const photo = PHOTOS[t.id] ?? FALLBACK_PHOTOS[i % FALLBACK_PHOTOS.length];
        const format = t.defaultCapacity === 1 ? "Individualno" : `Grupa do ${t.defaultCapacity}`;

        return (
          <Reveal key={t.id} className={slot.card} delay={(i % 2) * 140}>
            <Link href="/zakazivanje" className="group block">
              {/* Photo */}
              <div className={`reveal-mask relative overflow-hidden bg-surface ${slot.image}`}>
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes={slot.sizes}
                  className="object-cover transition-transform duration-[1600ms] ease-premium group-hover:scale-[1.06]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-linear-to-b from-graphite/55 via-transparent to-graphite/20 transition-opacity duration-700 ease-premium group-hover:opacity-60"
                />
                <p className="absolute top-5 left-5 text-[0.6875rem] font-semibold tracking-[0.4em] md:top-6 md:left-6">
                  {pad(i + 1)}
                  <span className="text-foreground/50"> / {total}</span>
                </p>
              </div>

              {/* Title, description, arrow */}
              <div className="mt-7 flex items-start justify-between gap-6">
                <div>
                  <h3 className="text-2xl leading-[1.05] transition-transform duration-700 ease-premium group-hover:translate-x-1 md:text-[1.75rem]">
                    {t.name}
                  </h3>
                  <p className="mt-3 max-w-sm text-sm leading-relaxed text-foreground/60 transition-colors duration-500 ease-premium group-hover:text-foreground/90">
                    {t.description}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="flex size-11 shrink-0 items-center justify-center border border-foreground/25 transition-colors duration-500 ease-premium group-hover:border-foreground group-hover:bg-foreground group-hover:text-graphite"
                >
                  <span className="transition-transform duration-500 ease-premium group-hover:translate-x-0.5">→</span>
                </span>
              </div>

              {/* Duration and format, with a hairline that draws on hover */}
              <div className="relative mt-6 flex items-center gap-4 border-t border-foreground/10 pt-4 text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/55 uppercase before:absolute before:-top-px before:left-0 before:h-px before:w-full before:origin-left before:scale-x-0 before:bg-foreground/60 before:transition-transform before:duration-700 before:ease-premium group-hover:before:scale-x-100">
                <span>{t.durationMinutes} min</span>
                <span aria-hidden="true" className="h-px w-6 bg-foreground/25" />
                <span>{format}</span>
                {t.isExample && <ExampleBadge className="ml-auto" />}
              </div>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}
