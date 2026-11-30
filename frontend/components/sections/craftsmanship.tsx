import { SolitaireStage, type Stage } from "@/components/drawings/solitaire-stages";

const STEPS: readonly { stage: Stage; title: string; text: string }[] = [
  { stage: 1, title: "Proportion", text: "Centre lines first. The stone's width sets the height, and the height sets the band." },
  { stage: 2, title: "Form", text: "The outline becomes a structure: claws, gallery and shank, drawn to meet without a seam." },
  { stage: 3, title: "Metal", text: "Gold takes over from the pencil. Edges soften and the surface learns to hold a reflection." },
  { stage: 4, title: "Light", text: "The stone is set last. Four claws close over the girdle, and the ring wakes up." },
];

export function Craftsmanship() {
  return (
    <section id="craftsmanship" aria-labelledby="craft-title" className="section-space bg-burgundy text-ivory">
      <div className="shell">
        <h2 id="craft-title" className="heading-xl max-w-4xl">
          From a pencil line to the first <span className="italic text-champagne">flash of light</span>
        </h2>
        <ol className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4">
          {STEPS.map(({ stage, title, text }) => (
            <li key={stage}>
              <div className="mx-auto h-72 text-champagne lg:h-80">
                <SolitaireStage stage={stage} />
              </div>
              <h3 className="mt-6 text-3xl">
                {stage}. {title}
              </h3>
              <p className="mt-3 max-w-sm text-beige">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
