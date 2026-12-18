import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "outline" | "light" | "text";

const boxed = "border px-7 py-4";

const styles: Record<Variant, string> = {
  primary: `${boxed} bg-accent text-white border-accent hover:bg-white hover:text-graphite hover:border-white`,
  outline: `${boxed} bg-transparent text-foreground border-foreground/60 hover:bg-foreground hover:text-graphite hover:border-foreground`,
  // Quiet, editorial: chalk block that turns into an outline on hover. For use over photos.
  light: `${boxed} bg-foreground text-graphite border-foreground hover:bg-transparent hover:text-foreground`,
  // Text link with a hairline that draws to full width on hover.
  text: "relative py-4 text-foreground after:absolute after:inset-x-0 after:bottom-2.5 after:h-px after:origin-left after:scale-x-[0.3] after:bg-foreground after:transition-transform after:duration-700 after:ease-premium hover:after:scale-x-100",
};

export const buttonClass = (variant: Variant = "primary") =>
  `group inline-flex items-center justify-center gap-2 text-xs font-bold tracking-[0.2em] uppercase transition-colors duration-300 ease-premium ${styles[variant]}`;

export function ButtonLink({
  href,
  children,
  variant = "primary",
  arrow = false,
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
  /** Adds a small arrow that slides right on hover. */
  arrow?: boolean;
}) {
  const external = href.startsWith("http");
  return (
    <Link
      href={href}
      className={buttonClass(variant)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
      {arrow && (
        <span
          aria-hidden="true"
          className="ml-2 inline-block transition-transform duration-500 ease-premium group-hover:translate-x-1.5"
        >
          →
        </span>
      )}
    </Link>
  );
}
