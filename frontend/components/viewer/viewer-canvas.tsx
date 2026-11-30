"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState, type ComponentRef, type RefObject } from "react";
import { Environment, OrbitControls } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { NeutralToneMapping, Vector3 } from "three";
import type { Gemstone, Metal, ModelConfig } from "@/types/product";
import { JewelleryModel } from "./jewellery-model";
import { createStudioLight } from "./studio-light";

const DISTANCE = 35;
const ZOOM = { min: 9, max: 52 };

type Controls = ComponentRef<typeof OrbitControls>;

export interface ViewerHandle {
  reset: () => void;
  zoom: (factor: number) => void;
  rotate: (horizontal: number, vertical: number) => void;
}

interface ViewerCanvasProps {
  model: ModelConfig;
  metal: Metal;
  gemstone?: Gemstone;
  autoRotate: boolean;
  /** Fewer ray bounces and pixels, for phones and tablets. */
  lite: boolean;
  handleRef: RefObject<ViewerHandle | null>;
  onReady: () => void;
  onInteract: () => void;
  onContextLost: () => void;
}

type StageProps = Pick<ViewerCanvasProps, "model" | "metal" | "gemstone" | "lite" | "onReady"> & {
  onFocus: (focus: Vector3) => void;
};

/** Everything that loads: studio light, the piece and its shadow. */
function Stage({ model, metal, gemstone, lite, onReady, onFocus }: StageProps) {
  const studio = useMemo(() => createStudioLight(), []);
  useEffect(() => () => studio.dispose(), [studio]);
  useEffect(onReady, [onReady]);

  return (
    <>
      <Environment map={studio} environmentIntensity={1} />
      <JewelleryModel model={model} metal={metal} gemstone={gemstone} studio={studio} lite={lite} onFocus={onFocus} />
    </>
  );
}

/** Moves the orbit centre from the whole piece towards its main stone as the visitor zooms in. */
function FocusPull({ controlsRef, focus }: { controlsRef: RefObject<Controls | null>; focus: Vector3 | null }) {
  useFrame(({ camera, invalidate }) => {
    const orbit = controlsRef.current;
    if (!orbit || !focus) return;
    const closeness = (DISTANCE * 0.95 - camera.position.distanceTo(orbit.target)) / (DISTANCE * 0.5);
    const wanted = focus.clone().multiplyScalar(Math.min(1, Math.max(0, closeness)));
    const shift = wanted.sub(orbit.target).multiplyScalar(0.16);
    if (shift.lengthSq() < 1e-5) return;
    // Shifting camera and target together keeps the viewing angle and distance unchanged.
    orbit.target.add(shift);
    camera.position.add(shift);
    invalidate();
  });
  return null;
}

export function ViewerCanvas(props: ViewerCanvasProps) {
  const { model, autoRotate, lite, handleRef, onInteract, onContextLost } = props;
  const controls = useRef<Controls>(null);
  const [focus, setFocus] = useState<Vector3 | null>(null);
  const position = useMemo(
    () => new Vector3(...model.cameraDirection).setLength(DISTANCE),
    [model.cameraDirection],
  );

  useEffect(() => {
    handleRef.current = {
      reset: () => controls.current?.reset(),
      zoom: (factor) => {
        const orbit = controls.current;
        if (!orbit) return;
        const camera = orbit.object;
        const offset = camera.position.clone().sub(orbit.target);
        offset.setLength(Math.min(ZOOM.max, Math.max(ZOOM.min, offset.length() * factor)));
        camera.position.copy(orbit.target).add(offset);
        orbit.update();
      },
      rotate: (horizontal, vertical) => {
        const orbit = controls.current;
        if (!orbit) return;
        orbit.setAzimuthalAngle(orbit.getAzimuthalAngle() + horizontal);
        orbit.setPolarAngle(orbit.getPolarAngle() + vertical);
      },
    };
    return () => {
      handleRef.current = null;
    };
  }, [handleRef]);

  const onCreated = useCallback(
    ({ gl }: { gl: { domElement: HTMLCanvasElement } }) => {
      gl.domElement.addEventListener("webglcontextlost", onContextLost);
    },
    [onContextLost],
  );

  return (
    <Canvas
      // OrbitControls sets an inline touch-action of none, which would trap page scrolling on phones.
      // Vertical swipes keep scrolling the page; horizontal drags and pinches reach the piece.
      className="touch-pan-y!"
      dpr={lite ? [1, 1.5] : [1, 2]}
      frameloop={autoRotate ? "always" : "demand"}
      camera={{ position, fov: 35, near: 1, far: 200 }}
      gl={{ antialias: true, alpha: true, toneMapping: NeutralToneMapping, powerPreference: "high-performance" }}
      onCreated={onCreated}
    >
      <Suspense fallback={null}>
        <Stage {...props} onFocus={setFocus} />
        <FocusPull controlsRef={controls} focus={focus} />
      </Suspense>
      <OrbitControls
        ref={controls}
        enablePan={false}
        enableDamping
        dampingFactor={0.07}
        minDistance={ZOOM.min}
        maxDistance={ZOOM.max}
        maxPolarAngle={Math.PI * 0.86}
        autoRotate={autoRotate}
        autoRotateSpeed={1.1}
        onStart={onInteract}
      />
    </Canvas>
  );
}
