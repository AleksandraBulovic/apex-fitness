import type { Metadata } from "next";
import { gymImages, stockImages } from "@/config/images";
import { PageHero } from "@/components/sections/page-hero";
import { ApexPhoto } from "@/components/ui/apex-photo";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ExampleBadge } from "@/components/ui/example-badge";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "O nama",
  description: "APEX Fitness, Novi Beograd.",
};

// EXAMPLE values: to be replaced with the owner's own words.
const VALUES = [
  { title: "Efikasnost", text: "45 minuta fokusiranog rada umesto sati bez plana." },
  { title: "Stručnost", text: "Treneri koji prate tvoj napredak i ispravljaju tehniku." },
  { title: "Zajednica", text: "Ljudi koji te guraju napred. I ljubimci su dobrodošli." },
];

export default function AboutPage() {
  return (
    <>
      <PageHero eyebrow="O nama" title={<>Više od<br /><span className="font-light">teretane</span></>} image={stockImages.chalkHands} mono />

      <Container className="grid items-center gap-14 py-24 md:grid-cols-12 md:gap-10 md:py-36">
        <Reveal className="md:col-span-6">
          <Eyebrow>Naša priča</Eyebrow>
          <h2 className="text-4xl md:text-5xl">Kako je<br /><span className="font-light">nastao APEX</span></h2>
          <p className="mt-6 flex flex-wrap items-center gap-2 text-sm text-foreground/55"><ExampleBadge /> Priču piše vlasnik. Ispod je primer teksta.</p>
          <p className="mt-6 max-w-lg text-lg leading-relaxed text-foreground/75">
            APEX je nastao iz jednostavne ideje: trening ne mora da traje satima da bi davao rezultate. Kratko, pametno i
            pod nadzorom trenera, u prostoru gde se osećaš kao deo ekipe.
          </p>
        </Reveal>
        <Reveal className="md:col-span-5 md:col-start-8" delay={120}>
          <div className="reveal-mask relative aspect-[4/5] overflow-hidden">
            <ApexPhoto image={gymImages.backStanding} sizes="(min-width: 768px) 40vw, 100vw" />
          </div>
        </Reveal>
      </Container>

      <Container className="pb-24 md:pb-36">
        <Reveal>
          <Eyebrow>Vrednosti <ExampleBadge /></Eyebrow>
        </Reveal>
        <div className="grid border-t border-foreground/15 md:grid-cols-3">
          {VALUES.map((v, i) => (
            <Reveal
              key={v.title}
              delay={i * 120}
              className="border-b border-foreground/10 py-10 md:border-b-0 md:py-12 md:pr-10 md:[&:not(:first-child)]:border-l md:[&:not(:first-child)]:pl-10"
            >
              <span className="text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/45">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-8 text-2xl md:text-3xl">{v.title}</h3>
              <p className="mt-4 max-w-xs text-foreground/70">{v.text}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-foreground/10 pt-10">
          <ButtonLink href="/tim" variant="light" arrow>Upoznaj tim</ButtonLink>
          <ButtonLink href="/zakazivanje" variant="text">Zakaži termin</ButtonLink>
        </div>
      </Container>
    </>
  );
}
