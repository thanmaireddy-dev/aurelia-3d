import Image from "next/image";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="overflow-hidden bg-beige">
      <div className="grid lg:grid-cols-12">
        <div className="relative aspect-square bg-[radial-gradient(circle_at_55%_55%,#8a4560,var(--color-burgundy)_55%,var(--color-plum))] lg:col-span-5 lg:aspect-auto lg:min-h-[46rem]">
          <Image
            src="/renders/reverie-study.webp"
            alt="Close view of the Reverie Ring: an emerald held by four claws within a beaded gold halo"
            fill
            sizes="(min-width: 64rem) 42vw, 100vw"
            className="object-cover object-bottom"
          />
        </div>
        <div className="section-space px-5 sm:px-10 lg:col-span-7 lg:px-20">
          <h2 id="about-title" className="heading-xl">
            A jewel is a small piece of architecture for light
          </h2>
          <div className="mt-10 grid max-w-3xl gap-8 text-lg sm:grid-cols-2">
            <p>
              Aurelia was imagined where two disciplines meet: the patience of the jeweller&apos;s bench, and the precision
              of modern design. Every piece begins with proportion, long before there is gold.
            </p>
            <p>
              We favour lasting forms over seasonal ones, and materials that grow more personal with wear. Nothing is added
              to impress. Everything that remains is there to be noticed slowly.
            </p>
          </div>
          <figure className="mt-14 flex max-w-3xl flex-col items-center gap-6 border-t border-ink/20 pt-8 sm:flex-row">
            <Image
              src="/renders/rough-stones.webp"
              alt="A cluster of uncut emerald crystals"
              width={900}
              height={900}
              sizes="14rem"
              className="-my-8 w-56 shrink-0"
            />
            <figcaption className="font-serif text-2xl italic leading-snug">
              Before the facets, there is only colour and patience. Cutting is the art of knowing what to let go.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
