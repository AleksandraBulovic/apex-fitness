/**
 * Achievement card, drawn in the browser on a canvas: 1080 × 1920 (9:16, Instagram Story).
 * No server, no upload: the image never leaves the device unless the user shares it,
 * and nothing personal goes into a URL. The file name contains no name either.
 */
import { brandImages, gymImages, type ApexImage } from "@/config/images";
import { formatDateShort } from "@/lib/booking/time";
import { CHALLENGE, type Milestone } from "./challenge";

export const CARD_WIDTH = 1080;
export const CARD_HEIGHT = 1920;

export type CardData = {
  /** First name only. Empty for the public sample. */
  firstName: string;
  milestone: Milestone;
  /** Date the milestone was reached ("YYYY-MM-DD"), shown small at the bottom. */
  reachedOn?: string;
  /** Public sample card: shows "PRIMER" and a placeholder name. */
  sample?: boolean;
};

// One real APEX photo per milestone, so every card in the series looks different.
const PHOTO: Record<Milestone, ApexImage> = {
  5: gymImages.kettlebellDetail,
  10: gymImages.medicineBall,
  20: gymImages.plate1,
  30: gymImages.rings,
  45: gymImages.back,
};

const GRAPHITE = "#171816";
const CHALK = "#f5f5f4";
const RED = "#c81e29";

