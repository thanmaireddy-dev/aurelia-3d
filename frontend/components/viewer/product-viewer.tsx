"use client";

import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { Gemstone, Metal, ModelConfig } from "@/types/product";
import type { ViewerHandle } from "./viewer-canvas";

// Three.js is only downloaded when a viewer is on the page.
const ViewerCanvas = dynamic(() => import("./viewer-canvas").then((module) => module.ViewerCanvas), { ssr: false });

const subscribeMotion = (notify: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};
const useReducedMotion = () =>
  useSyncExternalStore(subscribeMotion, () => window.matchMedia("(prefers-reduced-motion: reduce)").matches, () => true);

let webglSupport: boolean | undefined;
function supportsWebGL() {
  if (webglSupport === undefined) {
    const context = document.createElement("canvas").getContext("webgl2");
    webglSupport = Boolean(context);
    context?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return webglSupport;
}

const neverChanges = () => () => {};
const useWebGL = () => useSyncExternalStore(neverChanges, supportsWebGL, () => true);
const useLite = () =>
  useSyncExternalStore(neverChanges, () => window.matchMedia("(pointer: coarse), (max-width: 48rem)").matches, () => true);

class ModelErrorBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface ProductViewerProps {
  name: string;
  model: ModelConfig;
  metal: Metal;
  gemstone?: Gemstone;
}

const ROTATE_STEP = Math.PI / 12;
const buttonStyle =
  "min-h-11 px-3 text-sm font-medium text-ivory underline-offset-4 hover:underline aria-pressed:underline disabled:opacity-40";

export function ProductViewer({ name, model, metal, gemstone }: ProductViewerProps) {
  const frame = useRef<HTMLDivElement>(null);
  const handle = useRef<ViewerHandle | null>(null);
  const reducedMotion = useReducedMotion();
  const webgl = useWebGL();
  const lite = useLite();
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
        {unavailable ? (
          <p role="alert" className="absolute inset-0 grid place-items-center px-8 text-center">
            The 3D view could not be shown on this device. The details of this piece are still available on this page.
          </p>
        ) : (
          <div className="absolute inset-0">
            <ModelErrorBoundary onError={onFail}>
              <ViewerCanvas
                model={model}
                metal={metal}
                gemstone={gemstone}
                autoRotate={autoRotate}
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
          <p role="status" className="pointer-events-none absolute inset-0 grid place-items-center font-serif text-2xl italic">
            Bringing the piece into the light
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
