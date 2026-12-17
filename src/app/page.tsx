import Image from "next/image";
import Link from "next/link";
import { gymImages } from "@/config/images";
import { siteConfig } from "@/config/site";
import { demoConfig } from "@/lib/booking/demo-data";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ExampleBadge } from "@/components/ui/example-badge";

// From the Instagram highlights (confirmed titles).
const HIGHLIGHTS = ["Functional", "Yoga", "APEX Physio", "People", "Pet Friendly"];

const STRIP = [gymImages.plate2, gymImages.rings, gymImages.medicineBall, gymImages.kettlebellInGym, gymImages.backStanding, gymImages.kettlebellDetail];

export default function Home() {
  const types = demoConfig.sessionTypes.filter((t) => t.isActive);

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[calc(100svh-4.5rem)] items-end overflow-hidden">
        <Image src={gymImages.plate1.src} alt={gymImages.plate1.alt} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-linear-to-t from-graphite via-graphite/60 to-graphite/30" />
        <Container className="relative pt-32 pb-16 md:pb-24">
          <Eyebrow>Novi Beograd · Functional · Yoga · Physio</Eyebrow>
          <h1 className="max-w-4xl text-5xl leading-[0.95] sm:text-6xl md:text-8xl">
            45 minuta.<br />
            <span className="text-accent">Bez ludih</span> dijeta.
          </h1>
          <p className="mt-8 max-w-xl text-lg text-foreground/85">
            Pomažemo ti da skineš stomak i dobiješ mišiće za samo 45 minuta treninga, bez ludih dijeta.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/zakazivanje">Zakaži termin</ButtonLink>
            <ButtonLink href="/treninzi" variant="outline">Pogledaj treninge</ButtonLink>
          </div>
        </Container>
      </section>

      {/* Highlights strip */}
      <div className="overflow-hidden border-y border-foreground/10 py-5">
        <ul className="flex flex-wrap justify-center gap-x-8 gap-y-2 px-6 font-heading text-lg font-extrabold uppercase md:text-2xl">
          {HIGHLIGHTS.map((h) => (
            <li key={h}><span className="text-accent">•</span>{h}<span className="text-accent">•</span></li>
          ))}
        </ul>
      </div>

      {/* Approach */}
      <section className="py-24 md:py-32">
        <Container className="grid items-center gap-12 md:grid-cols-2 md:gap-20">
          <div className="relative aspect-[4/5]">
            <Image src={gymImages.medicineBallBend.src} alt={gymImages.medicineBallBend.alt} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
          </div>
          <div>
            <Eyebrow>Pristup</Eyebrow>
            <h2 className="text-4xl md:text-6xl">Pametan trening.<br /><span className="text-accent">Pravi rezultati.</span></h2>
            <p className="mt-8 text-foreground/80">
              Kratki, fokusirani treninzi, stručno vođenje i program prilagođen tebi. Bez gužve i bez izgovora.
            </p>
            <p className="mt-4 text-sm text-foreground/60">
              <ExampleBadge /> Tekst je primer i biće zamenjen opisom koji odobri vlasnik.
            </p>
            <div className="mt-10"><ButtonLink href="/o-nama" variant="outline">O nama</ButtonLink></div>
          </div>
        </Container>
      </section>

      {/* Session types */}
      <section className="pb-24 md:pb-32">
        <Container>
          <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
            <div>
              <Eyebrow>Treninzi</Eyebrow>
              <h2 className="text-4xl md:text-6xl">Izaberi<br />svoj trening</h2>
            </div>
            <ButtonLink href="/treninzi" variant="outline">Svi treninzi</ButtonLink>
          </div>
          <div className="grid gap-px bg-foreground/10 sm:grid-cols-2 lg:grid-cols-4">
            {types.map((t, i) => (
              <Link key={t.id} href="/zakazivanje" className="group flex min-h-64 flex-col justify-between bg-background p-8 transition-colors hover:bg-surface">
                <span className="text-sm font-bold text-accent-text">0{i + 1}</span>
                <div>
                  <h3 className="text-2xl transition-colors group-hover:text-accent-text">{t.name}</h3>
                  <p className="mt-3 text-sm text-foreground/70">{t.description}</p>
                  <p className="mt-4 text-xs tracking-wider text-foreground/60 uppercase">
                    {t.durationMinutes} min · {t.defaultCapacity === 1 ? "individualno" : `grupa do ${t.defaultCapacity}`}
                  </p>
                  {t.isExample && <ExampleBadge className="mt-4" />}
                </div>
              </Link>
            ))}
          </div>
        </Container>
      </section>

      {/* Photo strip (real APEX photos) */}
      <section aria-label="Fotografije iz APEX-a" className="pb-24 md:pb-32">
        <div className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-6 pb-4 md:px-10">
          {STRIP.map((img) => (
            <div key={img.src} className="relative aspect-[3/4] w-64 shrink-0 snap-start md:w-80">
              <Image src={img.src} alt={img.alt} fill sizes="320px" className="object-cover" />
            </div>
          ))}
        </div>
        <Container className="mt-6">
          <Link href="/galerija" className="text-xs font-semibold tracking-[0.25em] uppercase hover:text-accent-text">
            Cela galerija →
          </Link>
        </Container>
      </section>

      {/* Membership: no prices, contact instead */}
      <section className="border-y border-foreground/10 bg-surface py-20">
        <Container className="flex flex-wrap items-center justify-between gap-8">
          <div className="max-w-xl">
            <Eyebrow>Članarine</Eyebrow>
            <h2 className="text-3xl md:text-4xl">Pronađimo paket za tebe</h2>
            <p className="mt-4 text-foreground/80">
              Za informacije o članarinama javi nam se. Rado ćemo ti pomoći da izabereš ono što ti odgovara.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <ButtonLink href="/kontakt">Kontaktiraj nas</ButtonLink>
            <ButtonLink href={siteConfig.social.instagram} variant="outline">Instagram</ButtonLink>
          </div>
        </Container>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden py-32 text-center md:py-44">
        <Image src={gymImages.back.src} alt="" fill sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-graphite/75" />
        <Container className="relative">
          <h2 className="text-4xl md:text-7xl">Spreman za <span className="text-accent">APEX?</span></h2>
          <p className="mx-auto mt-6 max-w-lg text-foreground/85">Izaberi termin i pošalji zahtev. Javljamo ti se da potvrdimo.</p>
          <div className="mt-10"><ButtonLink href="/zakazivanje">Zakaži termin</ButtonLink></div>
        </Container>
      </section>
    </>
  );
}
