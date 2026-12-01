/**
 * Builds web-ready models from the original downloads in /asset-sources (not committed).
 * Usage: bun run models [name...]
 *
 * Every triangle is sorted into a role, and the viewer supplies the real materials:
 *   metal   polished gold             gem     a main stone, ray traced, follows the gemstone choice
 *   pave    small white stones        accent  small stones that follow the gemstone choice
 *   pearl   pearls
 * Only metal is simplified. Stones keep every facet, because facets are what make them sparkle.
 */
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Document, NodeIO } from "@gltf-transform/core";
import { ALL_EXTENSIONS, EXTMeshoptCompression } from "@gltf-transform/extensions";
import { prune, quantize, reorder, simplifyPrimitive, weldPrimitive } from "@gltf-transform/functions";
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from "meshoptimizer";
import sharp from "sharp";
import { Matrix3, Matrix4, Vector3 } from "three";
import { MODELS } from "./model-recipes.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SOURCES = path.resolve(ROOT, "../asset-sources");

/** Flattens the scene into world-space triangles, each with a material name and a base colour. */
async function readTriangles(document) {
  const textures = new Map();
  const texturePixels = async (texture) => {
    if (!textures.has(texture)) {
      const { data, info } = await sharp(texture.getImage()).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      textures.set(texture, { data, width: info.width, height: info.height });
    }
    return textures.get(texture);
  };

  const triangles = [];
  for (const node of document.getRoot().listNodes()) {
    const mesh = node.getMesh();
    if (!mesh) continue;
    const matrix = new Matrix4().fromArray(node.getWorldMatrix());
    const normalMatrix = new Matrix3().getNormalMatrix(matrix);
    const mirrored = matrix.determinant() < 0;

    for (const primitive of mesh.listPrimitives()) {
      const material = primitive.getMaterial();
      const image = material?.getBaseColorTexture();
      const pixels = image ? await texturePixels(image) : null;
      const position = primitive.getAttribute("POSITION");
      const normal = primitive.getAttribute("NORMAL");
      const uv = primitive.getAttribute("TEXCOORD_0");
      const indices = primitive.getIndices()?.getArray();
      const count = indices ? indices.length : position.getCount();

      const points = [];
      const normals = [];
      for (let i = 0; i < position.getCount(); i++) {
        points.push(new Vector3(...position.getElement(i, [])).applyMatrix4(matrix));
        normals.push(new Vector3(...normal.getElement(i, [])).applyMatrix3(normalMatrix).normalize());
      }

      for (let t = 0; t < count; t += 3) {
        const at = [0, 1, 2].map((k) => (indices ? indices[t + k] : t + k));
        if (mirrored) at.reverse();
        let color = null;
        if (pixels && uv) {
          const [u, v] = [0, 1].map((axis) => at.reduce((sum, i) => sum + uv.getElement(i, [])[axis], 0) / 3);
          const x = Math.min(pixels.width - 1, Math.floor((u - Math.floor(u)) * pixels.width));
          const y = Math.min(pixels.height - 1, Math.floor((v - Math.floor(v)) * pixels.height));
          color = [...pixels.data.subarray((y * pixels.width + x) * 3, (y * pixels.width + x) * 3 + 3)];
        }
        triangles.push({
          points: at.map((i) => points[i]),
          normals: at.map((i) => normals[i]),
          material: material?.getName() ?? "",
          color,
        });
      }
    }
  }
  return triangles;
}

