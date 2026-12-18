/**
 * Inventory of real APEX Fitness images in /public/images.
 *
 * Rules (PROJECT_SPECIFICATION.md §7):
 * - Only real APEX photos are listed here. No stock photos.
 * - Width and height are the real file dimensions, for next/image.
 * - Alt texts describe what is visible. They do not name people, because
 *   identities and consent are not confirmed yet.
 * - Before/after photos are NOT here: they wait in /assets/pending-consent
 *   (outside /public) until written consent is confirmed.
 */

export type ImageOrientation = "landscape" | "portrait";

export type ApexImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  orientation: ImageOrientation;
  /** CSS object-position: where the subject is, so every crop keeps it in frame. Default "50% 50%". */
  focus?: string;
};

export const brandImages = {
  // Extracted from a small WhatsApp JPEG (602×479). TODO: replace with a vector (SVG) logo.
  logo: {
    src: "/images/brand/apex-logo.png",
    width: 287,
    height: 86,
    alt: "APEX Fitness",
    orientation: "landscape",
  },
  logoOnPlate: {
    src: "/images/brand/apex-logo-teg.jpg",
    width: 1170,
    height: 1288,
    alt: "APEX Fitness logo preko tega u tamnoj teretani",
    orientation: "portrait",
  },
} satisfies Record<string, ApexImage>;

/**
 * Licensed stock photos: decorative only, NOT APEX.
 * Owner decision (2026-12-18): neutral stock images are allowed as backgrounds when they
 * show no recognisable gym interior, branding or person, so they can't be mistaken for
 * the APEX space. Never use stock photos of other gyms.
 */
export const stockImages = {
  // Unsplash License (free for commercial use, no attribution required).
  // Photo: Austin Ban, https://unsplash.com/photos/_cQDpF6n3t0
  chalkHands: {
    src: "/images/stock/ruke-prasina.jpg",
    width: 2400,
    height: 1600,
    alt: "",
    orientation: "landscape",
  },
} satisfies Record<string, ApexImage>;

// TODO: confirm who the person in the training photos is and that they agree to appear on the site.
export const gymImages = {
  space: {
    src: "/images/gym/prostor-sala.jpg",
    width: 1536,
    height: 2048,
    alt: "Sala APEX Fitness sa krugovima, švedskim lestvama i opremom",
    orientation: "portrait",
    focus: "40% 45%",
  },
  kettlebellInGym: {
    src: "/images/gym/trening-kettlebell-sala.jpg",
    width: 1600,
    height: 1066,
    alt: "Vežbač podiže kettlebell u sali",
    orientation: "landscape",
    focus: "55% 45%",
  },
  rings: {
    src: "/images/gym/trening-krugovi.jpg",
    width: 1600,
    height: 1066,
    alt: "Vežbač na gimnastičkim krugovima pored prozora",
    orientation: "landscape",
    focus: "50% 35%",
  },
  kettlebellDetail: {
    src: "/images/gym/detalj-kettlebell.jpg",
    width: 1600,
    height: 1066,
    alt: "Detalj: ruka hvata kettlebell pored šipke",
    orientation: "landscape",
    focus: "55% 60%",
  },
  kettlebellLunge: {
    src: "/images/gym/detalj-kettlebell-iskorak.jpg",
    width: 1600,
    height: 1066,
    alt: "Detalj: iskorak sa kettlebellom",
    orientation: "landscape",
    focus: "55% 55%",
  },
  medicineBallBend: {
    src: "/images/gym/trening-medicinka-pregib.jpg",
    width: 1066,
    height: 1600,
    alt: "Vežbač u pretklonu sa medicinkom ispred betonskog zida",
    orientation: "portrait",
    focus: "50% 60%",
  },
  plate1: {
    src: "/images/gym/trening-teg-1.jpg",
    width: 1599,
    height: 1066,
    alt: "Vežbač na podu sa tegom, oko njega konopci i medicinke",
    orientation: "landscape",
    focus: "62% 45%",
  },
  plate2: {
    src: "/images/gym/trening-teg-2.jpg",
    width: 1600,
    height: 1066,
    alt: "Vežbač sa tegom u tamnoj sali",
    orientation: "landscape",
    focus: "55% 40%",
  },
  plate3: {
    src: "/images/gym/trening-teg-3.jpg",
    width: 1600,
    height: 1066,
    alt: "Vežbač drži teg ispred betonskog zida",
    orientation: "landscape",
    focus: "50% 40%",
  },
  back: {
    src: "/images/gym/vezbac-ledja.jpg",
    width: 1600,
    height: 1066,
    alt: "Leđa vežbača sa rukama spojenim iza leđa",
    orientation: "landscape",
    focus: "55% 45%",
  },
  backStanding: {
    src: "/images/gym/vezbac-ledja-uspravno.jpg",
    width: 1066,
    height: 1600,
    alt: "Vežbač stoji leđima okrenut, ispred betonskog zida",
    orientation: "portrait",
    focus: "50% 40%",
  },
  medicineBall: {
    src: "/images/gym/vezbac-medicinka.jpg",
    width: 1066,
    height: 1600,
    alt: "Vežbač drži medicinku ispred betonskog zida",
    orientation: "portrait",
    focus: "50% 40%",
  },
} satisfies Record<string, ApexImage>;
