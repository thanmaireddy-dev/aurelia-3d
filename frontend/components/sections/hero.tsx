import type { CSSProperties } from "react";
import { ProductDrawing } from "@/components/drawings/product-drawing";
import { ButtonLink } from "@/components/ui/button-link";

const delay = (ms: number) => ({ "--delay": `${ms}ms` }) as CSSProperties;

export function Hero() {
  return (
    <section
      id="home"
      className="overflow-hidden bg-[radial-gradient(circle_at_72%_45%,var(--color-wine),var(--color-burgundy)_32%,var(--color-plum)_68%)] text-ivory"
    >
      <div className="shell relative grid min-h-[calc(100svh-4.5rem)] content-center items-center gap-y-8 py-10 lg:grid-cols-12 lg:py-16">
        <div className="relative z-10 lg:col-span-7 lg:col-start-1 lg:row-start-1">
          <h1 className="enter-rise text-[clamp(3.75rem,9.4vw,9.5rem)] leading-[0.88]" style={delay(100)}>
            Beauty,
            <br />
            captured
            <br />
            <span className="italic text-champagne lg:ml-[0.9em]">in form</span>
          </h1>
          <p className="enter-rise mt-8 max-w-md text-lg text-beige lg:mt-10" style={delay(300)}>
            Fine jewellery to turn, examine and fall for, in a showroom shaped around every facet.
          </p>
          <div className="enter-rise mt-8 flex flex-wrap items-center gap-x-8 gap-y-3" style={delay(450)}>
            <ButtonLink href="/#collections">Explore Collection</ButtonLink>
            <ButtonLink href="/#about" variant="quiet">
              The house of Aurelia
            </ButtonLink>
          </div>
        </div>
        <figure className="order-first mx-auto w-[min(78vw,21rem)] lg:order-none lg:col-span-7 lg:col-start-6 lg:row-start-1 lg:mr-0 lg:w-[min(100%,46rem)]">
          <ProductDrawing
            productId="aurelia-solitaire"
            label="The Aurelia Solitaire, a gold ring set with a round emerald"
            className="enter-settle -my-6 w-full lg:my-0"
          />
        </figure>
      </div>
    </section>
  );
}
