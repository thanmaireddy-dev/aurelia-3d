"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { Environment } from "@react-three/drei";
import { advance, Canvas, useThree } from "@react-three/fiber";
import { NeutralToneMapping, Vector3 } from "three";
import { SHOTS, type Shot } from "@/data/shots";
import { JewelleryModel } from "./jewellery-model";
import { createStudioLight } from "./studio-light";

function Photograph({ shot, onDone }: { shot: Shot; onDone: (result: string) => void }) {
  const studio = useMemo(() => createStudioLight(), []);
  const { gl, camera } = useThree();

  useEffect(() => {
    const timer = setTimeout(() => {
      camera.position.copy(new Vector3(...shot.cameraDirection).setLength(shot.distance));
      const target = new Vector3(...(shot.target ?? [0, 0, 0]));
      camera.position.add(target);
      camera.lookAt(target);
      // Several frames: the shadow and environment are captured on the first ones.
      for (let frame = 0; frame < 4; frame++) advance(performance.now() + frame * 16);
      gl.domElement.toBlob(async (blob) => {
        const query = new URLSearchParams({ name: shot.name, width: String(shot.width) });
        const response = await fetch(`/studio/save?${query}`, { method: "POST", body: blob });
        onDone(`${shot.name}: ${response.ok ? `${Math.round((await response.json()).bytes / 1024)} KB` : "failed"}`);
      }, "image/png");
    }, 700);
    return () => clearTimeout(timer);
  }, [shot, gl, camera, onDone]);

  return (
    <>
      <Environment map={studio} />
      <JewelleryModel
        model={shot.model}
        metal={shot.metal}
        gemstone={shot.gemstone}
        stage={shot.stage}
        studio={studio}
        lite={false}
      />
    </>
  );
}

export function PhotoStudio() {
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<string[]>([]);
  const shots = useMemo(() => {
    if (typeof window === "undefined") return [];
    const only = new URLSearchParams(window.location.search).get("only");
    return only ? SHOTS.filter((shot) => shot.name.includes(only)) : SHOTS;
  }, []);
  const shot = shots[index];
  const onDone = useMemo(
    () => (result: string) => {
      setResults((list) => [...list, result]);
      setIndex((current) => current + 1);
    },
    [],
  );

  return (
    <main className="min-h-dvh bg-burgundy p-6 text-ivory">
      <p role="status">{shot ? `Photographing ${shot.name}` : "Finished"}</p>
      {shot && (
        <div style={{ width: 800, height: 800 / shot.aspect }}>
          <Canvas
            key={shot.name}
            dpr={(shot.width * 2) / 800}
            camera={{ fov: 35, near: 1, far: 200 }}
            gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true, toneMapping: NeutralToneMapping }}
          >
            <Suspense fallback={null}>
              <Photograph shot={shot} onDone={onDone} />
            </Suspense>
          </Canvas>
        </div>
      )}
      <pre>{results.join("\n")}</pre>
    </main>
  );
}
