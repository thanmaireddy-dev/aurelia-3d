import { Gem } from "@/components/drawings/gem";

export function About() {
  return (
    <section id="about" aria-labelledby="about-title" className="section-space overflow-hidden bg-beige">
      <div className="shell grid items-center gap-14 lg:grid-cols-12">
        <div className="relative -ml-[30%] w-[85%] sm:w-[65%] lg:col-span-5 lg:-ml-[45%] lg:w-[135%]">
          <svg
            viewBox="-105 -105 210 210"
            role="img"
            aria-label="Plan of a round emerald seen from above, showing its facets"
            className="w-full"
          >
            <Gem x={0} y={0} size={100} stone="emerald" tilt={90} />
          </svg>
        </div>
        <div className="lg:col-span-7">
          <h2 id="about-title" className="heading-xl">
            A jewel is a small piece of architecture for light
          </h2>
          <div className="mt-10 grid gap-8 text-lg sm:grid-cols-2">
            <p>
              Aurelia was imagined where two disciplines meet: the patience of the jeweller&apos;s bench, and the precision
              of modern design. Every piece begins with proportion, long before there is gold.
            </p>
            <p>
              We favour lasting forms over seasonal ones, and materials that grow more personal with wear. Nothing is added
              to impress. Everything that remains is there to be noticed slowly.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
