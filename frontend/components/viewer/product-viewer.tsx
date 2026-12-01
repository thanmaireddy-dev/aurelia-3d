"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useLite, useOnScreen, useReducedMotion, useWebGL } from "@/hooks/use-device";
import type { Gemstone, Metal, ModelConfig } from "@/types/product";
import { ModelErrorBoundary } from "./model-error-boundary";
import type { ViewerHandle } from "./viewer-canvas";

// Three.js is only downloaded when a viewer is on the page.
const ViewerCanvas = dynamic(() => import("./viewer-canvas").then((module) => module.ViewerCanvas), { ssr: false });

interface ProductViewerProps {
  name: string;
  /** Still image shown while the model loads, and instead of it when 3D is unavailable. */
  poster: string;
  model: ModelConfig;
  metal: Metal;
  gemstone?: Gemstone;
}

const ROTATE_STEP = Math.PI / 12;
const buttonStyle =
  "min-h-11 px-3 text-sm font-medium text-ivory underline-offset-4 hover:underline aria-pressed:underline disabled:opacity-40";

export function ProductViewer({ name, poster, model, metal, gemstone }: ProductViewerProps) {
  const frame = useRef<HTMLDivElement>(null);
  const handle = useRef<ViewerHandle | null>(null);
  const reducedMotion = useReducedMotion();
  const webgl = useWebGL();
  const lite = useLite();
  const onScreen = useOnScreen(frame);
  const [wantsRotation, setWantsRotation] = useState<boolean | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [fullscreen, setFullscreen] = useState(false);
  const [canFullscreen, setCanFullscreen] = useState(false);

  const autoRotate = wantsRotation ?? !reducedMotion;
  const onReady = useCallback(() => setStatus("ready"), []);
  const onFail = useCallback(() => setStatus("failed"), []);
  const stopRotation = useCallback(() => setWantsRotation(false), []);

  useEffect(() => {
    const onChange = () => {
      setCanFullscreen(document.fullscreenEnabled);
      setFullscreen(document.fullscreenElement === frame.current);
    };
    onChange();
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    const actions: Record<string, () => void> = {
      ArrowLeft: () => handle.current?.rotate(-ROTATE_STEP, 0),
      ArrowRight: () => handle.current?.rotate(ROTATE_STEP, 0),
      ArrowUp: () => handle.current?.rotate(0, -ROTATE_STEP),
      ArrowDown: () => handle.current?.rotate(0, ROTATE_STEP),
      "+": () => handle.current?.zoom(0.85),
      "=": () => handle.current?.zoom(0.85),
      "-": () => handle.current?.zoom(1.18),
      "0": () => handle.current?.reset(),
    };
    const action = actions[event.key];
    if (!action || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    stopRotation();
    action();
  };

  const unavailable = !webgl || status === "failed";

  return (
    <div
      ref={frame}
      className="relative flex h-full min-h-104 flex-col bg-[radial-gradient(circle_at_50%_42%,#7d3a54,var(--color-burgundy)_45%,var(--color-plum)_100%)] text-ivory"
    >
      <div
        tabIndex={unavailable ? -1 : 0}
        role="group"
        aria-label={`Interactive 3D view of ${name}. Drag or use the arrow keys to rotate, plus and minus to zoom, zero to reset.`}
        onKeyDown={onKeyDown}
        className="relative min-h-0 flex-1 cursor-grab focus-visible:-outline-offset-4 active:cursor-grabbing"
      >
        <Image
          src={poster}
          alt={unavailable ? name : ""}
          fill
          preload
          sizes="(min-width: 64rem) 62vw, 100vw"
          className={`pointer-events-none object-contain transition-opacity duration-500 ${status === "ready" ? "opacity-0" : ""}`}
        />
        {!unavailable && (
          <div className={`absolute inset-0 transition-opacity duration-500 ${status === "ready" ? "" : "opacity-0"}`}>
            <ModelErrorBoundary onError={onFail}>
              <ViewerCanvas
                model={model}
                metal={metal}
                gemstone={gemstone}
                autoRotate={autoRotate && onScreen}
                zoomable
                lite={lite}
                handleRef={handle}
                onReady={onReady}
                onInteract={stopRotation}
                onContextLost={onFail}
              />
            </ModelErrorBoundary>
          </div>
        )}
        {status === "loading" && !unavailable && (
          <p role="status" className="pointer-events-none absolute inset-x-0 bottom-4 text-center font-serif text-xl italic">
            Preparing the 3D view
          </p>
        )}
        {unavailable && (
          <p role="alert" className="absolute inset-x-0 bottom-0 bg-plum/90 px-6 py-4 text-center text-sm">
            The interactive view is not available on this device. This image shows the piece in its default finish.
          </p>
        )}
      </div>

      {!unavailable && (
        <div className="flex flex-wrap items-center justify-center gap-x-1 border-t border-ivory/15 px-2 py-1">
          <button type="button" className={buttonStyle} aria-pressed={autoRotate} onClick={() => setWantsRotation(!autoRotate)}>
            Auto-rotate
          </button>
          <button type="button" className={buttonStyle} onClick={() => handle.current?.zoom(0.85)}>
            Zoom in
          </button>
          <button type="button" className={buttonStyle} onClick={() => handle.current?.zoom(1.18)}>
            Zoom out
          </button>
          <button
            type="button"
            className={buttonStyle}
            onClick={() => {
              stopRotation();
              handle.current?.reset();
            }}
          >
            Reset view
          </button>
          {canFullscreen && (
            <button
              type="button"
              className={buttonStyle}
              onClick={() =>
                void (fullscreen ? document.exitFullscreen() : frame.current?.requestFullscreen())?.catch(() => undefined)
              }
            >
              {fullscreen ? "Exit fullscreen" : "Fullscreen"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
