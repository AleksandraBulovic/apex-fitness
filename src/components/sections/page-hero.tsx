import Image from "next/image";
import type { ReactNode } from "react";
import type { ApexImage } from "@/config/images";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";

/** Top banner for inner pages: photo, dark overlay, title. */
export function PageHero({
  eyebrow,
  title,
  image,
  mono = false,
  children,
}: {
  eyebrow: string;
  title: ReactNode;
  image: ApexImage;
  /** Black and white, for stock photos so their colours match the graphite palette. */
  mono?: boolean;
  children?: ReactNode;
}) {
  return (
    <section className="relative flex min-h-[55svh] items-end overflow-hidden">
      <Image src={image.src} alt="" fill priority sizes="100vw" className={`object-cover ${mono ? "grayscale contrast-105" : ""}`} />
      <div className="absolute inset-0 bg-linear-to-t from-graphite via-graphite/70 to-graphite/40" />
      <Container className="relative pt-28 pb-14">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="text-5xl md:text-7xl">{title}</h1>
        {children}
      </Container>
    </section>
  );
}
