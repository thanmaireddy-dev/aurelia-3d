"use client";

import { useCallback, useEffect, useState, type RefObject } from "react";

/** Stops everything behind the element from scrolling, taking focus or being read aloud. Returns the undo. */
function isolate(element: HTMLElement) {
  const root = document.documentElement;
  const hidden: Element[] = [];
  for (let node: Element = element; node !== document.body && node.parentElement; node = node.parentElement) {
    for (const sibling of node.parentElement.children) {
      if (sibling === node || sibling.hasAttribute("inert")) continue;
      sibling.setAttribute("inert", "");
      hidden.push(sibling);
    }
  }
  const { overflow, backgroundColor } = root.style;
  root.style.overflow = "hidden";
  // Colours the strips beside the notch, which the page cannot cover.
  root.style.backgroundColor = "var(--color-plum)";
  return () => {
    root.style.overflow = overflow;
    root.style.backgroundColor = backgroundColor;
    for (const sibling of hidden) sibling.removeAttribute("inert");
  };
}

/**
 * Native fullscreen where the browser offers it. iPhones do not, so there the element
 * covers the page instead ("cover"), using the same button and the same 3D canvas.
 */
export function useFullscreen(frame: RefObject<HTMLElement | null>) {
  const [mode, setMode] = useState<"off" | "native" | "cover">("off");

  useEffect(() => {
    const onChange = () => {
      const native = document.fullscreenElement === frame.current;
      setMode((current) => (native ? "native" : current === "native" ? "off" : current));
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [frame]);

  useEffect(() => {
    if (mode !== "cover" || !frame.current) return;
    const uncover = isolate(frame.current);
    const onKeyDown = (event: KeyboardEvent) => event.key === "Escape" && setMode("off");
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      uncover();
    };
  }, [mode, frame]);

  const toggle = useCallback(() => {
    if (mode === "native") void document.exitFullscreen().catch(() => undefined);
    else if (mode === "cover") setMode("off");
    else if (document.fullscreenEnabled && frame.current?.requestFullscreen) {
      frame.current.requestFullscreen().catch(() => setMode("cover"));
    } else setMode("cover");
  }, [mode, frame]);

  return { mode, toggle };
}
