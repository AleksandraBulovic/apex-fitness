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
      <Eyebrow>Zakazivanje</Eyebrow>
      <h1 className="text-4xl md:text-6xl">Zakaži termin</h1>
      <p className="mt-6 mb-14 max-w-xl text-foreground/80">
        Izaberi vrstu treninga, dan i slobodan termin. Pošalji zahtev, a mi ti se javljamo da potvrdimo.
      </p>
      <BookingFlow />
    </Container>
  );
}
