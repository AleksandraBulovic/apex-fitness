"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { siteConfig } from "@/config/site";
import { brandImages } from "@/config/images";
import { buttonClass } from "@/components/ui/button-link";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between px-6 md:px-10">
        <Link href="/" aria-label="APEX Fitness, početna" onClick={() => setOpen(false)}>
          <Image
            src={brandImages.logo.src}
            width={brandImages.logo.width}
            height={brandImages.logo.height}
            alt={brandImages.logo.alt}
            priority
            className="h-8 w-auto"
          />
        </Link>

        <nav aria-label="Glavni meni" className="hidden items-center gap-8 lg:flex">
          {siteConfig.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? "page" : undefined}
              className={`text-xs font-semibold tracking-[0.2em] uppercase transition-colors hover:text-accent-text ${
                isActive(item.href) ? "text-accent-text" : "text-foreground/80"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/zakazivanje" className={`${buttonClass("primary")} px-5! py-3!`}>
            Zakaži termin
          </Link>
        </nav>

        <button
          type="button"
          className="p-2 text-xs font-semibold tracking-[0.2em] uppercase lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Zatvori" : "Meni"}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-menu"
          aria-label="Glavni meni"
          className="border-t border-foreground/10 bg-background px-6 pb-8 lg:hidden"
        >
          <ul className="flex flex-col">
            {siteConfig.nav.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={`block border-b border-foreground/10 py-4 font-heading text-xl font-extrabold uppercase ${
                    isActive(item.href) ? "text-accent-text" : ""
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link
            href="/zakazivanje"
            onClick={() => setOpen(false)}
            className={`${buttonClass("primary")} mt-6 w-full`}
          >
            Zakaži termin
          </Link>
        </nav>
      )}
    </header>
  );
}
