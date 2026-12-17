import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { AdminPanel } from "./_components/admin-panel";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <Container className="py-12 md:py-16">
      <p className="mb-8 border border-dashed border-accent-text p-4 text-sm text-foreground/80">
        <strong className="text-foreground">Demo admin panel.</strong> U pravoj verziji ova stranica traži prijavu
        vlasnika, a podaci se čuvaju u bazi. Sada se sve čuva samo u ovom pregledaču, pa možeš slobodno da probaš:
        zakaži termin na stranici „Zakazivanje”, pa ga ovde potvrdi ili odbij.
      </p>
      <h1 className="mb-10 text-3xl md:text-5xl">Upravljanje terminima</h1>
      <AdminPanel />
    </Container>
  );
}
