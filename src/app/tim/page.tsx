import type { Metadata } from "next";
import { gymImages } from "@/config/images";
import { PageHero } from "@/components/sections/page-hero";
import { Container } from "@/components/ui/container";
import { ExampleBadge } from "@/components/ui/example-badge";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";

export const metadata: Metadata = {
  title: "Tim",
  description: "Treneri APEX Fitness, Novi Beograd.",
};

/**
 * Only the Instagram handle @teodoraa.kucc is confirmed (listed as "Coach" in the bio).
 * Names, roles and photos of everyone else are EXAMPLES. No stock photos: placeholders until real portraits arrive.
 */
const TEAM = [
  { name: "Coach", role: "Trener", instagram: "teodoraa.kucc", isExample: false },
  { name: "Ime i prezime", role: "Trener funkcionalnog treninga", instagram: null, isExample: true },
  { name: "Ime i prezime", role: "Instruktor joge", instagram: null, isExample: true },
];

export default function TeamPage() {
  return (
    <>
      <PageHero eyebrow="Tim" title={<>Ljudi iza<br /><span className="text-accent">APEX-a</span></>} image={gymImages.medicineBall} />
      <Container className="py-20 md:py-28">
        <p className="mb-12 max-w-2xl text-sm text-foreground/60">
          Fotografije i podaci trenera dodaju se tek uz njihovu saglasnost. Do tada stoje prazna mesta.
        </p>
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM.map((m, i) => (
            <article key={i}>
              <PhotoPlaceholder label="TODO: portret" className="aspect-[3/4]" />
              <h2 className="mt-6 text-2xl">{m.name}</h2>
              <p className="mt-2 text-sm text-foreground/70">{m.role}</p>
              {m.instagram && (
                <a href={`https://www.instagram.com/${m.instagram}/`} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-sm text-accent-text hover:underline">
                  @{m.instagram}
                </a>
              )}
              {m.isExample && <ExampleBadge className="mt-3 block w-fit" />}
            </article>
          ))}
        </div>
      </Container>
    </>
  );
}
