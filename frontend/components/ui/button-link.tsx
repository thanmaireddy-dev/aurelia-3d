import Link from "next/link";
import type { ReactNode } from "react";

const STYLES = {
  primary: "bg-champagne text-plum hover:bg-ivory px-8",
  quiet: "text-ivory underline decoration-gold decoration-1 underline-offset-8 hover:decoration-2 px-1",
} as const;

interface ButtonLinkProps {
  href: string;
  variant?: keyof typeof STYLES;
  children: ReactNode;
}

export function ButtonLink({ href, variant = "primary", children }: ButtonLinkProps) {
  return (
    <Link
      href={href}
      className={`inline-flex min-h-13 items-center justify-center text-[0.95rem] font-semibold transition-colors duration-300 ${STYLES[variant]}`}
    >
      {children}
    </Link>
  );
}
