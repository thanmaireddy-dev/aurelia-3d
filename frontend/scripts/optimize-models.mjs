/**
 * Builds web-ready models from the original downloads in /asset-sources (not committed).
 * Usage: bun run models [name...]
 *
 * - Every material is reduced to a role (metal, gem, pave): the viewer supplies the real materials.
 * - Only metal is simplified. Stones keep every facet, because facets are what make them sparkle.
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS } from "@gltf-transform/extensions";
import { flatten, join, prune, quantize, reorder, simplifyPrimitive, weld, weldPrimitive } from "@gltf-transform/functions";
import { EXTMeshoptCompression } from "@gltf-transform/extensions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCES = path.resolve(ROOT, "../asset-sources");

/** Source material name -> role, plus the share of metal triangles to aim for. */
const MODELS = {
  solitaire: { roles: { Default: "gem", Material_1: "metal" }, ratio: 0.5 },
};

/**
 * CAD exports split vertices at almost every normal, so the simplifier sees only seams and refuses
 * to act. Weld by position alone, simplify, then give every corner back its original CAD normal.
 * Recomputing normals from the simplified mesh instead leaves visible ripples in polished metal.
 */
function simplifyMetal(document, primitive, ratio) {
  const key = (array, i) => `${array[i * 3]},${array[i * 3 + 1]},${array[i * 3 + 2]}`;
  const sourcePositions = primitive.getAttribute("POSITION").getArray();
  const sourceNormals = primitive.getAttribute("NORMAL").getArray();
  const originals = new Map();
  for (let i = 0; i < sourcePositions.length / 3; i++) {
    const normal = [sourceNormals[i * 3], sourceNormals[i * 3 + 1], sourceNormals[i * 3 + 2]];
    const list = originals.get(key(sourcePositions, i));
    if (list) list.push(normal);
    else originals.set(key(sourcePositions, i), [normal]);
  }

  primitive.setAttribute("NORMAL", null);
  weldPrimitive(primitive);
  simplifyPrimitive(primitive, { simplifier: MeshoptSimplifier, ratio, error: 0.0002 });

  const positions = primitive.getAttribute("POSITION").getArray();
  const indices = primitive.getIndices().getArray();
  const outPositions = new Float32Array(indices.length * 3);
  const outNormals = new Float32Array(indices.length * 3);

  for (let t = 0; t < indices.length; t += 3) {
    const [a, b, c] = [0, 1, 2].map((k) => positions.subarray(indices[t + k] * 3, indices[t + k] * 3 + 3));
    const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const face = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (let k = 0; k < 3; k++) {
      const index = indices[t + k];
      // Where several normals meet at a crease, the one closest to this face belongs to it.
      let best = face;
      let score = -Infinity;
      for (const normal of originals.get(key(positions, index)) ?? []) {
        const s = normal[0] * face[0] + normal[1] * face[1] + normal[2] * face[2];
        if (s > score) [best, score] = [normal, s];
      }
      const length = Math.hypot(...best) || 1;
      outPositions.set(positions.subarray(index * 3, index * 3 + 3), (t + k) * 3);
      outNormals.set(best.map((value) => value / length), (t + k) * 3);
    }
  }

  const accessor = (array) => document.createAccessor().setType("VEC3").setArray(array);
  primitive
    .setIndices(null)
    .setAttribute("POSITION", accessor(outPositions))
    .setAttribute("NORMAL", accessor(outNormals));
  weldPrimitive(primitive);
}

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });

const requested = process.argv.slice(2);
for (const name of requested.length ? requested : Object.keys(MODELS)) {
  const spec = MODELS[name];
  if (!spec) throw new Error(`No recipe for "${name}"`);
  const document = await io.read(path.join(SOURCES, `${name}.glb`));
  const root = document.getRoot();

  const roles = new Map();
  for (const role of new Set(Object.values(spec.roles))) roles.set(role, document.createMaterial(role));

  for (const mesh of root.listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      const role = spec.roles[primitive.getMaterial()?.getName()];
      if (!role) throw new Error(`${name}: material "${primitive.getMaterial()?.getName()}" has no role`);
      primitive.setMaterial(roles.get(role));
      for (const semantic of primitive.listSemantics()) {
        if (semantic !== "POSITION" && semantic !== "NORMAL") primitive.setAttribute(semantic, null);
      }
    }
  }

  // No dedup(): role materials differ only by name, so it would merge metal and gem into one.
  await document.transform(prune(), flatten(), join(), weld());

  let before = 0;
  let after = 0;
  for (const mesh of root.listMeshes()) {
    for (const primitive of mesh.listPrimitives()) {
      before += primitive.getIndices().getCount() / 3;
      if (primitive.getMaterial().getName() === "metal") {
        simplifyMetal(document, primitive, spec.ratio);
      }
      after += primitive.getIndices().getCount() / 3;
    }
  }

  await document.transform(
    prune(),
    reorder({ encoder: MeshoptEncoder }),
    quantize({ quantizePosition: 16, quantizeNormal: 12 }),
  );
  document
    .createExtension(EXTMeshoptCompression)
    .setRequired(true)
    .setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.FILTER });

  const found = new Set(root.listMeshes().flatMap((m) => m.listPrimitives().map((p) => p.getMaterial().getName())));
  if (found.size !== roles.size) throw new Error(`${name}: expected roles ${[...roles.keys()]}, got ${[...found]}`);
  const bytes = await io.writeBinary(document);
  await import("node:fs/promises").then((fs) => fs.writeFile(path.join(ROOT, `public/models/${name}.glb`), bytes));
  console.log(`${name}: ${before} -> ${after} triangles, ${(bytes.length / 1024).toFixed(0)} KB`);
}
