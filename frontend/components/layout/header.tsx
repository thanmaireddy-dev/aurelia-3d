import Link from "next/link";
import { Wordmark } from "@/components/ui/wordmark";
import { NAV_LINKS } from "@/data/site";
import { MobileMenu } from "./mobile-menu";

export function Header() {
  return (
    <header className="sticky top-0 z-40 bg-plum text-ivory">
      <div className="shell flex h-18 items-center justify-between">
        <Wordmark />
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex gap-10 text-[0.95rem]">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="inline-flex min-h-11 items-center decoration-gold underline-offset-8 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <MobileMenu />
      </div>
    </header>
  );
}