/** Groups triangles that share a vertex position. A stone, a claw or a chain link is usually one shell. */
function findShells(triangles) {
  const parent = triangles.map((_, i) => i);
  const find = (i) => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const owner = new Map();
  triangles.forEach((triangle, i) => {
    for (const p of triangle.points) {
      const key = `${triangle.material}|${p.x.toFixed(4)},${p.y.toFixed(4)},${p.z.toFixed(4)}`;
      if (owner.has(key)) parent[find(i)] = find(owner.get(key));
      else owner.set(key, i);
    }
  });

  const groups = new Map();
  triangles.forEach((triangle, i) => {
    const root = find(i);
    if (groups.has(root)) groups.get(root).push(triangle);
    else groups.set(root, [triangle]);
  });

  return [...groups.values()].map((list) => {
    const center = new Vector3();
    for (const { points } of list) for (const p of points) center.addScaledVector(p, 1 / (list.length * 3));
    let radius = 0;
    for (const { points } of list) for (const p of points) radius = Math.max(radius, p.distanceTo(center));
    const colored = list.filter((triangle) => triangle.color);
    const color = [0, 1, 2].map((k) => colored.reduce((sum, t) => sum + t.color[k], 0) / Math.max(1, colored.length));
    return { triangles: list, material: list[0].material, radius, color };
  });
}

function toPrimitive(document, buffer, material, triangles, flat = false) {
  const positions = new Float32Array(triangles.length * 9);
  const normals = new Float32Array(triangles.length * 9);
  const [ab, ac, face] = [new Vector3(), new Vector3(), new Vector3()];
  triangles.forEach(({ points, normals: source }, t) => {
    face.crossVectors(ab.subVectors(points[1], points[0]), ac.subVectors(points[2], points[0])).normalize();
    points.forEach((p, k) => {
      p.toArray(positions, t * 9 + k * 3);
      (flat ? face : source[k]).toArray(normals, t * 9 + k * 3);
    });
  });
  const accessor = (array) => document.createAccessor().setType("VEC3").setArray(array).setBuffer(buffer);
  return document
    .createPrimitive()
    .setMaterial(material)
    .setAttribute("POSITION", accessor(positions))
    .setAttribute("NORMAL", accessor(normals));
}

/**
 * CAD exports split vertices at almost every normal, so the simplifier sees only seams and refuses
 * to act. Weld by position alone, simplify, then give every corner back its original CAD normal.
 * Recomputing normals from the simplified mesh instead leaves visible ripples in polished metal.
 */
function simplifyMetal(document, buffer, primitive, ratio) {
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

  const accessor = (array) => document.createAccessor().setType("VEC3").setArray(array).setBuffer(buffer);
  primitive
    .setIndices(null)
    .setAttribute("POSITION", accessor(outPositions))
    .setAttribute("NORMAL", accessor(outNormals));
  weldPrimitive(primitive);
}

/** Some exports wind stones inside out, which hides them. A closed shell has positive signed volume. */
function faceOutwards(triangles) {
  const cross = new Vector3();
  const volume = triangles.reduce((sum, { points: [a, b, c] }) => sum + a.dot(cross.crossVectors(b, c)), 0);
  if (volume >= 0) return triangles;
  return triangles.map(({ points: [a, b, c], normals: [x, y, z] }) => ({ points: [a, c, b], normals: [x, z, y] }));
}

/** Stones exported with thousands of coplanar triangles collapse to their facets with no visible change. */
function collapseCoplanar(document, buffer, shell) {
  if (shell.triangles.length <= 320) return shell.triangles;
  const primitive = toPrimitive(document, buffer, null, shell.triangles).setAttribute("NORMAL", null);
  weldPrimitive(primitive);
  simplifyPrimitive(primitive, { simplifier: MeshoptSimplifier, ratio: 0.2, error: 0.0008 });
  const positions = primitive.getAttribute("POSITION");
  const indices = primitive.getIndices().getArray();
  const triangles = [];
  for (let t = 0; t < indices.length; t += 3) {
    const points = [0, 1, 2].map((k) => new Vector3(...positions.getElement(indices[t + k], [])));
    triangles.push({ points, normals: points });
  }
  return triangles;
}

