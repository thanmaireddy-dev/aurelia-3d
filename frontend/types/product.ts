export type CategoryId = "rings" | "necklaces" | "earrings" | "bracelets";
export type Metal = "yellow-gold" | "rose-gold" | "white-gold";
export type Gemstone = "emerald" | "ruby" | "sapphire" | "diamond";

export interface Category {
  id: CategoryId;
  name: string;
}

export interface Product {
  /** Stable identifier, also used in URLs. */
  id: string;
  reference: string;
  name: string;
  category: CategoryId;
  description: string;
  craftsmanship: string;
  metals: readonly [Metal, ...Metal[]];
  /** Empty for pieces without stones. */
  gemstones: readonly Gemstone[];
}
