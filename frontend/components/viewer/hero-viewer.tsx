"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useLite, useOnScreen, useReducedMotion, useWebGL } from "@/hooks/use-device";
import { renderOf } from "@/data/products";
import type { Product } from "@/types/product";
import { ModelErrorBoundary } from "./model-error-boundary";
import type { ViewerHandle } from "./viewer-canvas";

const ViewerCanvas = dynamic(() => import("./viewer-canvas").then((module) => module.ViewerCanvas), { ssr: false });

/**
 * Shows the rendered image at once, then fades in the live model when the browser is idle. The text
 * and image never wait for Three.js, and without WebGL the image simply stays.
 */
export function HeroViewer({ product }: { product: Product }) {
  const frame = useRef<HTMLDivElement>(null);
  const handle = useRef<ViewerHandle | null>(null);
  const [start, setStart] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dragged, setDragged] = useState(false);
  const reducedMotion = useReducedMotion();
  const webgl = useWebGL();
  const lite = useLite();
  const onScreen = useOnScreen(frame);

  useEffect(() => {
    if (window.requestIdleCallback) {
      const id = window.requestIdleCallback(() => setStart(true), { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const id = window.setTimeout(() => setStart(true), 600);
    return () => window.clearTimeout(id);
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onFail = useCallback(() => setFailed(true), []);
  const onInteract = useCallback(() => setDragged(true), []);
  const live = start && webgl && !failed;

  return (
    <div ref={frame} className="relative h-full w-full">
      <Image
        src={renderOf(product)}
        alt={`${product.name}, ${product.details.toLowerCase()}`}
        fill
        preload
        sizes="(min-width: 64rem) 60vw, 100vw"
        className={`object-contain transition-opacity duration-700 ${live && ready ? "opacity-0" : ""}`}
      />
      {live && (
        <div
          aria-hidden="true"
          className={`absolute inset-0 cursor-grab transition-opacity duration-700 active:cursor-grabbing ${ready ? "" : "opacity-0"}`}
        >
          <ModelErrorBoundary onError={onFail}>
            <ViewerCanvas
              model={product.model}
              metal={product.metals[0]}
              gemstone={product.gemstones[0]}
              autoRotate={!reducedMotion && !dragged && onScreen}
              zoomable={false}
              lite={lite}
              handleRef={handle}
              onReady={onReady}
              onInteract={onInteract}
              onContextLost={onFail}
            />
          </ModelErrorBoundary>
        </div>
      )}
    </div>
  );
}
