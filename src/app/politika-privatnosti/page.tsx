import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { ExampleBadge } from "@/components/ui/example-badge";

export const metadata: Metadata = {
  title: "Politika privatnosti",
  robots: { index: false }, // until the real, approved text is in place
};

export default function PrivacyPage() {
  return (
    <Container className="max-w-3xl! py-16 md:py-24">
      <h1 className="text-4xl md:text-5xl">Politika privatnosti</h1>
      <p className="mt-8 border border-dashed border-accent-text p-4 text-sm">
        <ExampleBadge /> <strong>Ovo je nacrt, nije važeći tekst.</strong> Konačan tekst mora da odobri vlasnik (i po
        potrebi pravnik), u skladu sa Zakonom o zaštiti podataka o ličnosti.
      </p>

      <div className="mt-10 grid gap-8 text-foreground/85">
        <Section title="Ko obrađuje podatke">TODO: pun naziv firme, adresa, PIB i kontakt za pitanja o podacima.</Section>
        <Section title="Koje podatke prikupljamo">
          Kada pošalješ zahtev za termin: ime i prezime, broj telefona, e-mail adresu i napomenu ako je napišeš, kao i
          vreme kada si dao saglasnost.
        </Section>
        <Section title="Zašto">Samo da bismo te kontaktirali u vezi sa terminom koji si zatražio.</Section>
        <Section title="Koliko dugo">TODO: rok čuvanja (predlog: 12 meseci posle termina, zatim brisanje).</Section>
        <Section title="Tvoja prava">
          Možeš da zatražiš uvid, ispravku ili brisanje svojih podataka. TODO: kontakt za ove zahteve.
        </Section>
      </div>
    </Container>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-3 font-body text-lg font-bold normal-case">{title}</h2>
      <p>{children}</p>
    </section>
  );
}
