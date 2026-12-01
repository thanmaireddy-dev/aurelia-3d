"use client";

import { useEffect, useMemo } from "react";
import { ContactShadows, useGLTF } from "@react-three/drei";
import {
  Box3,
  BufferAttribute,
  type BufferGeometry,
  EdgesGeometry,
  Euler,
  Matrix4,
  Mesh,
  type Object3D,
  Sphere,
  type Texture,
  Vector3,
} from "three";
import { facetPlanes } from "@/lib/geometry/facet-planes";
import type { Gemstone, Metal, ModelConfig } from "@/types/product";
import { GEM_FINISHES, METAL_FINISHES } from "./finishes";
import { createGemMaterial } from "./gem-material";
import { createSmallStoneMaterial } from "./small-stone-material";

/** Stages of making, used by the craftsmanship images. The showroom always shows "finished". */
export type ModelStage = "lines" | "clay" | "metal" | "finished";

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
const STONES = new Set(["gem", "pave", "accent"]);

function prepare(scene: Object3D, rotation: ModelConfig["rotation"]): Prepared {
  scene.updateMatrixWorld(true);
  const orient = new Matrix4().makeRotationFromEuler(new Euler(...(rotation ?? [0, 0, 0])));
  const bounds = new Box3();
  const parts: Part[] = [];

  scene.traverse((object) => {
    if (!(object instanceof Mesh)) return;
    const role = Array.isArray(object.material) ? "" : object.material.name;
    let geometry = toFloat(object.geometry).applyMatrix4(object.matrixWorld).applyMatrix4(orient);
    if (STONES.has(role)) {
      // Flat facets: shared normals would round a stone off like a pebble.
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

interface StoneProps {
  geometry: BufferGeometry;
  gemstone: Gemstone;
  studio: Texture;
  lite: boolean;
  /** Main stones are ray traced, small ones use the cheaper shader. */
  main: boolean;
}

function Stone({ geometry, gemstone, studio, lite, main }: StoneProps) {
  const finish = GEM_FINISHES[gemstone];
  const planes = useMemo(() => (main ? facetPlanes(geometry, MAX_PLANES) : null), [geometry, main]);
  const material = useMemo(
    () =>
      planes
        ? createGemMaterial({ finish, planes, studio, lite, size: geometry.boundingSphere?.radius ?? 1 })
        : createSmallStoneMaterial(finish, studio),
    [finish, planes, studio, lite, geometry],
  );
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => {
    if (main && !planes && process.env.NODE_ENV === "development") {
      console.warn("Main stone is not convex: using the small stone material");
    }
  }, [main, planes]);

  return <mesh geometry={geometry} material={material} />;
}

function Lines({ geometry }: { geometry: BufferGeometry }) {
  const edges = useMemo(() => new EdgesGeometry(geometry, 14), [geometry]);
  useEffect(() => () => edges.dispose(), [edges]);
  return (
    <lineSegments geometry={edges}>
      <lineBasicMaterial color="#d9bd8c" transparent opacity={0.5} />
    </lineSegments>
  );
}

interface JewelleryModelProps {
  model: ModelConfig;
  metal: Metal;
  gemstone?: Gemstone;
  studio: Texture;
  lite: boolean;
  stage?: ModelStage;
  onFocus?: (focus: Vector3) => void;
}

export function JewelleryModel({
  model,
  metal,
  gemstone = "diamond",
  studio,
  lite,
  stage = "finished",
  onFocus,
}: JewelleryModelProps) {
  const { scene } = useGLTF(model.src, false, true);
  const { parts, floor, focus } = useMemo(() => prepare(scene, model.rotation), [scene, model.rotation]);
  useEffect(() => () => parts.forEach((part) => part.geometry.dispose()), [parts]);
  useEffect(() => onFocus?.(focus), [focus, onFocus]);
  const finish = METAL_FINISHES[metal];

  return (
    <>
      {parts.map(({ key, role, geometry }) => {
        if (stage === "lines") return <Lines key={key} geometry={geometry} />;
        if (stage === "clay") {
          return (
            <mesh key={key} geometry={geometry}>
              <meshStandardMaterial color="#c9b7a2" roughness={0.85} />
            </mesh>
          );
        }
        if (STONES.has(role)) {
          if (stage === "metal") return null;
          const stone = role === "pave" ? "diamond" : gemstone;
          return <Stone key={key} geometry={geometry} gemstone={stone} studio={studio} lite={lite} main={role === "gem"} />;
        }
        return (
          <mesh key={key} geometry={geometry}>
            {role === "pearl" ? (
              <meshPhysicalMaterial
                color="#f6ebe2"
                roughness={0.24}
                clearcoat={1}
                clearcoatRoughness={0.08}
                iridescence={0.45}
                iridescenceIOR={1.5}
                envMapIntensity={0.72}
              />
            ) : (
              <meshStandardMaterial metalness={1} color={finish.color} roughness={finish.roughness} />
            )}
          </mesh>
        );
      })}
      {model.grounded !== false && stage !== "lines" && (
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
      )}
    </>
  );
}
