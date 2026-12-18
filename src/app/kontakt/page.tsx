import type { ReactNode } from "react";
import type { Metadata } from "next";
import { gymImages } from "@/config/images";
import { siteConfig } from "@/config/site";
import { demoConfig } from "@/lib/booking/demo-data";
import { WEEKDAY_NAMES } from "@/lib/booking/time";
import type { Weekday } from "@/lib/booking/types";
import { PageHero } from "@/components/sections/page-hero";
import { ButtonLink } from "@/components/ui/button-link";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { ExampleBadge } from "@/components/ui/example-badge";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Kontakt i radno vreme APEX Fitness, Novi Beograd.",
};

const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 7];

export default function ContactPage() {
  const { contact, social } = siteConfig;
  return (
    <>
      <PageHero eyebrow="Kontakt" title={<>Hajde da<br /><span className="font-light">počnemo</span></>} image={gymImages.kettlebellLunge} />

      <Container className="grid gap-16 py-24 md:grid-cols-12 md:gap-10 md:py-32">
        <Reveal className="md:col-span-6">
          <Eyebrow>Kontakt {contact.isExample && <ExampleBadge />}</Eyebrow>
          <dl className="grid border-t border-foreground/15">
            <Info label="Adresa">{contact.address}</Info>
            <Info label="Telefon"><a href={contact.phoneHref} className="transition-colors hover:text-foreground/70">{contact.phone}</a></Info>
            <Info label="E-mail"><a href={`mailto:${contact.email}`} className="transition-colors hover:text-foreground/70">{contact.email}</a></Info>
            <Info label="Instagram">
              <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="transition-colors hover:text-foreground/70">{social.instagramHandle}</a>
            </Info>
          </dl>
          <div className="mt-12 flex flex-wrap items-center gap-x-8 gap-y-2">
            <ButtonLink href="/zakazivanje" variant="light" arrow>Zakaži termin</ButtonLink>
            <ButtonLink href={social.instagram} variant="text">Piši nam na Instagramu</ButtonLink>
          </div>
        </Reveal>

        <Reveal className="md:col-span-5 md:col-start-8" delay={120}>
          <Eyebrow>Radno vreme <ExampleBadge /></Eyebrow>
          <ul className="border-t border-foreground/15">
            {WEEKDAYS.map((d) => {
              const rows = demoConfig.openingHours.filter((h) => h.weekday === d);
              return (
                <li key={d} className="flex justify-between gap-6 border-b border-foreground/10 py-4">
                  <span className="text-foreground/85">{WEEKDAY_NAMES[d]}</span>
                  <span className={`tabular-nums ${rows.length ? "text-foreground" : "text-foreground/45"}`}>
                    {rows.length ? rows.map((r) => `${r.opensAt} – ${r.closesAt}`).join(", ") : "Zatvoreno"}
                  </span>
                </li>
              );
            })}
          </ul>
          <div className="mt-12 bg-surface p-8">
            <h2 className="text-xl">Članarine</h2>
            <p className="mt-3 text-sm leading-relaxed text-foreground/75">Za informacije o članarinama pozovi nas ili nam piši na Instagramu.</p>
          </div>
        </Reveal>
      </Container>

      <Container className="pb-24 md:pb-32">
        <Reveal>
          <div className="relative aspect-[4/5] w-full overflow-hidden sm:aspect-[16/9] md:aspect-[21/8]">
            {/* TODO: zameniti tačnom adresom kad je vlasnik potvrdi */}
            <iframe
              title="Mapa: Novi Beograd (približna lokacija, primer)"
              src="https://www.google.com/maps?q=Novi+Beograd&output=embed"
              loading="lazy"
              className="absolute inset-0 h-full w-full grayscale invert-[0.9] contrast-[0.9]"
            />
          </div>
          <p className="mt-4 flex flex-wrap items-center gap-2 text-xs text-foreground/55"><ExampleBadge /> Mapa prikazuje Novi Beograd uopšteno, ne tačnu lokaciju.</p>
        </Reveal>
      </Container>
    </>
  );
}

function Info({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-2 border-b border-foreground/10 py-5 sm:grid-cols-[9rem_1fr] sm:items-baseline">
      <dt className="text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/55 uppercase">{label}</dt>
      <dd className="text-lg">{children}</dd>
    </div>
  );
}
