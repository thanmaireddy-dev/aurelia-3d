"use client";

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";

const neverChanges = () => () => {};

const subscribeMotion = (notify: () => void) => {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
};

/** Assumes reduced motion during server rendering, so nothing moves before the preference is known. */
export const useReducedMotion = () =>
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

export const useWebGL = () => useSyncExternalStore(neverChanges, supportsWebGL, () => true);

/** Phones and tablets get fewer pixels and ray bounces. */
export const useLite = () =>
  useSyncExternalStore(neverChanges, () => window.matchMedia("(pointer: coarse), (max-width: 48rem)").matches, () => true);

/** Whether the element is on screen, so unseen canvases can stop rendering. */
export function useOnScreen(ref: RefObject<Element | null>) {
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry?.isIntersecting ?? true));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return onScreen;
}
