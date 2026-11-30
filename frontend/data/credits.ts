export interface AssetCredit {
  title: string;
  creator: string;
  creatorUrl: string;
  sourceUrl: string;
  usedFor: string;
  changes: string;
}

/** Attribution for CC BY 4.0 models. ASSETS.md holds the full record. */
export const MODEL_CREDITS: readonly AssetCredit[] = [
  {
    title: "Black Diamond Solitaire Engagement Ring",
    creator: "Busanello",
    creatorUrl: "https://sketchfab.com/busanello",
    sourceUrl:
      "https://sketchfab.com/3d-models/black-diamond-solitaire-engagement-ring-61e45adb7e4a4d0f9f9d6f1375dc8334",
    usedFor: "The Aurelia Solitaire",
    changes: "Metal simplified, textures removed, materials replaced and file compressed.",
  },
];
