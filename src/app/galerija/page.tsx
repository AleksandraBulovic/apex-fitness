import Image from "next/image";
import type { Metadata } from "next";
import { gymImages } from "@/config/images";
import { PageHero } from "@/components/sections/page-hero";
import { Container } from "@/components/ui/container";

export const metadata: Metadata = {
  title: "Galerija",
  description: "Fotografije iz APEX Fitness, Novi Beograd.",
};

export default function GalleryPage() {
  const photos = Object.values(gymImages);
  return (
    <>
      <PageHero eyebrow="Galerija" title={<>APEX<br /><span className="text-accent">u akciji</span></>} image={gymImages.plate2} />
      <Container className="py-20 md:py-28">
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {photos.map((p) => (
            <a key={p.src} href={p.src} target="_blank" rel="noopener noreferrer" className="group mb-4 block break-inside-avoid overflow-hidden">
              <Image
                src={p.src}
                alt={p.alt}
                width={p.width}
                height={p.height}
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                className="h-auto w-full transition-transform duration-700 ease-premium group-hover:scale-[1.03]"
              />
            </a>
          ))}
        </div>
      </Container>
    </>
  );
}
