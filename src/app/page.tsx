import Link from "next/link";
import { gymImages } from "@/config/images";
import { siteConfig } from "@/config/site";
import { demoConfig } from "@/lib/booking/demo-data";
import { ApexPhoto } from "@/components/ui/apex-photo";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ExampleBadge } from "@/components/ui/example-badge";
import { Reveal } from "@/components/ui/reveal";
import { HomeHero } from "@/components/sections/home-hero";
import { TrainingCards } from "@/components/sections/training-cards";

// From the Instagram highlights (confirmed titles).
const HIGHLIGHTS = ["Functional", "Yoga", "APEX Physio", "People", "Pet Friendly"];

// Photos not already used by the hero, approach, band and training cards.
const STRIP = [gymImages.plate2, gymImages.kettlebellLunge, gymImages.plate3, gymImages.kettlebellDetail, gymImages.back];

export default function Home() {
  const types = demoConfig.sessionTypes.filter((t) => t.isActive);

  return (
    <>
      <HomeHero />

      {/* Highlights: an index line, not a banner */}
      <div className="border-b border-foreground/10">
        <Container>
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 py-6 text-[0.6875rem] font-semibold tracking-[0.35em] text-foreground/70 uppercase md:justify-between md:gap-x-10">
            {HIGHLIGHTS.map((h, i) => (
              <li key={h} className="flex items-center gap-3">
                <span className="text-foreground/35">{String(i + 1).padStart(2, "0")}</span>
                {h}
              </li>
            ))}
          </ul>
        </Container>
      </div>

      {/* Approach */}
      <section className="py-24 md:py-36">
        <Container className="grid items-center gap-14 md:grid-cols-12 md:gap-10">
          <Reveal className="md:col-span-6 lg:col-span-5">
            <div className="reveal-mask relative aspect-[4/5] overflow-hidden">
              <ApexPhoto image={gymImages.medicineBallBend} sizes="(min-width: 768px) 45vw, 100vw" />
            </div>
          </Reveal>
          <Reveal className="md:col-span-6 lg:col-span-6 lg:col-start-7" delay={120}>
            <Eyebrow>Pristup</Eyebrow>
            <h2 className="text-4xl md:text-6xl">Pametan trening.<br /><span className="font-light">Pravi rezultati.</span></h2>
            <p className="mt-8 max-w-md text-lg leading-relaxed text-foreground/75">
              Kratki, fokusirani treninzi, stručno vođenje i program prilagođen tebi. Bez gužve i bez izgovora.
            </p>
            <p className="mt-5 flex flex-wrap items-center gap-2 text-sm text-foreground/55">
              <ExampleBadge /> Tekst je primer i biće zamenjen opisom koji odobri vlasnik.
            </p>
            <div className="mt-10"><ButtonLink href="/o-nama" variant="text" arrow>O nama</ButtonLink></div>
          </Reveal>
        </Container>
      </section>

      {/* Cinematic band: one wide real photo, a breath between the text-led sections */}
      <section aria-label="APEX u sali" className="pb-24 md:pb-36">
        <Reveal>
          <figure className="vignette film-grain relative aspect-[4/5] overflow-hidden sm:aspect-[16/9] lg:aspect-[21/9]">
            <div className="reveal-mask absolute inset-0">
              <ApexPhoto image={gymImages.rings} sizes="100vw" />
            </div>
            <div aria-hidden="true" className="absolute inset-x-0 bottom-0 z-[2] h-1/2 bg-linear-to-t from-graphite/80 to-transparent" />
            <figcaption className="absolute inset-x-0 bottom-0 z-[3]">
              <div className="mx-auto flex w-full max-w-7xl items-end justify-between gap-6 px-6 pb-8 text-[0.6875rem] font-semibold tracking-[0.4em] uppercase md:px-10 md:pb-12">
                <span className="text-foreground/85">APEX Fitness</span>
                <span className="text-foreground/55">Novi Beograd · Serbia</span>
              </div>
            </figcaption>
          </figure>
        </Reveal>
      </section>

      {/* Session types */}
      <section className="pb-24 md:pb-36">
        <Container>
          <Reveal className="mb-16 flex flex-wrap items-end justify-between gap-6 border-b border-foreground/10 pb-10 md:mb-24">
            <div>
              <Eyebrow>Treninzi</Eyebrow>
              <h2 className="text-4xl md:text-6xl">Izaberi<br /><span className="font-light">svoj trening</span></h2>
            </div>
            <ButtonLink href="/treninzi" variant="text" arrow>Svi treninzi</ButtonLink>
          </Reveal>
          <TrainingCards types={types} />
        </Container>
      </section>

      {/* Membership: no prices, contact instead */}
      <section className="mb-24 border-y border-foreground/10 bg-surface py-20 md:mb-36 md:py-28">
        <Container>
          <Reveal className="grid gap-10 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <Eyebrow>Članarine</Eyebrow>
              <h2 className="text-3xl md:text-5xl">Pronađimo<br /><span className="font-light">paket za tebe</span></h2>
              <p className="mt-6 max-w-xl text-foreground/75">
                Za informacije o članarinama javi nam se. Rado ćemo ti pomoći da izabereš ono što ti odgovara.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-8 gap-y-2 md:col-span-5 md:justify-end">
              <ButtonLink href="/kontakt" variant="light" arrow>Kontaktiraj nas</ButtonLink>
              <ButtonLink href={siteConfig.social.instagram} variant="text">Instagram</ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Photo strip (real APEX photos) */}
      <section aria-label="Fotografije iz APEX-a" className="pb-24 md:pb-36">
        <Container className="mb-8 flex items-end justify-between gap-6">
          <Eyebrow className="mb-0!">Iz sale</Eyebrow>
          <Link
            href="/galerija"
            className="group flex items-center gap-3 text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/80 uppercase transition-colors hover:text-foreground"
          >
            Cela galerija
            <span aria-hidden="true" className="transition-transform duration-500 ease-premium group-hover:translate-x-1.5">→</span>
          </Link>
        </Container>
        {/* Scrolls sideways on its own; the page never does. */}
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 [scrollbar-width:thin] md:gap-6 md:px-10 lg:px-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]">
          {STRIP.map((img) => (
            <div key={img.src} className="group relative aspect-[3/4] w-64 shrink-0 snap-start overflow-hidden md:w-80">
              <ApexPhoto image={img} sizes="320px" zoom />
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA: typography only, after the photo strip */}
      <section className="border-t border-foreground/10 py-28 md:py-44">
        <Container>
          <Reveal className="mx-auto max-w-4xl text-center">
            <p className="mb-8 text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/55 uppercase">Novi Beograd · Serbia</p>
            <h2 className="text-[clamp(2.75rem,8vw,7rem)] leading-[0.92] tracking-[-0.02em]">Spreman za<br /><span className="font-light">APEX?</span></h2>
            <p className="mx-auto mt-10 max-w-md text-foreground/70">Izaberi termin i pošalji zahtev. Javljamo ti se da potvrdimo.</p>
            <div className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-2">
              <ButtonLink href="/zakazivanje" variant="light" arrow>Zakaži termin</ButtonLink>
              <ButtonLink href="/treninzi" variant="text">Treninzi</ButtonLink>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
