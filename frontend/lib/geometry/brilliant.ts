export type Vec3 = readonly [x: number, y: number, z: number];
export type Outline = "round" | "pear";

/** Proportions of a round brilliant, as fractions of the girdle radius (radius = 1, y is up). */
const TABLE_RADIUS = 0.56;
const STAR_RADIUS = 0.79;
const CROWN_HEIGHT = 0.32;
const STAR_HEIGHT = 0.18;
const PAVILION_DEPTH = 0.86;
const LOWER_RADIUS = 0.22;

/** Maps a direction on the girdle to the stone's outline. The pear's point faces +z. */
function outlinePoint(angle: number, outline: Outline): [x: number, z: number] {
  const x = Math.sin(angle);
  const z = Math.cos(angle);
  if (outline === "round") return [x, z];
  const taper = Math.max(0, z);
  return [x * 0.86 * (1 - 0.42 * taper ** 1.6), z * (z > 0 ? 1.5 : 0.92)];
}

/**
 * Builds the facets of a brilliant cut as planar-ish polygons wound outwards.
 * Crown: table, 8 stars, 8 bezels, 16 upper girdles. Pavilion: 16 lower girdles, 8 mains.
 */
export function brilliantFacets(outline: Outline = "round"): Vec3[][] {
  const ring = (radius: number, height: number, offset: number): Vec3[] =>
    Array.from({ length: 8 }, (_, i) => {
      const [x, z] = outlinePoint(((i + offset) * Math.PI) / 4, outline);
      return [x * radius, height, z * radius] as const;
    });

  const table = ring(TABLE_RADIUS, CROWN_HEIGHT, 0);
  const star = ring(STAR_RADIUS, STAR_HEIGHT, 0.5);
  const girdleMain = ring(1, 0, 0);
  const girdleHalf = ring(1, 0, 0.5);
  const lower = ring(LOWER_RADIUS, -PAVILION_DEPTH * (1 - LOWER_RADIUS), 0.5);
  const culet: Vec3 = [0, -PAVILION_DEPTH, 0];

  const at = (points: Vec3[], i: number) => points[(i + 8) % 8] as Vec3;
  const facets: Vec3[][] = [table];

  for (let i = 0; i < 8; i++) {
    const starHere = at(star, i);
    const starBefore = at(star, i - 1);
    const mainHere = at(girdleMain, i);
    const mainNext = at(girdleMain, i + 1);
    const half = at(girdleHalf, i);
    const lowerHere = at(lower, i);
    const lowerBefore = at(lower, i - 1);

    facets.push(
      [at(table, i), starHere, at(table, i + 1)],
      [at(table, i), starBefore, mainHere, starHere],
      [starHere, mainHere, half],
      [starHere, half, mainNext],
      [mainHere, lowerHere, half],
      [half, lowerHere, mainNext],
      [mainHere, lowerBefore, culet, lowerHere],
    );
  }
  return facets;
}

/** Newell's method: stable for slightly non-planar polygons. */
export function facetNormal(points: readonly Vec3[]): Vec3 {
  let [nx, ny, nz] = [0, 0, 0];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length] as Vec3;
    nx += (a[1] - b[1]) * (a[2] + b[2]);
    ny += (a[2] - b[2]) * (a[0] + b[0]);
    nz += (a[0] - b[0]) * (a[1] + b[1]);
  });
  const length = Math.hypot(nx, ny, nz) || 1;
  return [nx / length, ny / length, nz / length];
}
