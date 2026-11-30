"use client";

import { useEffect, useMemo } from "react";
import { ContactShadows, useGLTF } from "@react-three/drei";
import { Box3, BufferAttribute, type BufferGeometry, Euler, Matrix4, Mesh, type Object3D, Sphere, type Texture, Vector3 } from "three";
import type { Gemstone, Metal, ModelConfig } from "@/types/product";
import { facetPlanes } from "@/lib/geometry/facet-planes";
import { GEM_FINISHES, METAL_FINISHES } from "./finishes";
import { createGemMaterial } from "./gem-material";

/** Expands quantised attributes to floats so transforms and ray tracing work in model units. */
function toFloat(geometry: BufferGeometry): BufferGeometry {
  const result = geometry.clone();
  for (const name of ["position", "normal"] as const) {
    const source = geometry.getAttribute(name);
    if (!source) continue;
    const array = new Float32Array(source.count * 3);
    for (let i = 0; i < source.count; i++) {
      array[i * 3] = source.getX(i);
      array[i * 3 + 1] = source.getY(i);
      array[i * 3 + 2] = source.getZ(i);
    }
    result.setAttribute(name, new BufferAttribute(array, 3));
  }
  return result;
}

interface Part {
  key: string;
  role: string;
  geometry: BufferGeometry;
}

interface Prepared {
  parts: Part[];
  floor: number;
  /** Where the camera looks when zoomed in: the largest stone, or the centre. */
  focus: Vector3;
}

/** Scaled so the default camera distance and the gem shader's ray offsets suit every piece. */
const RADIUS = 10;

function prepare(scene: Object3D, rotation: ModelConfig["rotation"]): Prepared {
  scene.updateMatrixWorld(true);
  const orient = new Matrix4().makeRotationFromEuler(new Euler(...(rotation ?? [0, 0, 0])));
  const bounds = new Box3();
  const parts: Part[] = [];

  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const role = Array.isArray(object.material) ? "" : object.material.name;
    let geometry = toFloat(object.geometry).applyMatrix4(object.matrixWorld).applyMatrix4(orient);
    if (role === "gem") {
      // Flat facets: shared normals would round the stone off like a pebble.
      if (geometry.index) geometry = geometry.toNonIndexed();
      geometry.computeVertexNormals();
    }
    geometry.computeBoundingBox();
    if (geometry.boundingBox) bounds.union(geometry.boundingBox);
    parts.push({ key: object.uuid, role, geometry });
  });

  const sphere = bounds.getBoundingSphere(new Sphere());
  const center = bounds.getCenter(new Vector3());
  const scale = RADIUS / sphere.radius;
  for (const { geometry } of parts) geometry.translate(-center.x, -center.y, -center.z).scale(scale, scale, scale);
  const focus = new Vector3();
  let largest = 0;
  for (const { role, geometry } of parts) {
    if (role !== "gem") continue;
    geometry.computeBoundingSphere();
    const stone = geometry.boundingSphere;
    if (stone && stone.radius > largest) {
      largest = stone.radius;
      focus.copy(stone.center);
    }
  }
  return { parts, focus, floor: (bounds.min.y - center.y) * scale };
}

/** Upper bound on facets per stone, kept low enough for the uniform limits of mobile GPUs. */
const MAX_PLANES = 96;

interface GemProps {
  geometry: BufferGeometry;
  gemstone: Gemstone;
  studio: Texture;
  lite: boolean;
}

function Gem({ geometry, gemstone, studio, lite }: GemProps) {
  const planes = useMemo(() => facetPlanes(geometry, MAX_PLANES), [geometry]);
  const finish = GEM_FINISHES[gemstone];
  const material = useMemo(
    () =>
      planes &&
      createGemMaterial({ finish, planes, studio, lite, size: geometry.boundingSphere?.radius ?? 1 }),
    [finish, planes, studio, lite, geometry],
  );
  useEffect(() => () => material?.dispose(), [material]);

  useEffect(() => {
    if (!planes && process.env.NODE_ENV === "development") console.warn("Gem is not convex: using the glass fallback");
  }, [planes]);

  if (material) return <mesh geometry={geometry} material={material} />;
  // Stones that cannot be traced still render as tinted, reflective glass.
  return (
    <mesh geometry={geometry}>
      <meshPhysicalMaterial color={finish.color} roughness={0} ior={finish.ior} transmission={0.6} thickness={1} />
    </mesh>
  );
}

interface JewelleryModelProps {
  model: ModelConfig;
  metal: Metal;
  gemstone?: Gemstone;
  studio: Texture;
  lite: boolean;
  onFocus: (focus: Vector3) => void;
}

export function JewelleryModel({ model, metal, gemstone = "diamond", studio, lite, onFocus }: JewelleryModelProps) {
  const { scene } = useGLTF(model.src, false, true);
  const { parts, floor, focus } = useMemo(() => prepare(scene, model.rotation), [scene, model.rotation]);
  useEffect(() => () => parts.forEach((part) => part.geometry.dispose()), [parts]);
  useEffect(() => onFocus(focus), [focus, onFocus]);
  const metalFinish = METAL_FINISHES[metal];

  return (
    <>
      {parts.map(({ key, role, geometry }) =>
        role === "gem" ? (
          <Gem key={key} geometry={geometry} gemstone={gemstone} studio={studio} lite={lite} />
        ) : (
          <mesh key={key} geometry={geometry}>
            <meshStandardMaterial metalness={1} color={metalFinish.color} roughness={metalFinish.roughness} />
          </mesh>
        ),
      )}
      <ContactShadows
        position={[0, floor - 0.05, 0]}
        scale={40}
        far={20}
        blur={1.8}
        opacity={0.75}
        resolution={lite ? 256 : 512}
        frames={1}
        color="#16040f"
      />
    </>
  );
}
