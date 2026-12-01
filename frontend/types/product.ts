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
  /** False for pieces that hang: they cast no shadow on a surface. */
  grounded?: boolean;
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
  /** Choices for the main stone. Empty when the stones are fixed or there are none. */
  gemstones: readonly Gemstone[];
  /** One line naming the stones and setting. */
  details: string;
  model: ModelConfig;
}
