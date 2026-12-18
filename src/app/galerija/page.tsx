import type { Metadata } from "next";
import { gymImages as g } from "@/config/images";
import { PageHero } from "@/components/sections/page-hero";
import { Container } from "@/components/ui/container";
import { Portfolio, type PortfolioChapter } from "./_components/portfolio";

export const metadata: Metadata = {
  title: "Galerija",
  description: "Fotografije iz APEX Fitness, Novi Beograd.",
};

/**
 * Editorial order of all 12 real APEX photos (each used once).
 * Chapter titles describe what the photos show; they make no claims.
 */
const CHAPTERS: PortfolioChapter[] = [
  {
    title: "Pokret",
    rows: [
      { kind: "feature", photo: g.rings },
      { kind: "pair", photos: [g.kettlebellInGym, g.medicineBall] },
      { kind: "pair", photos: [g.plate3, g.space], reverse: true },
    ],
  },
  {
    title: "Detalji",
    rows: [
      { kind: "duo", photos: [g.kettlebellDetail, g.kettlebellLunge] },
      { kind: "feature", photo: g.plate2 },
    ],
  },
  {
    title: "Fokus",
    rows: [
      { kind: "pair", photos: [g.back, g.backStanding] },
      { kind: "pair", photos: [g.plate1, g.medicineBallBend], reverse: true },
    ],
  },
];

export default function GalleryPage() {
  return (
    <>
      <PageHero eyebrow="Galerija" title={<>APEX<br /><span className="font-light">u akciji</span></>} image={g.plate2}>
        <p className="mt-8">{Object.keys(g).length} fotografija iz sale.</p>
      </PageHero>
      <Container className="py-24 md:py-32">
        <Portfolio chapters={CHAPTERS} />
      </Container>
    </>
  );
}
