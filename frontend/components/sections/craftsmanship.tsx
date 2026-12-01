import Image from "next/image";

/** Every image is the same 3D model of the Reverie Ring, rendered at a different stage. */
const STEPS = [
  { image: "lines", title: "Proportion", text: "Lines first. The stone's width sets the halo, and the halo sets the sweep of the shoulders." },
  { image: "clay", title: "Form", text: "The drawing becomes a volume. Every curve is judged in plain light, with nothing shining to hide behind." },
  { image: "metal", title: "Metal", text: "Gold arrives and the surface learns to hold a reflection. The seats stand open, waiting." },
  { image: "finished", title: "Light", text: "The stones are set last. Four claws close over the centre, and the ring wakes up." },
] as const;

export function Craftsmanship() {
  return (
    <section id="craftsmanship" aria-labelledby="craft-title" className="section-space bg-plum text-ivory">
      <div className="shell">
        <h2 id="craft-title" className="heading-xl max-w-4xl">
          From a single line to the first <span className="italic text-champagne">flash of light</span>
        </h2>
        <ol className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
          {STEPS.map(({ image, title, text }, index) => (
            <li key={image}>
              <Image
                src={`/renders/craft-${image}.webp`}
                alt=""
                width={640}
                height={711}
                sizes="(min-width: 64rem) 23vw, (min-width: 40rem) 46vw, 92vw"
                className="mx-auto w-full max-w-80"
              />
              <h3 className="mt-4 text-3xl">
                {index + 1}. {title}
              </h3>
              <p className="mt-3 max-w-sm text-beige">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
