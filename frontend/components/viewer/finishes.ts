import type { Gemstone, Metal } from "@/types/product";

interface MetalFinish {
  color: string;
  roughness: number;
}

/** Reflectance colours of polished alloys. Metals have no diffuse colour, so this tints reflections. */
export const METAL_FINISHES: Record<Metal, MetalFinish> = {
  "yellow-gold": { color: "#f3c673", roughness: 0.075 },
  "rose-gold": { color: "#eaab90", roughness: 0.075 },
  "white-gold": { color: "#dedad3", roughness: 0.07 },
};

export interface GemFinish {
  /** Colour of light after crossing one stone radius. */
  color: string;
  /** Scales absorption: higher is deeper and darker. */
  depth: number;
  ior: number;
  /** Difference in refractive index between green and the red and blue ends. */
  dispersion: number;
}

/** Refractive indices are raised above the real minerals so small stones stay lively on screen. */
export const GEM_FINISHES: Record<Gemstone, GemFinish> = {
  emerald: { color: "#0b9a5c", depth: 0.27, ior: 2.05, dispersion: 0.02 },
  ruby: { color: "#c8102f", depth: 0.27, ior: 2.1, dispersion: 0.02 },
  sapphire: { color: "#1d48c8", depth: 0.27, ior: 2.1, dispersion: 0.02 },
  diamond: { color: "#fbfaf7", depth: 0.25, ior: 2.42, dispersion: 0.035 },
};
