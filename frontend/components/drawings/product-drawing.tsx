import { useId, type ReactNode } from "react";
import { Gem } from "./gem";
import { Band, Wire } from "./metal";
import { SolitaireSetting } from "./solitaire-stages";

/** Evenly spaced points and headings along a hanging curve, used to string links. */
function hangingCurve(spacing: number) {
  const links: { x: number; y: number; angle: number }[] = [];
  const point = (t: number) => ({ x: 200 + Math.sin(t * 1.45) * 132, y: 326 - 290 * Math.abs(t) ** 2.1 });
  let previous = point(-1);
  let travelled = spacing;
  for (let t = -1; t <= 1; t += 0.002) {
    const here = point(t);
    travelled += Math.hypot(here.x - previous.x, here.y - previous.y);
    if (travelled >= spacing) {
      const ahead = point(t + 0.01);
      links.push({ ...here, angle: (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI });
      travelled -= spacing;
    }
    previous = here;
  }
  return links;
}

/** A fine cable chain drawn from each shoulder down to the pendant's bail. */
const PENDANT_CHAIN = "M70 40C88 105 148 150 200 172C252 150 312 105 330 40";

function Solenne() {
  return hangingCurve(21.5).map(({ x, y, angle }, i) => (
    <g key={i} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`}>
      {i % 2 === 0 ? (
        <Wire d="M-15 0A15 9 0 1 1 15 0A15 9 0 1 1 -15 0Z" width={6} />
      ) : (
        <Wire d="M-16 0H16" width={7} />
      )}
    </g>
  ));
}

function Etoile() {
  const stoneId = useId();
  const stones = Array.from({ length: 30 }, (_, i) => {
    const angle = ((i + 0.5) / 30) * Math.PI * 2 + Math.PI / 2;
    const depth = Math.sin(angle);
    return { x: 200 + Math.cos(angle) * 138, y: 205 + depth * 88, size: 11.5 + depth * 2.5, depth };
  }).sort((a, b) => a.depth - b.depth);

  return (
    <>
      {/* One stone, defined once and reused: repeating its facets 30 times would bloat the page. */}
      <defs>
        <g id={stoneId}>
          <Gem x={0} y={0} size={10} stone="diamond" tilt={78} />
        </g>
      </defs>
      <Wire d="M62 205A138 88 0 1 1 338 205A138 88 0 1 1 62 205Z" width={7} />
      {stones.map((stone) => (
        <g key={`${stone.x.toFixed(1)}-${stone.y.toFixed(1)}`}>
          <circle cx={stone.x.toFixed(1)} cy={stone.y.toFixed(1)} r={(stone.size + 2.5).toFixed(1)} fill="#b78f4f" stroke="#6b4821" />
          <use
            href={`#${stoneId}`}
            transform={`translate(${stone.x.toFixed(1)} ${stone.y.toFixed(1)}) scale(${(stone.size / 10).toFixed(2)})`}
          />
        </g>
      ))}
      <circle cx={200} cy={294} r={33} fill="#c9a566" stroke="#6b4821" strokeWidth={1.5} />
      <Gem x={200} y={294} size={28} stone="sapphire" tilt={82} />
    </>
  );
}

function Earring({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <circle cy={112} r={28} fill="#c9a566" stroke="#6b4821" strokeWidth={1.5} />
      <Gem x={0} y={112} size={24} stone="emerald" tilt={82} />
      <Wire d="M-5 147A5 8 0 1 1 5 147A5 8 0 1 1 -5 147Z" width={3.5} />
      <g transform="translate(0 248)">
        <Wire d="M0 -93C9 -58 44 -20 44 12A44 44 0 0 1 -44 12C-44 -20 -9 -58 0 -93Z" width={6} />
      </g>
      <Gem x={0} y={253} size={52} stone="emerald" outline="pear" tilt={90} rotate={180} />
    </g>
  );
}

const DRAWINGS: Record<string, () => ReactNode> = {
  "aurelia-solitaire": () => (
    <>
      <Gem x={200} y={112} size={55} tilt={10} stone="emerald" />
      <SolitaireSetting />
    </>
  ),
  "celeste-ring": () => (
    <>
      <Gem x={133} y={133} size={34} tilt={12} rotate={-28} stone="ruby" />
      <Gem x={267} y={133} size={34} tilt={12} rotate={28} stone="ruby" />
      <Gem x={200} y={106} size={45} tilt={12} stone="ruby" />
      <Band cx={200} cy={250} radius={104} width={12} />
      <Wire d="M190 147C180 137 168 124 164 99M210 147C220 137 232 124 236 99" width={5.5} />
      <Wire d="M146 162C130 160 112 154 103 144M152 157C159 147 164 132 162 120" width={5} />
      <Wire d="M254 162C270 160 288 154 297 144M248 157C241 147 236 132 238 120" width={5} />
    </>
  ),
  "nocturne-pendant": () => (
    <>
      <Wire d={PENDANT_CHAIN} width={3} />
      <Wire d="M191 176A9 14 0 1 1 209 176A9 14 0 1 1 191 176Z" width={5} />
      <Wire d="M200 188C212 222 250 262 250 296A50 50 0 0 1 150 296C150 262 188 222 200 188Z" width={6} />
      <Gem x={200} y={293} size={55} stone="sapphire" outline="pear" tilt={90} rotate={180} />
    </>
  ),
  "seraphine-earrings": () => (
    <>
      <Earring x={128} />
      <Earring x={272} />
    </>
  ),
  "solenne-chain": () => <Solenne />,
  "etoile-bracelet": () => <Etoile />,
};

interface ProductDrawingProps {
  productId: string;
  /** Omit when adjacent text already names the piece. */
  label?: string;
  className?: string;
}

/** Original vector illustration of a piece. Runs on the server and ships no JavaScript. */
export function ProductDrawing({ productId, label, className }: ProductDrawingProps) {
  const draw = DRAWINGS[productId];
  if (!draw) return null;
  return (
    <svg
      viewBox="0 0 400 400"
      className={className}
      {...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
    >
      {draw()}
    </svg>
  );
}
