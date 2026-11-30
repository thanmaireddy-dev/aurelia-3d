import Link from "next/link";

export function Wordmark({ className = "text-2xl" }: { className?: string }) {
  return (
    <Link href="/#home" aria-label="AURELIA, home" className={`font-serif tracking-[0.22em] text-champagne ${className}`}>
      AURELIA
    </Link>
  );
}
