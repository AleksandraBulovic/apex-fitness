import type { Metadata } from "next";
import { gymImages } from "@/config/images";
import { PageHero } from "@/components/sections/page-hero";
import { Container } from "@/components/ui/container";
import { ExampleBadge } from "@/components/ui/example-badge";
import { PhotoPlaceholder } from "@/components/ui/photo-placeholder";
import { Reveal } from "@/components/ui/reveal";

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
      <PageHero eyebrow="Tim" title={<>Ljudi iza<br /><span className="font-light">APEX-a</span></>} image={gymImages.medicineBall} />
      <Container className="py-24 md:py-32">
        <p className="mb-16 max-w-2xl border-b border-foreground/10 pb-8 text-sm text-foreground/60 md:mb-20">
          Fotografije i podaci trenera dodaju se tek uz njihovu saglasnost. Do tada stoje prazna mesta.
        </p>
        <div className="grid gap-x-8 gap-y-16 sm:grid-cols-2 lg:grid-cols-3">
          {TEAM.map((m, i) => (
            <Reveal key={i} delay={(i % 3) * 120} className={i % 3 === 1 ? "lg:mt-20" : ""}>
              <article>
                <PhotoPlaceholder label="TODO: portret" className="aspect-[3/4]" />
                <div className="mt-6 flex items-baseline justify-between gap-4 border-b border-foreground/10 pb-5">
                  <h2 className="text-2xl">{m.name}</h2>
                  <span className="text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/40">{String(i + 1).padStart(2, "0")}</span>
                </div>
                <p className="mt-4 text-[0.6875rem] font-semibold tracking-[0.3em] text-foreground/60 uppercase">{m.role}</p>
                {m.instagram && (
                  <a
                    href={`https://www.instagram.com/${m.instagram}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group mt-3 inline-flex items-center gap-2 text-sm text-foreground/85 transition-colors hover:text-foreground"
                  >
                    @{m.instagram}
                    <span aria-hidden="true" className="transition-transform duration-500 ease-premium group-hover:translate-x-1">↗</span>
                  </a>
                )}
                {m.isExample && <ExampleBadge className="mt-3 block w-fit" />}
              </article>
            </Reveal>
          ))}
        </div>
      </Container>
    </>
  );
}
