import type { Metadata } from "next";
import { gymImages } from "@/config/images";
import { demoConfig } from "@/lib/booking/demo-data";
import { PageHero } from "@/components/sections/page-hero";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { ExampleBadge } from "@/components/ui/example-badge";

export const metadata: Metadata = {
  title: "Treninzi",
  description: "Treninzi u APEX Fitness, Novi Beograd: 45 minuta, bez ludih dijeta.",
};

export default function TrainingPage() {
  return (
    <>
      <PageHero eyebrow="Treninzi" title={<>Trening koji<br /><span className="text-accent">daje rezultat</span></>} image={gymImages.plate3}>
        <p className="mt-6 max-w-xl text-foreground/85">Svaki trening traje 45 minuta i vodi ga trener. Izaberi format koji ti odgovara.</p>
      </PageHero>

      <Container className="py-20 md:py-28">
        <p className="mb-12 text-sm text-foreground/60">
          <ExampleBadge /> Vrste treninga, trajanje i veličina grupa su primeri. Vlasnik ih menja u admin panelu.
        </p>
        <ul className="grid gap-px bg-foreground/10">
          {demoConfig.sessionTypes.filter((t) => t.isActive).map((t, i) => (
            <li key={t.id} className="grid gap-6 bg-background py-10 md:grid-cols-[80px_1fr_auto] md:items-center">
              <span className="text-2xl font-bold text-accent-text">0{i + 1}</span>
              <div>
                <h2 className="text-3xl md:text-4xl">{t.name}</h2>
                <p className="mt-3 max-w-2xl text-foreground/80">{t.description}</p>
                <p className="mt-3 text-xs tracking-[0.2em] text-foreground/60 uppercase">
                  {t.durationMinutes} min · {t.defaultCapacity === 1 ? "individualno" : `grupa do ${t.defaultCapacity} osoba`}
                </p>
              </div>
              <ButtonLink href="/zakazivanje" variant="outline">Zakaži</ButtonLink>
            </li>
          ))}
        </ul>

        <div className="mt-20 border border-foreground/10 bg-surface p-8 md:p-12">
          <h2 className="text-2xl md:text-3xl">Članarine</h2>
          <p className="mt-4 max-w-xl text-foreground/80">Za informacije o članarinama i paketima javi nam se, rado ćemo ti pomoći.</p>
          <div className="mt-8"><ButtonLink href="/kontakt">Kontakt</ButtonLink></div>
        </div>
      </Container>
    </>
  );
}
