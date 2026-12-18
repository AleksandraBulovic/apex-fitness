"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { siteConfig } from "@/config/site";
import { brandImages } from "@/config/images";
import { buttonClass } from "@/components/ui/button-link";

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  // Close the menu whenever the route changes (adjusting state during render, no effect needed).
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }
  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  // While the mobile menu is open: lock page scroll and close on Escape.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b border-foreground/10 bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-18 w-full max-w-7xl items-center justify-between px-6 md:px-10">
        <Link href="/" aria-label="APEX Fitness, početna" onClick={() => setOpen(false)}>
          <Image
            src={brandImages.logo.src}
            width={brandImages.logo.width}
            height={brandImages.logo.height}
            alt={brandImages.logo.alt}
            preload
            className="h-8 w-auto"
          />
        </Link>

        <nav aria-label="Glavni meni" className="hidden items-center gap-9 lg:flex">
          {siteConfig.nav.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative py-2 text-[0.6875rem] font-semibold tracking-[0.25em] uppercase transition-colors duration-300 after:absolute after:inset-x-0 after:bottom-0 after:h-px after:origin-left after:bg-accent after:transition-transform after:duration-500 after:ease-premium hover:text-foreground ${
                  active ? "text-foreground after:scale-x-100" : "text-foreground/65 after:scale-x-0 hover:after:scale-x-100"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link href="/zakazivanje" className={`${buttonClass("primary")} px-5! py-3!`}>
            Zakaži termin
          </Link>
        </nav>

        <button
          type="button"
          className="flex items-center gap-3 py-2 text-[0.6875rem] font-semibold tracking-[0.25em] uppercase lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? "Zatvori" : "Meni"}
          <span aria-hidden="true" className="relative block h-2.5 w-5">
            <span className={`absolute left-0 h-px w-full bg-current transition-transform duration-500 ease-premium ${open ? "top-1/2 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 h-px w-full bg-current transition-transform duration-500 ease-premium ${open ? "top-1/2 -rotate-45" : "bottom-0"}`} />
          </span>
        </button>
      </div>

      {/* Mobile menu: full-height panel under the header bar */}
      {open && (
        <nav
          id="mobile-menu"
          aria-label="Glavni meni"
          className="absolute inset-x-0 top-full flex h-[calc(100dvh-4.5rem)] flex-col overflow-y-auto border-t border-foreground/10 bg-background px-6 pt-6 pb-10 motion-safe:animate-hero-fade lg:hidden"
        >
          <ul className="flex flex-col">
            {siteConfig.nav.map((item, i) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className="flex items-baseline gap-5 border-b border-foreground/10 py-5"
                  >
                    <span className={`text-[0.6875rem] font-semibold tracking-[0.3em] ${active ? "text-accent-text" : "text-foreground/40"}`}>
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span className={`font-heading text-2xl font-extrabold uppercase ${active ? "" : "text-foreground/85"}`}>
                      {item.label}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/zakazivanje"
            onClick={() => setOpen(false)}
            className={`${buttonClass("primary")} mt-10 w-full`}
          >
            Zakaži termin
          </Link>
          <p className="mt-auto pt-10 text-[0.6875rem] font-semibold tracking-[0.4em] text-foreground/50 uppercase">
            Novi Beograd · Serbia
          </p>
        </nav>
      )}
    </header>
  );
}
