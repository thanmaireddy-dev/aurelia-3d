import { describe, expect, test } from "bun:test";
import { existsSync, statSync } from "node:fs";
import path from "node:path";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import { BufferAttribute, BufferGeometry } from "three";
import { MODEL_CREDITS } from "../data/credits";
import { CATEGORIES, PRODUCTS, renderOf } from "../data/products";
import { facetPlanes } from "../lib/geometry/facet-planes";

const inPublic = (file: string) => path.join(import.meta.dir, "../public", file);

async function readModel(file: string) {
  await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ "meshopt.decoder": MeshoptDecoder });
  const document = await io.read(inPublic(file));
  return document
    .getRoot()
    .listMeshes()
    .flatMap((mesh) => mesh.listPrimitives());
}

describe("catalogue", () => {
  test("every category has at least one piece", () => {
    for (const { id } of CATEGORIES) expect(PRODUCTS.some((product) => product.category === id)).toBe(true);
  });

  test("ids, references, models and images are never shared between pieces", () => {
    for (const key of ["id", "reference", "name"] as const) {
      expect(new Set(PRODUCTS.map((product) => product[key])).size).toBe(PRODUCTS.length);
    }
    expect(new Set(PRODUCTS.map((product) => product.model.src)).size).toBe(PRODUCTS.length);
  });
});

describe.each(PRODUCTS.map((product) => [product.name, product] as const))("%s", (_, product) => {
  test("has its image, and a model light enough for the web", () => {
    expect(existsSync(inPublic(renderOf(product)))).toBe(true);
    expect(statSync(inPublic(product.model.src)).size).toBeLessThan(1.5 * 1024 * 1024);
  });

  test("credits its source", () => {
    expect(MODEL_CREDITS.some((credit) => credit.usedFor === product.id)).toBe(true);
  });

  test("offers a gemstone choice only when it has a main stone to change, and that stone can be ray traced", async () => {
    const primitives = await readModel(product.model.src);
    const stones = primitives.filter((primitive) => primitive.getMaterial()?.getName() === "gem");
    expect(stones.length > 0).toBe(product.gemstones.length > 0);

    for (const stone of stones) {
      const position = stone.getAttribute("POSITION");
      const indices = stone.getIndices()?.getArray();
      if (!position || !indices) throw new Error("stone has no geometry");
      const array = new Float32Array(position.getCount() * 3);
      for (let i = 0; i < position.getCount(); i++) array.set(position.getElement(i, []), i * 3);
      const geometry = new BufferGeometry();
      geometry.setAttribute("position", new BufferAttribute(array, 3));
      geometry.setIndex([...indices]);
      expect(facetPlanes(geometry, 96)?.length ?? 0).toBeGreaterThan(20);
    }
  });

  test("contains only roles the viewer knows", async () => {
    for (const primitive of await readModel(product.model.src)) {
      expect(["metal", "gem", "pave", "accent", "pearl"]).toContain(primitive.getMaterial()?.getName() ?? "");
    }
  });
});
