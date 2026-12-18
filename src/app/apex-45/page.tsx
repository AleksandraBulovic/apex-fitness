import type { Metadata } from "next";
import { gymImages } from "@/config/images";
import { CHALLENGE } from "@/lib/challenge/challenge";
import { AchievementCard } from "@/components/challenge/achievement-card";
import { PageHero } from "@/components/sections/page-hero";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ExampleBadge } from "@/components/ui/example-badge";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "APEX 45 izazov",
  description: "APEX 45: izazov od 45 dana u APEX Fitness, Novi Beograd. Svaki održani trening se broji.",
};

// TODO: potvrditi sa vlasnikom: the challenge, rules and milestone names are a proposal (CHALLENGE.isExample).
const RULES = [
  { title: "45 dana", text: "Izazov traje 45 dana od dana kada te trener prijavi." },
  { title: "Broje se treninzi u sali", text: "Računa se samo trening koji si odradio/la u APEX-u i koji trener označi kao održan." },
  { title: "Tvoj tempo", text: "Cilj je do 45 treninga za 45 dana. Svaki održani trening te vodi do sledećeg dostignuća." },
  { title: "Napredak je tvoj", text: "Nema rang liste ni poređenja sa drugima. Tvoj napredak vidiš samo ti i tvoj trener." },
];

const MILESTONES: { n: (typeof CHALLENGE.milestones)[number]; name: string; text: string }[] = [
  { n: 5, name: "Start", text: "Prvih pet treninga. Ušao/la si u ritam." },
  { n: 10, name: "Ritam", text: "Deset treninga. Trening postaje deo nedelje." },
  { n: 20, name: "Navika", text: "Dvadeset treninga. Sada je to navika." },
  { n: 30, name: "Snaga", text: "Trideset treninga. Razlika se oseća." },
  { n: 45, name: "APEX", text: "Četrdeset pet treninga. Izazov je tvoj." },
];

export default function ChallengePage() {
  return (
    <>
      <PageHero eyebrow={`Izazov · ${CHALLENGE.days} dana`} title={<>APEX 45<br /><span className="font-light">izazov</span></>} image={gymImages.rings}>
        <p className="mt-8">45 dana, treninzi u APEX-u i jasan cilj. Svaki održani trening se broji, a usput otključavaš kartice dostignuća.</p>
      </PageHero>

      <Container className="py-20 md:py-28">
        <p className="mb-16 flex flex-wrap items-center gap-2 border-b border-foreground/10 pb-8 text-sm text-foreground/60 md:mb-24">
          <ExampleBadge /> Izazov je predlog. Pravila i detalje potvrđuje vlasnik pre pokretanja.
        </p>

        {/* Rules */}
        <section aria-labelledby="pravila" className="grid gap-12 md:grid-cols-12">
          <Reveal className="md:col-span-4">
            <Eyebrow>Pravila</Eyebrow>
            <h2 id="pravila" className="text-3xl md:text-5xl">Kako<br /><span className="font-light">funkcioniše</span></h2>
          </Reveal>
          <ol className="grid border-t border-foreground/15 md:col-span-8 sm:grid-cols-2">
            {RULES.map((r, i) => (
              <li key={r.title} className="border-b border-foreground/10 py-8 sm:odd:pr-10 sm:even:pl-10 sm:even:border-l">
                <span className="text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/45">0{i + 1}</span>
                <h3 className="mt-4 text-xl">{r.title}</h3>
                <p className="mt-3 text-foreground/70">{r.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Milestones */}
        <section aria-labelledby="dostignuca" className="mt-28 md:mt-40">
          <Reveal>
            <Eyebrow>Dostignuća</Eyebrow>
            <h2 id="dostignuca" className="text-3xl md:text-5xl">Pet koraka<br /><span className="font-light">do 45</span></h2>
          </Reveal>
          <Reveal className="relative mt-14">
            <div aria-hidden="true" className="absolute top-[1.15rem] right-0 left-0 hidden h-px bg-foreground/15 md:block" />
            <ol className="grid gap-10 md:grid-cols-5 md:gap-6">
              {MILESTONES.map((m) => (
                  <li key={m.n} className="relative border-l border-foreground/15 pl-6 md:border-l-0 md:pl-0">
                    <span
                      aria-hidden="true"
                      className={`absolute top-[0.85rem] -left-[0.3rem] size-2.5 md:static md:mb-6 md:block md:size-3 ${m.n === 45 ? "bg-accent" : "border border-foreground bg-graphite"}`}
                    />
                    <p className="font-heading text-5xl leading-none font-extrabold tabular-nums md:text-6xl">{m.n}</p>
                    <p className="mt-3 text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/60 uppercase">{m.name}</p>
                    <p className="mt-3 text-sm text-foreground/70">{m.text}</p>
                  </li>
              ))}
            </ol>
          </Reveal>
        </section>

        {/* Card */}
        <section aria-labelledby="kartica" className="mt-28 grid gap-12 md:mt-40 md:grid-cols-12 md:items-center">
          <Reveal className="md:col-span-6 md:col-start-1">
            <Eyebrow>Kartica dostignuća</Eyebrow>
            <h2 id="kartica" className="text-3xl md:text-5xl">Za tvoj<br /><span className="font-light">Instagram Story</span></h2>
            <p className="mt-6 max-w-md text-foreground/75">
              Na svakom dostignuću dobijaš svoju karticu u formatu 9:16. Preuzmi je ili je podeli direktno sa telefona.
            </p>
            <p className="mt-4 max-w-md text-sm text-foreground/55">
              Kartica se pravi samo za trening koji je trener potvrdio kao održan. Na njoj je samo tvoje ime, bez kontakt podataka.
            </p>
          </Reveal>
          <Reveal className="mx-auto w-full max-w-[20rem] md:col-span-4 md:col-start-8">
            <AchievementCard data={{ firstName: "", milestone: 20, sample: true }} />
          </Reveal>
        </section>

        {/* CTA */}
        <Reveal className="mt-28 grid gap-10 border-t border-foreground/10 pt-14 md:mt-40 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Eyebrow>Prvi korak</Eyebrow>
            <h2 className="text-3xl md:text-5xl">Počni sa<br /><span className="font-light">prvim treningom</span></h2>
            <p className="mt-6 max-w-xl text-foreground/75">Zakaži termin i reci treneru da želiš u APEX 45 izazov.</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-8 gap-y-2 md:col-span-5 md:justify-end">
            <ButtonLink href="/zakazivanje" variant="light" arrow>Zakaži termin</ButtonLink>
            <ButtonLink href="/kontakt" variant="text">Pitanja? Kontakt</ButtonLink>
          </div>
        </Reveal>
      </Container>
    </>
  );
}
