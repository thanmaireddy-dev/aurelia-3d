import { describe, expect, test } from "bun:test";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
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

  test("the published solitaire stone can be ray traced", async () => {
    await MeshoptDecoder.ready;
    const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });
    const document = await io.read(`${import.meta.dir}/../public/models/solitaire.glb`);
    const stones = document
      .getRoot()
      .listMeshes()
      .flatMap((mesh) => mesh.listPrimitives())
      .filter((primitive) => primitive.getMaterial()?.getName() === "gem");
    expect(stones).toHaveLength(1);

    const position = stones[0]?.getAttribute("POSITION");
    const indices = stones[0]?.getIndices()?.getArray();
    if (!position || !indices) throw new Error("stone has no geometry");
    const array = new Float32Array(position.getCount() * 3);
    for (let i = 0; i < position.getCount(); i++) array.set(position.getElement(i, []), i * 3);
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(array, 3));
    geometry.setIndex([...indices]);

    const planes = facetPlanes(geometry, 999);
    console.log(`solitaire facets: ${planes?.length}`);
    expect(planes?.length).toBeGreaterThan(50);
  });
});
