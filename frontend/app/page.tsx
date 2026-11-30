import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { About } from "@/components/sections/about";
import { Collections } from "@/components/sections/collections";
import { Contact } from "@/components/sections/contact";
import { Craftsmanship } from "@/components/sections/craftsmanship";
import { Hero } from "@/components/sections/hero";

export default function HomePage() {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 bg-ivory px-5 py-3 text-plum focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="outline-none">
        <Hero />
        <Collections />
        <About />
        <Craftsmanship />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
