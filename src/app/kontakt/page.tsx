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
import { ExampleBadge } from "@/components/ui/example-badge";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Kontakt i radno vreme APEX Fitness, Novi Beograd.",
};

const WEEKDAYS: Weekday[] = [1, 2, 3, 4, 5, 6, 7];

export default function ContactPage() {
  const { contact, social } = siteConfig;
  return (
    <>
      <PageHero eyebrow="Kontakt" title={<>Hajde da<br /><span className="text-accent">počnemo</span></>} image={gymImages.kettlebellLunge} />

      <Container className="grid gap-16 py-20 md:grid-cols-2 md:py-28">
        <div>
          <h2 className="mb-8 flex items-center gap-3 text-2xl">Kontakt {contact.isExample && <ExampleBadge />}</h2>
          <dl className="grid gap-6">
            <Info label="Adresa">{contact.address}</Info>
            <Info label="Telefon"><a href={contact.phoneHref} className="hover:text-accent-text">{contact.phone}</a></Info>
            <Info label="E-mail"><a href={`mailto:${contact.email}`} className="hover:text-accent-text">{contact.email}</a></Info>
            <Info label="Instagram">
              <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-accent-text">{social.instagramHandle}</a>
            </Info>
          </dl>
          <div className="mt-10 flex flex-wrap gap-3">
            <ButtonLink href="/zakazivanje">Zakaži termin</ButtonLink>
            <ButtonLink href={social.instagram} variant="outline">Piši nam na Instagramu</ButtonLink>
          </div>
        </div>

        <div>
          <h2 className="mb-8 flex items-center gap-3 text-2xl">Radno vreme <ExampleBadge /></h2>
          <ul className="border-t border-foreground/10">
            {WEEKDAYS.map((d) => {
              const rows = demoConfig.openingHours.filter((h) => h.weekday === d);
              return (
                <li key={d} className="flex justify-between border-b border-foreground/10 py-3">
                  <span>{WEEKDAY_NAMES[d]}</span>
                  <span className="text-foreground/80">{rows.length ? rows.map((r) => `${r.opensAt} – ${r.closesAt}`).join(", ") : "Zatvoreno"}</span>
                </li>
              );
            })}
          </ul>
          <div className="mt-10 border border-foreground/10 bg-surface p-6">
            <h3 className="text-lg">Članarine</h3>
            <p className="mt-2 text-sm text-foreground/80">Za informacije o članarinama pozovi nas ili nam piši na Instagramu.</p>
          </div>
        </div>
      </Container>

      <Container className="pb-24">
        <div className="relative aspect-[16/9] w-full overflow-hidden border border-foreground/10 md:aspect-[21/8]">
          {/* TODO: zameniti tačnom adresom kad je vlasnik potvrdi */}
          <iframe
            title="Mapa: Novi Beograd (približna lokacija, primer)"
            src="https://www.google.com/maps?q=Novi+Beograd&output=embed"
            loading="lazy"
            className="absolute inset-0 h-full w-full grayscale invert-[0.9] contrast-[0.9]"
          />
        </div>
        <p className="mt-3 text-xs text-foreground/60"><ExampleBadge /> Mapa prikazuje Novi Beograd uopšteno, ne tačnu lokaciju.</p>
      </Container>
    </>
  );
}

function Info({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="border-b border-foreground/10 pb-4">
      <dt className="text-xs font-semibold tracking-[0.25em] text-foreground/60 uppercase">{label}</dt>
      <dd className="mt-2 text-lg">{children}</dd>
    </div>
  );
}