export const cardFileName = (m: Milestone) => `apex-45-${m}-treninga.png`;

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Slika se nije učitala: ${src}`));
    img.src = src;
  });
}

/** Draw an image like CSS object-fit: cover, honouring the photo's focus point. */
function drawCover(ctx: CanvasRenderingContext2D, img: HTMLImageElement, focus = "50% 50%") {
  const [fx, fy] = focus.split(" ").map((v) => parseFloat(v) / 100);
  const scale = Math.max(CARD_WIDTH / img.width, CARD_HEIGHT / img.height);
  const w = img.width * scale;
  const h = img.height * scale;
  ctx.drawImage(img, (CARD_WIDTH - w) * fx, (CARD_HEIGHT - h) * fy, w, h);
}

function fontFamily(cssVar: string, fallback: string) {
  const value = getComputedStyle(document.documentElement).getPropertyValue(cssVar).trim();
  return value || fallback;
}

/** Text with letter spacing where the browser supports it (Chrome, Safari 17+, Firefox 115+). */
function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  const c = ctx as CanvasRenderingContext2D & { letterSpacing?: string };
  if ("letterSpacing" in c) {
    c.letterSpacing = `${spacing}px`;
    ctx.fillText(text, x, y);
    c.letterSpacing = "0px";
  } else {
    ctx.fillText(text, x, y);
  }
}

export async function renderAchievementCard(data: CardData): Promise<Blob> {
  const heading = fontFamily("--font-archivo", "Arial Black, sans-serif");
  const body = fontFamily("--font-manrope", "Helvetica, Arial, sans-serif");
  await Promise.all([
    document.fonts.load(`800 100px ${heading}`),
    document.fonts.load(`300 100px ${heading}`),
    document.fonts.load(`600 30px ${body}`),
  ]).catch(() => undefined);

  const photo = PHOTO[data.milestone];
  const [img, logo] = await Promise.all([loadImage(photo.src), loadImage(brandImages.logo.src)]);

  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas nije podržan.");
  const c = ctx as CanvasRenderingContext2D & { fontStretch?: string };
  const M = 88; // outer margin

  // Photo with the site's cinematic grade (ctx.filter is ignored where unsupported: still fine).
  ctx.fillStyle = GRAPHITE;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  ctx.filter = "saturate(0.8) contrast(1.06) brightness(0.82)";
  drawCover(ctx, img, photo.focus);
  ctx.filter = "none";

  // Graphite fades: light at the top for the logo, heavy at the bottom for the type.
  const top = ctx.createLinearGradient(0, 0, 0, 520);
  top.addColorStop(0, "rgba(23,24,22,0.85)");
  top.addColorStop(1, "rgba(23,24,22,0)");
  ctx.fillStyle = top;
  ctx.fillRect(0, 0, CARD_WIDTH, 520);
  const bottom = ctx.createLinearGradient(0, CARD_HEIGHT * 0.36, 0, CARD_HEIGHT);
  bottom.addColorStop(0, "rgba(23,24,22,0)");
  bottom.addColorStop(0.42, "rgba(23,24,22,0.86)");
  bottom.addColorStop(1, "rgba(23,24,22,1)");
  ctx.fillStyle = bottom;
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);

  // Top row: logo left, challenge name right.
  const logoW = 250;
  ctx.drawImage(logo, M, 104, logoW, (logo.height / logo.width) * logoW);
  ctx.fillStyle = CHALK;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "right";
  ctx.font = `600 26px ${body}`;
  spaced(ctx, `${CHALLENGE.name} · IZAZOV`, CARD_WIDTH - M, 150, 9);
  ctx.textAlign = "left";

  if (data.sample) {
    ctx.fillStyle = RED;
    ctx.fillRect(CARD_WIDTH - M - 170, 196, 170, 56);
    ctx.fillStyle = CHALK;
    ctx.font = `700 24px ${body}`;
    ctx.textAlign = "center";
    spaced(ctx, "PRIMER", CARD_WIDTH - M - 85, 233, 6);
    ctx.textAlign = "left";
  }

  // Eyebrow with red hairline.
  let y = 1010;
  ctx.fillStyle = RED;
  ctx.fillRect(M, y - 10, 64, 3);
  ctx.fillStyle = "rgba(245,245,244,0.75)";
  ctx.font = `600 26px ${body}`;
  spaced(ctx, "DOSTIGNUĆE OTKLJUČANO", M + 92, y, 9);

  // Big number + label.
  y = 1340;
  ctx.fillStyle = CHALK;
  c.fontStretch = "expanded";
  ctx.font = `800 360px ${heading}`;
  ctx.fillText(String(data.milestone), M - 14, y);
  const numW = ctx.measureText(String(data.milestone)).width;
  ctx.font = `800 64px ${heading}`;
  ctx.fillText("TRENINGA", M + numW + 22, y - 82);
  ctx.font = `300 64px ${heading}`;
  ctx.fillStyle = "rgba(245,245,244,0.8)";
  ctx.fillText(`ZA ${CHALLENGE.days} DANA`, M + numW + 22, y - 6);
  c.fontStretch = "normal";

  // Personal line.
  y = 1480;
  const name = data.sample ? "Tvoje ime" : data.firstName;
  ctx.fillStyle = CHALK;
  ctx.font = `300 66px ${body}`;
  ctx.fillText(name ? `Bravo, ${name}.` : "Bravo.", M, y);

  // Milestone track: 45 steps, nodes at each milestone.
  y = 1640;
  const x0 = M;
  const x1 = CARD_WIDTH - M;
  const at = (n: number) => x0 + ((x1 - x0) * n) / CHALLENGE.days;
  ctx.fillStyle = "rgba(245,245,244,0.2)";
  ctx.fillRect(x0, y - 1, x1 - x0, 2);
  ctx.fillStyle = CHALK;
  ctx.fillRect(x0, y - 2, at(data.milestone) - x0, 4);
  ctx.font = `600 24px ${body}`;
  ctx.textAlign = "center";
  for (const m of CHALLENGE.milestones) {
    const x = at(m);
    const done = m <= data.milestone;
    const current = m === data.milestone;
    ctx.fillStyle = current ? RED : done ? CHALK : GRAPHITE;
    ctx.strokeStyle = done ? (current ? RED : CHALK) : "rgba(245,245,244,0.45)";
    ctx.lineWidth = 3;
    const s = current ? 30 : 20;
    ctx.fillRect(x - s / 2, y - s / 2, s, s);
    ctx.strokeRect(x - s / 2, y - s / 2, s, s);
    ctx.fillStyle = done ? CHALK : "rgba(245,245,244,0.45)";
    const tx = m === CHALLENGE.days ? Math.min(x, x1 - 16) : x;
    ctx.fillText(String(m), tx, y + 66);
  }
  ctx.textAlign = "left";

  // Footer.
  y = CARD_HEIGHT - 110;
  ctx.fillStyle = "rgba(245,245,244,0.2)";
  ctx.fillRect(M, y - 60, CARD_WIDTH - 2 * M, 1);
  ctx.fillStyle = "rgba(245,245,244,0.7)";
  ctx.font = `600 24px ${body}`;
  spaced(ctx, "NOVI BEOGRAD · SERBIA", M, y, 8);
  ctx.textAlign = "right";
  spaced(ctx, data.reachedOn ? formatDateShort(data.reachedOn).toUpperCase() : "@APEX.FITNESS.NBG", CARD_WIDTH - M, y, 6);
  ctx.textAlign = "left";

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Kartica nije napravljena."))), "image/png"),
  );
}
