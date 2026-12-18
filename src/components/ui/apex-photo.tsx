import Image from "next/image";
import type { ApexImage } from "@/config/images";

/**
 * A real APEX photo filling its (relative, sized) parent, with the shared cinematic grade,
 * the image's own focus point for cropping, and an optional slow zoom when a parent `.group` is hovered.
 */
export function ApexPhoto({
  image,
  sizes,
  alt = image.alt,
  zoom = false,
  eager = false,
  className = "",
}: {
  image: ApexImage;
  sizes: string;
  /** Pass "" for decorative use. Defaults to the inventory alt text. */
  alt?: string;
  zoom?: boolean;
  eager?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={image.src}
      alt={alt}
      fill
      sizes={sizes}
      {...(eager ? { loading: "eager" as const, fetchPriority: "high" as const } : {})}
      style={{ objectPosition: image.focus ?? "50% 50%" }}
      className={`photo-grade object-cover ${zoom ? "group-hover:scale-[1.05]" : ""} ${className}`}
    />
  );
}
