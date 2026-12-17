/**
 * Site-wide settings and business facts.
 *
 * Values marked `isExample: true` are PLACEHOLDERS chosen for the preview.
 * They are shown on the site with a "PRIMER" badge and must be replaced with
 * facts confirmed by the owner before going live (PROJECT_SPECIFICATION.md §1).
 */
export const siteConfig = {
  name: "APEX Fitness",
  // Taken from the Instagram bio (confirmed).
  description:
    "Pomažemo ti da skineš stomak i dobiješ mišiće za samo 45 minuta treninga, bez ludih dijeta. APEX Fitness, Novi Beograd.",
  locale: "sr-Latn",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",

  // Shows the "sajt u izradi" bar on every page. Turn off before launch.
  showDevNotice: true,

  nav: [
    { href: "/", label: "Početna" },
    { href: "/treninzi", label: "Treninzi" },
    { href: "/o-nama", label: "O nama" },
    { href: "/tim", label: "Tim" },
    { href: "/galerija", label: "Galerija" },
    { href: "/kontakt", label: "Kontakt" },
  ],

  social: {
    instagram: "https://www.instagram.com/apex.fitness.nbg/",
    instagramHandle: "@apex.fitness.nbg",
    threads: "https://www.threads.net/@apex.fitness.nbg",
  },

  // TODO: potvrditi sa vlasnikom. Every value below is an EXAMPLE.
  contact: {
    isExample: true,
    address: "Primer ulica 1, Novi Beograd",
    phone: "+381 60 000 0000",
    phoneHref: "tel:+381600000000",
    email: "info@primer-apex.rs",
  },
} as const;

export type SiteConfig = typeof siteConfig;
