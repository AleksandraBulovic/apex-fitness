import Image from "next/image";
import { gymImages } from "@/config/images";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";

const HERO_IMAGE = gymImages.plate1;

// Headline from the Instagram bio (confirmed). Each entry is one controlled line.
const LINES = [
  { text: "45 minuta.", className: "font-extrabold" },
  { text: "Bez ludih", className: "font-light text-foreground/90" },
  { text: "dijeta.", className: "font-light text-foreground/90 md:pl-[1.15em]" },
];

/** Home page hero: full-bleed real APEX photo, editorial type, quiet CTAs. */
export function HomeHero() {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="relative isolate flex min-h-[max(36rem,calc(100svh-4.5rem))] flex-col overflow-hidden"
    >
      {/* Photo */}
      <div className="film-grain absolute inset-0 -z-10 motion-safe:animate-hero-settle">
        <Image
          src={HERO_IMAGE.src}
          alt={HERO_IMAGE.alt}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          className="photo-grade object-cover object-[62%_center] md:object-center"
        />
      </div>

      {/* Readability: overall dim, top fade into the header, heavy floor for the type, left fade on wide screens */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-graphite/30" />
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-48 bg-linear-to-b from-graphite/80 to-transparent" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[78%] bg-linear-to-t from-graphite via-graphite/75 to-transparent" />
      <div aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 hidden w-2/3 bg-linear-to-r from-graphite/70 to-transparent lg:block" />

      {/* Top row: location and disciplines */}
      <Container className="flex items-center justify-between gap-6 pt-8 md:pt-12">
        <p className="flex items-center gap-4 text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/80 uppercase motion-safe:animate-hero-fade motion-safe:[animation-delay:200ms]">
          <span aria-hidden="true" className="h-px w-8 bg-accent" />
          Novi Beograd · Serbia
        </p>
        <p className="hidden text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/60 uppercase md:block motion-safe:animate-hero-fade motion-safe:[animation-delay:300ms]">
          Functional · Yoga · Physio
        </p>
      </Container>

      {/* Bottom block: headline, rule, copy and actions */}
      <Container className="mt-auto pt-24 pb-12 md:pb-16 lg:pb-20">
        <h1
          id="home-hero-title"
          className="text-[clamp(2.6rem,11.2vw,8.5rem)] leading-[0.92] tracking-[-0.02em]"
        >
          {LINES.map((line, i) => (
            // The outer span masks the line, the inner one rises into view.
            <span key={line.text} className="block overflow-hidden pb-[0.04em]">
              <span
                className={`block motion-safe:animate-hero-rise ${line.className}`}
                style={{ animationDelay: `${150 + i * 110}ms` }}
              >
                {line.text}{" "}
              </span>
            </span>
          ))}
        </h1>

        <div className="mt-10 grid gap-8 border-t border-foreground/15 pt-8 md:mt-14 lg:grid-cols-12 lg:items-end lg:gap-10">
          <p className="max-w-md text-base leading-relaxed text-foreground/75 lg:col-span-5 motion-safe:animate-hero-fade motion-safe:[animation-delay:650ms]">
            Pomažemo ti da skineš stomak i dobiješ mišiće za samo 45 minuta treninga, bez ludih dijeta.
          </p>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 lg:col-span-7 lg:justify-end motion-safe:animate-hero-fade motion-safe:[animation-delay:800ms]">
            <ButtonLink href="/zakazivanje" variant="light" arrow>
              Zakaži termin
            </ButtonLink>
            <ButtonLink href="/treninzi" variant="text">
              Pogledaj treninge
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
