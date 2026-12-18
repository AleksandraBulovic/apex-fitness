import Image from "next/image";
import type { Metadata } from "next";
import { gymImages, stockImages } from "@/config/images";
import { PageHero } from "@/components/sections/page-hero";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ExampleBadge } from "@/components/ui/example-badge";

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
      <PageHero eyebrow="O nama" title={<>Više od<br /><span className="text-accent">teretane</span></>} image={stockImages.chalkHands} mono />

      <Container className="grid gap-12 py-20 md:grid-cols-2 md:gap-20 md:py-28">
        <div>
          <Eyebrow>Naša priča</Eyebrow>
          <h2 className="text-4xl md:text-5xl">Kako je nastao APEX</h2>
          <p className="mt-6 text-sm text-foreground/60"><ExampleBadge /> Priču piše vlasnik. Ispod je primer teksta.</p>
          <p className="mt-6 text-foreground/80">
            APEX je nastao iz jednostavne ideje: trening ne mora da traje satima da bi davao rezultate. Kratko, pametno i
            pod nadzorom trenera, u prostoru gde se osećaš kao deo ekipe.
          </p>
        </div>
        <div className="relative aspect-[4/5]">
          <Image src={gymImages.backStanding.src} alt={gymImages.backStanding.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
        </div>
      </Container>

      <Container className="pb-24 md:pb-32">
        <Eyebrow>Vrednosti <ExampleBadge className="ml-2" /></Eyebrow>
        <div className="grid gap-px bg-foreground/10 md:grid-cols-3">
          {VALUES.map((v, i) => (
            <div key={v.title} className="bg-surface p-8 md:p-10">
              <span className="text-4xl font-bold text-accent">0{i + 1}</span>
              <h3 className="mt-6 text-2xl">{v.title}</h3>
              <p className="mt-3 text-foreground/75">{v.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-wrap gap-3">
          <ButtonLink href="/tim">Upoznaj tim</ButtonLink>
          <ButtonLink href="/zakazivanje" variant="outline">Zakaži termin</ButtonLink>
        </div>
      </Container>
    </>
  );
}
