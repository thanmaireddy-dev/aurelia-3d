import { type BufferGeometry, Vector3, Vector4 } from "three";

/** Share of the surface that must lie on the convex hull for a stone to be ray traced. */
const MIN_OUTER_AREA = 0.97;

/**
 * Reduces a convex stone to its distinct facet planes, stored as (normal, offset).
 * A point is inside the stone when dot(normal, point) <= offset for every plane.
 *
 * Returns null when the mesh is not convex, so callers never ray trace the wrong shape.
 */
export function facetPlanes(geometry: BufferGeometry, maxPlanes: number): Vector4[] | null {
  const position = geometry.getAttribute("position");
  const index = geometry.getIndex();
  const count = index ? index.count : position.count;
  geometry.computeBoundingSphere();
  const radius = geometry.boundingSphere?.radius ?? 1;

  const [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  const [ab, ac, normal] = [new Vector3(), new Vector3(), new Vector3()];
  const planes: { normal: Vector3; offset: number; area: number }[] = [];

  for (let i = 0; i < count; i += 3) {
    const at = (k: number) => (index ? index.getX(i + k) : i + k);
    a.fromBufferAttribute(position, at(0));
    b.fromBufferAttribute(position, at(1));
    c.fromBufferAttribute(position, at(2));
    normal.crossVectors(ab.subVectors(b, a), ac.subVectors(c, a));
    const area = normal.length();
    if (area < radius * radius * 1e-7) continue;
    normal.divideScalar(area);
    const offset = normal.dot(a);
    const same = planes.find((p) => p.normal.dot(normal) > 0.9995 && Math.abs(p.offset - offset) < radius * 0.006);
    if (same) same.area += area;
    else planes.push({ normal: normal.clone(), offset, area });
  }

  const tolerance = radius * 0.06; // allows for softly rounded facet edges
  const isOuter = (plane: (typeof planes)[number]) => {
    for (let i = 0; i < position.count; i++) {
      if (plane.normal.dot(a.fromBufferAttribute(position, i)) > plane.offset + tolerance) return false;
    }
    return true;
  };
  const outer = planes.filter(isOuter);

  // Real exports contain a few inverted slivers. Those can be dropped; a concave stone cannot.
  const areaOf = (list: typeof planes) => list.reduce((sum, plane) => sum + plane.area, 0);
  if (outer.length < 4 || areaOf(outer) < areaOf(planes) * MIN_OUTER_AREA) return null;

  // Tiny girdle slivers matter least, so they are the first to go.
  return outer
    .sort((p, q) => q.area - p.area)
    .slice(0, maxPlanes)
    .map((p) => new Vector4(p.normal.x, p.normal.y, p.normal.z, p.offset));
}
