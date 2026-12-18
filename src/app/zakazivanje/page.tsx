import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";
import { BookingFlow } from "./_components/booking-flow";

export const metadata: Metadata = {
  title: "Zakazivanje",
  description: "Izaberi termin i pošalji zahtev za trening u APEX Fitness, Novi Beograd.",
};

export default function BookingPage() {
  return (
    <Container className="py-16 md:py-24">
      <div className="mb-14 grid gap-8 border-b border-foreground/10 pb-12 md:mb-16 md:grid-cols-12 md:items-end">
        <div className="md:col-span-7">
          <Eyebrow>Zakazivanje</Eyebrow>
          <h1 className="text-[clamp(2.6rem,7vw,5.5rem)] leading-[0.92] tracking-[-0.02em]">
            Zakaži<br /><span className="font-light">termin</span>
          </h1>
        </div>
        <p className="max-w-md text-foreground/75 md:col-span-5">
          Izaberi vrstu treninga, dan i slobodan termin. Pošalji zahtev, a mi ti se javljamo da potvrdimo.
        </p>
      </div>
      <BookingFlow />
    </Container>
  );
}
