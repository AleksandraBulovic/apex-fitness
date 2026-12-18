import type { Metadata } from "next";
import { gymImages } from "@/config/images";
import { demoConfig } from "@/lib/booking/demo-data";
import { PageHero } from "@/components/sections/page-hero";
import { TrainingCards } from "@/components/sections/training-cards";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ExampleBadge } from "@/components/ui/example-badge";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Treninzi",
  description: "Treninzi u APEX Fitness, Novi Beograd: 45 minuta, bez ludih dijeta.",
};

export default function TrainingPage() {
  const types = demoConfig.sessionTypes.filter((t) => t.isActive);

  return (
    <>
      <PageHero eyebrow="Treninzi" title={<>Trening koji<br /><span className="font-light">daje rezultat</span></>} image={gymImages.plate3}>
        <p className="mt-8">Svaki trening traje 45 minuta i vodi ga trener. Izaberi format koji ti odgovara.</p>
      </PageHero>

      <Container className="py-20 md:py-28">
        <p className="mb-16 flex flex-wrap items-center gap-2 border-b border-foreground/10 pb-8 text-sm text-foreground/60 md:mb-24">
          <ExampleBadge /> Vrste treninga, trajanje i veličina grupa su primeri. Vlasnik ih menja u admin panelu.
        </p>

        <TrainingCards types={types} />

        <Reveal className="mt-28 grid gap-10 border-t border-foreground/10 pt-14 md:mt-36 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Eyebrow>Članarine</Eyebrow>
            <h2 className="text-3xl md:text-5xl">Pronađimo<br /><span className="font-light">paket za tebe</span></h2>
            <p className="mt-6 max-w-xl text-foreground/75">Za informacije o članarinama i paketima javi nam se, rado ćemo ti pomoći.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 md:col-span-5 md:justify-end">
            <ButtonLink href="/kontakt" variant="light" arrow>Kontakt</ButtonLink>
            <ButtonLink href="/zakazivanje" variant="text">Zakaži termin</ButtonLink>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
