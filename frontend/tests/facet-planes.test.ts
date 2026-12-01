import { describe, expect, test } from "bun:test";
import { BoxGeometry, BufferAttribute, BufferGeometry, TorusGeometry } from "three";
import { facetPlanes } from "../lib/geometry/facet-planes";

describe("facetPlanes", () => {
  test("merges triangles that share a plane", () => {
    expect(facetPlanes(new BoxGeometry(2, 2, 2), 96)).toHaveLength(6);
  });

  test("rejects a concave shape", () => {
    expect(facetPlanes(new TorusGeometry(2, 0.5, 8, 16), 96)).toBeNull();
  });

  test("tolerates a stray inverted sliver", () => {
    const box = new BoxGeometry(2, 2, 2).toNonIndexed();
    const positions = [...box.getAttribute("position").array, -1, 1, 0, 1, 1, 0, 1, 1, 0.01];
    const flipped = new BufferGeometry();
    flipped.setAttribute("position", new BufferAttribute(new Float32Array(positions), 3));
    expect(facetPlanes(flipped, 96)).toHaveLength(6);
  });

  test("never exceeds the uniform budget", () => {
    expect(facetPlanes(new BoxGeometry(2, 2, 2), 4)).toHaveLength(4);
  });
});
