export type CategoryId = "rings" | "necklaces" | "earrings" | "bracelets";
export type Metal = "yellow-gold" | "rose-gold" | "white-gold";
export type Gemstone = "emerald" | "ruby" | "sapphire" | "diamond";
export type Vector3Tuple = readonly [x: number, y: number, z: number];

export interface Category {
  id: CategoryId;
  name: string;
}

/** Everything the viewer needs to present a piece. */
export interface ModelConfig {
  src: string;
  /** Orientation correction, in radians, applied before framing. */
  rotation?: Vector3Tuple;
  /** Direction from the piece to the default camera. */
  cameraDirection: Vector3Tuple;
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
  /** Absent while no interactive model exists for the piece. */
  model?: ModelConfig;
}
