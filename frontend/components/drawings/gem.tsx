import { brilliantFacets, facetNormal, type Outline, type Vec3 } from "@/lib/geometry/brilliant";
import type { Gemstone } from "@/types/product";

/** Dark, mid and light tones per stone. */
const TONES: Record<Gemstone, readonly [string, string, string]> = {
  emerald: ["#06382a", "#1a7a58", "#a9dcc0"],
  ruby: ["#560a20", "#a81e43", "#f0aab4"],
  sapphire: ["#10204f", "#2d4f9c", "#b1c8ee"],
  diamond: ["#9c9097", "#ddd3d0", "#fffdf8"],
};

const FACETS: Record<Outline, Vec3[][]> = { round: brilliantFacets("round"), pear: brilliantFacets("pear") };

const LIGHT: Vec3 = [-0.45, 0.62, 0.64];

interface GemProps {
  x: number;
  y: number;
  size: number;
  stone?: Gemstone;
  outline?: Outline;
  /** Degrees the crown tips towards the viewer: 0 is side-on, 90 looks straight down at the table. */
  tilt?: number;
  rotate?: number;
  /** Line work only, for construction drawings. */
  lineOnly?: boolean;
}

/** Projects the real facet geometry to 2D, hides back faces and shades what remains. */
export function Gem({ x, y, size, stone = "diamond", outline = "round", tilt = 90, rotate = 0, lineOnly }: GemProps) {
  const angle = (tilt * Math.PI) / 180;
  const [sin, cos] = [Math.sin(angle), Math.cos(angle)];
  const turn = ([px, py, pz]: Vec3): Vec3 => [px, py * cos - pz * sin, py * sin + pz * cos];
  const [dark, mid, light] = TONES[stone];

  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      {FACETS[outline].map((facet, index) => {
        const turned = facet.map(turn);
        const normal = facetNormal(turned);
        if (normal[2] <= 0.01) return null;

        const diffuse = Math.max(0, normal[0] * LIGHT[0] + normal[1] * LIGHT[1] + normal[2] * LIGHT[2]);
        // Alternating facets catch internal reflections, which is what makes a cut stone sparkle.
        const flash = ((index * 7) % 5) / 5;
        const tone = diffuse * 0.6 + flash * 0.4;
        const fill =
          tone > 0.5
            ? `color-mix(in oklab, ${light} ${Math.round((tone - 0.5) * 170)}%, ${mid})`
            : `color-mix(in oklab, ${mid} ${Math.round(tone * 200)}%, ${dark})`;
        const points = turned.map((p) => `${(p[0] * size).toFixed(1)},${(-p[1] * size).toFixed(1)}`).join(" ");

        return (
          <polygon
            key={index}
            points={points}
            fill={lineOnly ? "none" : fill}
            stroke={lineOnly ? "currentColor" : light}
            strokeOpacity={lineOnly ? 1 : 0.4}
            strokeWidth={lineOnly ? 1 : 0.6}
            strokeLinejoin="round"
          />
        );
      })}
    </g>
  );
}
