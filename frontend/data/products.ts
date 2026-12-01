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

const ALL_GOLD = ["yellow-gold", "rose-gold", "white-gold"] as const;
const QUARTER_TURN = Math.PI / 2;

/** In display order. To add a piece, see "Adding a piece" in the README. */
export const PRODUCTS: readonly Product[] = [
  {
    id: "reverie-ring",
    reference: "AU-R01",
    name: "The Reverie Ring",
    category: "rings",
    description: "A cushion-cut stone in a scalloped halo, above three bands that meet like folded petals.",
    craftsmanship:
      "Beaded edges trace the halo and every leaf of the shoulders. The halo stones take the colour of the centre, while the shoulders stay bright with diamonds.",
    details: "Cushion-cut centre stone, matching halo, diamond shoulders",
    metals: ALL_GOLD,
    gemstones: ["emerald", "ruby", "sapphire", "diamond"],
    model: { src: "/models/gem_ring2.glb", cameraDirection: [0.62, 0.72, 1] },
  },
  {
    id: "nocturne-pendant",
    reference: "AU-N01",
    name: "The Nocturne Pendant",
    category: "necklaces",
    description: "A great pear-shaped stone beneath a crest of scrolling gold, dark and bright as a night at the opera.",
    craftsmanship:
      "Scrolls are layered behind the deep setting, and two diamond ribbons fall from the crest to frame the stone.",
    details: "Pear-shaped centre stone, diamond ribbons",
    metals: ALL_GOLD,
    gemstones: ["sapphire", "ruby", "emerald"],
    model: { src: "/models/pendant.glb", cameraDirection: [0.42, 0.14, 1], grounded: false },
  },
  {
    id: "aurelia-solitaire",
    reference: "AU-R02",
    name: "The Aurelia Solitaire",
    category: "rings",
    description: "One round brilliant, lifted clear of the band so light can reach it from every side.",
    craftsmanship: "Four tapered claws rise from a single softly edged band and hold the stone by its girdle alone.",
    details: "Round brilliant in a four-claw setting",
    metals: ALL_GOLD,
    gemstones: ["ruby", "emerald", "sapphire", "diamond"],
    model: { src: "/models/solitaire.glb", cameraDirection: [0.55, 0.62, 1] },
  },
  {
    id: "seraphine-earrings",
    reference: "AU-E01",
    name: "The Seraphine Earrings",
    category: "earrings",
    description: "A lustrous pearl at the heart of overlapping petals, every edge alive with diamonds.",
    craftsmanship:
      "Crescents turn around each pearl and tuck beneath one another, so the setting has no beginning and no end.",
    details: "Pearls within diamond-set petals",
    metals: ["white-gold", "yellow-gold", "rose-gold"],
    gemstones: [],
    model: {
      src: "/models/earrings.glb",
      rotation: [QUARTER_TURN, 0, 0],
      cameraDirection: [0.18, 0.2, 1],
      grounded: false,
    },
  },
  {
    id: "solenne-chain",
    reference: "AU-N02",
    name: "The Solenne Chain",
    category: "necklaces",
    description: "Long gold links gather into a diamond circle, then fall in a single unhurried line.",
    craftsmanship: "Selected links are covered in diamonds, placed where the chain turns and where it ends.",
    details: "Elongated links with diamond-set accents",
    metals: ALL_GOLD,
    gemstones: [],
    model: { src: "/models/necklace_01.glb", cameraDirection: [0.2, 0.08, 1], grounded: false },
  },
  {
    id: "celeste-ring",
    reference: "AU-R03",
    name: "The Celeste Ring",
    category: "rings",
    description: "Two ribbons of gold sweep past one another and leave a single stone held in the space between.",
    craftsmanship: "Small diamonds follow each ribbon, set close so the curve is never interrupted.",
    details: "Claw-set centre stone, diamond-set ribbons",
    metals: ["rose-gold", "yellow-gold", "white-gold"],
    gemstones: ["sapphire", "emerald", "ruby", "diamond"],
    model: {
      src: "/models/engagement_ring.glb",
      rotation: [-QUARTER_TURN, 0, 0],
      cameraDirection: [0.35, 1.05, 0.8],
    },
  },
  {
    id: "etoile-bangle",
    reference: "AU-B01",
    name: "The Étoile Bangle",
    category: "bracelets",
    description: "Open coils of gold between two rippling edges, with eight diamonds set like stars among them.",
    craftsmanship: "Each coil is a separate curl of gold that rises to cradle a diamond at its centre.",
    details: "Openwork gold with eight diamonds",
    metals: ALL_GOLD,
    gemstones: [],
    model: { src: "/models/bangle.glb", rotation: [-QUARTER_TURN, 0, 0], cameraDirection: [0.35, 0.5, 1] },
  },
];

export const findProduct = (id: string) => PRODUCTS.find((product) => product.id === id);

/** Image rendered from the piece's own 3D model, in its default finish and opening angle. */
export const renderOf = (product: Product) => `/renders/${product.id}.webp`;
