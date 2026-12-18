import Image from "next/image";
import type { ReactNode } from "react";
import type { ApexImage } from "@/config/images";
import { Container } from "@/components/ui/container";
import { Eyebrow } from "@/components/ui/eyebrow";

/**
 * Top banner for inner pages, in the same language as the home hero:
 * full-bleed photo, graphite fades, eyebrow with hairline, heavy + light headline.
 * Put the second headline line in <span className="font-light">.
 */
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
    <section className="relative isolate flex min-h-[max(26rem,58svh)] items-end overflow-hidden">
      <div className="film-grain absolute inset-0 -z-10 motion-safe:animate-hero-settle">
        <Image
          src={image.src}
          alt=""
          fill
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
          style={{ objectPosition: image.focus ?? "50% 50%" }}
          className={`object-cover ${mono ? "grayscale contrast-105" : "photo-grade"}`}
        />
      </div>
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-graphite/35" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[85%] bg-linear-to-t from-graphite via-graphite/70 to-transparent" />
      <div aria-hidden="true" className="absolute inset-y-0 left-0 -z-10 hidden w-2/3 bg-linear-to-r from-graphite/60 to-transparent lg:block" />

      <Container className="pt-32 pb-14 md:pb-20">
        <div className="motion-safe:animate-hero-fade motion-safe:[animation-delay:150ms]">
          <Eyebrow>{eyebrow}</Eyebrow>
        </div>
        <h1 className="text-[clamp(2.6rem,8.5vw,6.5rem)] leading-[0.92] tracking-[-0.02em] motion-safe:animate-hero-fade motion-safe:[animation-delay:250ms]">
          {title}
        </h1>
        {children && (
          <div className="max-w-xl text-foreground/75 motion-safe:animate-hero-fade motion-safe:[animation-delay:450ms]">{children}</div>
        )}
      </Container>
    </section>
  );
}
