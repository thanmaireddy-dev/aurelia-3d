import Link from "next/link";
import { Wordmark } from "@/components/ui/wordmark";
import { CATEGORIES } from "@/data/products";
import { NAV_LINKS } from "@/data/site";

const linkStyle = "inline-flex min-h-10 items-center decoration-gold underline-offset-4 hover:underline";

export function Footer() {
  return (
    <footer className="bg-plum text-beige">
      <div className="shell grid gap-12 py-20 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.4fr]">
        <div>
          <Wordmark className="text-4xl" />
          <p className="mt-5 max-w-xs">Contemporary jewellery, presented from every angle.</p>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-xl text-ivory">Explore</h2>
          <ul className="mt-3">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkStyle}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Collections">
          <h2 className="text-xl text-ivory">Collections</h2>
          <ul className="mt-3">
            {CATEGORIES.map((category) => (
              <li key={category.id}>
                <Link href={`/?category=${category.id}#collections`} className={linkStyle}>
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2 className="text-xl text-ivory">Enquiries</h2>
          <p className="mt-4">atelier@aurelia.example</p>
          <p className="mt-2 text-sm">A placeholder address. Please write to us through the contact form.</p>
        </div>
      </div>
      <div className="shell border-t border-ivory/15 py-6 text-sm">
        <p>
          © {new Date().getFullYear()} AURELIA. A fictional jewellery house created as a design and engineering project.{" "}
          <Link href="/credits" className="underline underline-offset-4">
            Model credits
          </Link>
        </p>
      </div>
    </footer>
  );
}
