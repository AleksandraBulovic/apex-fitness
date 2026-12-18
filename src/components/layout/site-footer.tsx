import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { siteConfig } from "@/config/site";
import { brandImages } from "@/config/images";
import { ExampleBadge } from "@/components/ui/example-badge";
import { buttonClass } from "@/components/ui/button-link";

const linkClass = "text-foreground/80 transition-colors duration-300 hover:text-foreground";

export function SiteFooter() {
  const { contact, social } = siteConfig;
  return (
    <footer className="border-t border-foreground/10 bg-surface">
      <div className="mx-auto w-full max-w-7xl px-6 md:px-10">
        {/* Statement row */}
        <div className="flex flex-col gap-10 border-b border-foreground/10 py-16 md:flex-row md:items-end md:justify-between md:py-20">
          <div>
            <Image
              src={brandImages.logo.src}
              width={brandImages.logo.width}
              height={brandImages.logo.height}
              alt={brandImages.logo.alt}
              className="h-10 w-auto"
            />
            <p className="mt-8 max-w-md font-heading text-2xl leading-tight font-light uppercase md:text-3xl">
              45 minuta.<br />Bez ludih dijeta.
            </p>
          </div>
          <Link href="/zakazivanje" className={`${buttonClass("primary")} self-start md:self-auto`}>
            Zakaži termin
          </Link>
        </div>

        {/* Columns */}
        <div className="grid gap-12 py-14 sm:grid-cols-2 md:grid-cols-12">
          <FooterColumn title="Lokacija" className="md:col-span-4">
            <p className="text-foreground/80">Funkcionalni treninzi u Novom Beogradu.</p>
            <p className="mt-4 text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/50 uppercase">Novi Beograd · Serbia</p>
          </FooterColumn>

          <FooterColumn title="Meni" className="md:col-span-3">
            <ul className="space-y-3">
              {siteConfig.nav.slice(1).map((item) => (
                <li key={item.href}><Link href={item.href} className={linkClass}>{item.label}</Link></li>
              ))}
              <li><Link href="/zakazivanje" className={linkClass}>Zakazivanje</Link></li>
            </ul>
          </FooterColumn>

          <FooterColumn title={<>KONTAKT {contact.isExample && <ExampleBadge className="ml-1" />}</>} className="md:col-span-3">
            <ul className="space-y-3">
              <li className="text-foreground/80">{contact.address}</li>
              <li><a href={contact.phoneHref} className={linkClass}>{contact.phone}</a></li>
              <li><a href={`mailto:${contact.email}`} className={linkClass}>{contact.email}</a></li>
            </ul>
          </FooterColumn>

          <FooterColumn title="Pratite nas" className="md:col-span-2">
            <ul className="space-y-3">
              <li><a href={social.instagram} target="_blank" rel="noopener noreferrer" className={linkClass}>Instagram ↗</a></li>
              <li><a href={social.threads} target="_blank" rel="noopener noreferrer" className={linkClass}>Threads ↗</a></li>
            </ul>
          </FooterColumn>
        </div>
      </div>

      <div className="border-t border-foreground/10">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-foreground/55 md:px-10">
          <span>© APEX Fitness, Novi Beograd</span>
          <div className="flex items-center gap-8">
            <Link href="/politika-privatnosti" className="transition-colors hover:text-foreground">Politika privatnosti</Link>
            <a href="#sadrzaj" className="transition-colors hover:text-foreground">Na vrh ↑</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, className = "", children }: { title: ReactNode; className?: string; children: ReactNode }) {
  return (
    <div className={`text-sm ${className}`}>
      <h2 className="mb-5 flex items-center gap-2 font-body text-[0.6875rem] font-semibold tracking-[0.35em] text-foreground/50 normal-case">
        {typeof title === "string" ? title.toUpperCase() : title}
      </h2>
      {children}
    </div>
  );
}
