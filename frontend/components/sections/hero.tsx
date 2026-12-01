import type { CSSProperties } from "react";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button-link";
import { HeroViewer } from "@/components/viewer/hero-viewer";
import { PRODUCTS } from "@/data/products";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export function Hero() {
  const featured = PRODUCTS[0];
  if (!featured) return null;

  return (
    <section
      id="home"
      className="overflow-hidden bg-[radial-gradient(circle_at_70%_48%,#7d3a54,var(--color-burgundy)_34%,var(--color-plum)_70%)] text-ivory"
    >
      <div className="shell relative grid min-h-[calc(100svh-4.5rem)] content-center items-center gap-y-6 py-8 lg:grid-cols-12">
        <div className="enter-settle order-first mx-auto h-[min(48svh,24rem)] w-full lg:order-none lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:h-[min(80svh,50rem)]">
          <HeroViewer product={featured} />
        </div>
        <div className="pointer-events-none relative z-10 lg:col-span-6 lg:col-start-1 lg:row-start-1 [&_a]:pointer-events-auto">
          <h1 className="enter-rise text-[clamp(3.5rem,8.6vw,8.75rem)] leading-[0.88]" style={delay(100)}>
            Beauty,
            <br />
            captured
            <br />
            <span className="italic text-champagne lg:ml-[0.7em]">in form</span>
          </h1>
          <p className="enter-rise mt-7 max-w-sm text-lg text-beige lg:mt-9" style={delay(300)}>
            Fine jewellery to turn, examine and fall for, in a showroom shaped around every facet.
          </p>
          <div className="enter-rise mt-7 flex flex-wrap items-center gap-x-8 gap-y-3" style={delay(450)}>
            <ButtonLink href="/#collections">Explore Collection</ButtonLink>
            <ButtonLink href="/#about" variant="quiet">
              The house of Aurelia
            </ButtonLink>
          </div>
          <p className="enter-rise mt-8 text-sm text-beige" style={delay(600)}>
            Shown:{" "}
            <Link href={`/collections/${featured.id}`} className="underline decoration-gold underline-offset-4">
              {featured.name}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
