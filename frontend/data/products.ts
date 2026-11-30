import type { Category, Gemstone, Metal, Product } from "../types/product";

export const CATEGORIES: readonly Category[] = [
  { id: "rings", name: "Rings" },
  { id: "necklaces", name: "Necklaces and chains" },
  { id: "earrings", name: "Earrings" },
  { id: "bracelets", name: "Bracelets" },
];

export const METAL_NAMES: Record<Metal, string> = {
  "yellow-gold": "Yellow gold",
  "rose-gold": "Rose gold",
  "white-gold": "White gold",
};

export const GEMSTONE_NAMES: Record<Gemstone, string> = {
  emerald: "Emerald",
  ruby: "Ruby",
  sapphire: "Sapphire",
  diamond: "Diamond",
};

export const PRODUCTS: readonly Product[] = [
  {
    id: "aurelia-solitaire",
    reference: "AU-R01",
    name: "The Aurelia Solitaire",
    category: "rings",
    description: "One round brilliant, lifted clear of the band so light can reach it from every side.",
    craftsmanship: "Four tapered claws rise from a single rounded band and hold the stone by its girdle alone.",
    metals: ["yellow-gold", "rose-gold", "white-gold"],
    gemstones: ["emerald", "ruby", "sapphire"],
    model: { src: "/models/solitaire.glb", cameraDirection: [0.55, 0.62, 1] },
  },
  {
    id: "nocturne-pendant",
    reference: "AU-N01",
    name: "The Nocturne Pendant",
    category: "necklaces",
    description: "A pear-shaped stone suspended like the last drop of evening light.",
    craftsmanship: "A fine gold frame traces the stone's outline and meets in a hand-drawn bail.",
    metals: ["yellow-gold", "rose-gold", "white-gold"],
    gemstones: ["sapphire", "emerald", "ruby"],
  },
  {
    id: "celeste-ring",
    reference: "AU-R02",
    name: "The Celeste Ring",
    category: "rings",
    description: "Three stones in quiet alignment, the centre one a breath taller than its neighbours.",
    craftsmanship: "The outer stones lean a few degrees away, so the trio follows the curve of the finger.",
    metals: ["yellow-gold", "rose-gold", "white-gold"],
    gemstones: ["ruby", "sapphire", "emerald"],
  },
  {
    id: "seraphine-earrings",
    reference: "AU-E01",
    name: "The Seraphine Earrings",
    category: "earrings",
    description: "A round stone above, a pear below, and just enough movement between them.",
    craftsmanship: "A single jump ring joins the two settings, letting each drop swing freely.",
    metals: ["yellow-gold", "rose-gold", "white-gold"],
    gemstones: ["emerald", "ruby", "sapphire"],
  },
  {
    id: "solenne-chain",
    reference: "AU-N02",
    name: "The Solenne Chain",
    category: "necklaces",
    description: "Generous oval links in unbroken gold, weighted to rest along the collarbone.",
    craftsmanship: "Each link turns a quarter from the last, so the chain catches light along its whole length.",
    metals: ["yellow-gold", "rose-gold", "white-gold"],
    gemstones: [],
  },
  {
    id: "etoile-bracelet",
    reference: "AU-B01",
    name: "The Étoile Bracelet",
    category: "bracelets",
    description: "A full circle of small brilliants, gathered around one that shines a little brighter.",
    craftsmanship: "Every stone sits in its own collet, linked closely enough to drape like ribbon.",
    metals: ["yellow-gold", "rose-gold", "white-gold"],
    gemstones: ["diamond", "sapphire", "ruby"],
  },
];