/** Rounds a coarse pearl with Phong tessellation: new points bulge towards the original normals. */
function roundPearl(triangles) {
  const middle = (a, b) => {
    const point = a.p.clone().add(b.p).multiplyScalar(0.5);
    const project = ({ p, n }) => point.clone().addScaledVector(n, -point.clone().sub(p).dot(n));
    const curved = project(a).add(project(b)).multiplyScalar(0.5);
    return { p: point.lerp(curved, 0.85), n: a.n.clone().add(b.n).normalize() };
  };
  const split = ([a, b, c], depth) => {
    if (depth === 0) return [{ points: [a.p, b.p, c.p], normals: [a.n, b.n, c.n] }];
    const [ab, bc, ca] = [middle(a, b), middle(b, c), middle(c, a)];
    return [[a, ab, ca], [ab, b, bc], [ca, bc, c], [ab, bc, ca]].flatMap((next) => split(next, depth - 1));
  };
  // Average the normals at each position, so a pearl exported with hard edges still comes out smooth.
  const sums = new Map();
  const key = (p) => `${p.x.toFixed(3)},${p.y.toFixed(3)},${p.z.toFixed(3)}`;
  for (const { points, normals } of triangles) {
    points.forEach((p, k) => sums.set(key(p), (sums.get(key(p)) ?? new Vector3()).add(normals[k])));
  }
  return triangles.flatMap(({ points }) =>
    split(points.map((p) => ({ p, n: sums.get(key(p)).clone().normalize() })), 3),
  );
}

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO()
  .registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });

const requested = process.argv.slice(2);
for (const name of requested.length ? requested : Object.keys(MODELS)) {
  const recipe = MODELS[name];
  if (!recipe) throw new Error(`No recipe for "${name}"`);

  const triangles = await readTriangles(await io.read(path.join(SOURCES, `${recipe.source ?? name}.glb`)));
  const center = new Vector3();
  for (const { points } of triangles) for (const p of points) center.addScaledVector(p, 1 / (triangles.length * 3));
  const modelRadius = triangles.reduce((radius, { points }) => Math.max(radius, points[0].distanceTo(center)), 0);
  const roles = new Map();
  const gems = [];
  for (const shell of findShells(triangles)) {
    shell.size = shell.radius / modelRadius;
    if (recipe.role(shell) !== "metal") shell.triangles = faceOutwards(shell.triangles);
    const role = recipe.role(shell);
    if (role === "gem") gems.push(shell);
    if (role && role !== "gem") roles.set(role, [...(roles.get(role) ?? []), shell]);
  }

  const document = new Document();
  const buffer = document.createBuffer();
  const scene = document.createScene();
  const add = (role, primitive) =>
    scene.addChild(document.createNode(role).setMesh(document.createMesh(role).addPrimitive(primitive)));

  const summary = [];
  for (const [role, shells] of roles) {
    const small = role === "pave" || role === "accent";
    const list = shells.flatMap((shell) => {
      if (small) return collapseCoplanar(document, buffer, shell);
      return role === "pearl" ? roundPearl(shell.triangles) : shell.triangles;
    });
    const primitive = toPrimitive(document, buffer, document.createMaterial(role), list, small);
    if (role === "metal") simplifyMetal(document, buffer, primitive, recipe.ratio);
    else weldPrimitive(primitive);
    add(role, primitive);
    summary.push(`${role} ${primitive.getIndices().getCount() / 3} (${shells.length} shells)`);
  }
  if (gems.length) {
    const material = document.createMaterial("gem");
    for (const shell of gems) {
      const primitive = toPrimitive(document, buffer, material, shell.triangles, true);
      weldPrimitive(primitive);
      add("gem", primitive);
    }
    summary.push(`gem ${gems.map((shell) => shell.triangles.length).join("+")}`);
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

  const bytes = await io.writeBinary(document);
  await writeFile(path.join(ROOT, `public/models/${name}.glb`), bytes);
  console.log(`${name}: ${triangles.length} in | ${summary.join(", ")} | ${(bytes.length / 1024).toFixed(0)} KB`);
}
