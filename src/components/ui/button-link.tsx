import Link from "next/link";
import type { ReactNode } from "react";

type Variant = "primary" | "outline";

const styles: Record<Variant, string> = {
  primary: "bg-accent text-white border-accent hover:bg-white hover:text-graphite hover:border-white",
  outline: "bg-transparent text-foreground border-foreground/60 hover:bg-foreground hover:text-graphite hover:border-foreground",
};

export const buttonClass = (variant: Variant = "primary") =>
  `inline-flex items-center justify-center gap-2 border px-7 py-4 text-xs font-bold tracking-[0.2em] uppercase transition-colors duration-300 ease-premium ${styles[variant]}`;

export function ButtonLink({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: Variant;
}) {
  const external = href.startsWith("http");
  return (
    <Link
      href={href}
      className={buttonClass(variant)}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {children}
    </Link>
  );
}
