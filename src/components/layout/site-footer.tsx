import Image from "next/image";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { brandImages } from "@/config/images";
import { ExampleBadge } from "@/components/ui/example-badge";

export function SiteFooter() {
  const { contact, social } = siteConfig;
  return (
    <footer className="border-t border-foreground/10 bg-surface">
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-16 md:grid-cols-4 md:px-10">
        <div className="md:col-span-2">
          <Image
            src={brandImages.logo.src}
            width={brandImages.logo.width}
            height={brandImages.logo.height}
            alt={brandImages.logo.alt}
            className="h-10 w-auto"
          />
          <p className="mt-6 max-w-sm text-sm text-foreground/70">
            Funkcionalni treninzi u Novom Beogradu. 45 minuta, bez ludih dijeta.
          </p>
        </div>

        <div>
          <h2 className="mb-4 font-body text-xs font-semibold tracking-[0.25em] text-foreground/60 normal-case">
            MENI
          </h2>
          <ul className="space-y-2 text-sm">
            {siteConfig.nav.slice(1).map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="hover:text-accent-text">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/zakazivanje" className="hover:text-accent-text">
                Zakazivanje
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="mb-4 font-body text-xs font-semibold tracking-[0.25em] text-foreground/60 normal-case">
            KONTAKT {contact.isExample && <ExampleBadge className="ml-1" />}
          </h2>
          <ul className="space-y-2 text-sm">
            <li>{contact.address}</li>
            <li>
              <a href={contact.phoneHref} className="hover:text-accent-text">
                {contact.phone}
              </a>
            </li>
            <li>
              <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="hover:text-accent-text">
                Instagram {social.instagramHandle}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-foreground/10">
        <div className="mx-auto flex w-full max-w-7xl flex-wrap justify-between gap-4 px-6 py-6 text-xs text-foreground/60 md:px-10">
          <span>© APEX Fitness, Novi Beograd</span>
          <Link href="/politika-privatnosti" className="hover:text-accent-text">
            Politika privatnosti
          </Link>
        </div>
      </div>
    </footer>
  );
}
