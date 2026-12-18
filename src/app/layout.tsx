import type { Metadata } from "next";
import { Archivo, Manrope } from "next/font/google";
import { siteConfig } from "@/config/site";
import { DevNotice } from "@/components/layout/dev-notice";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import "./globals.css";

// Headings: variable font with a width axis, so it can be set extra wide (font-stretch: 125%).
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

// Body text: variable font, all weights included.
const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfig.name} | Novi Beograd`,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  // While the preview still contains example data, keep it out of search engines.
  ...(siteConfig.showDevNotice ? { robots: { index: false, follow: false } } : {}),
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={siteConfig.locale}
      className={`${archivo.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#sadrzaj"
          className="sr-only z-[100] bg-foreground px-5 py-3 text-xs font-bold tracking-[0.2em] text-graphite uppercase focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Preskoči na sadržaj
        </a>
        {siteConfig.showDevNotice && <DevNotice />}
        <SiteHeader />
        <main id="sadrzaj" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
