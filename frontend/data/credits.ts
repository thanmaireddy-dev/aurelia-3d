export interface AssetCredit {
  /** Product id, or "editorial" for images that are not a product. */
  usedFor: string;
  label: string;
  title: string;
  creator: string;
  creatorUrl: string;
  sourceUrl: string;
  changes: string;
  /** The work this model was itself adapted from. */
  basedOn?: { title: string; creator: string; url: string };
}

const COMMON = "Sorted into metal and stone, simplified, textures removed, materials replaced and file compressed.";

/** Attribution for CC BY 4.0 models. ASSETS.md holds the full record. */
export const MODEL_CREDITS: readonly AssetCredit[] = [
  {
    usedFor: "reverie-ring",
    label: "The Reverie Ring",
    title: "Gem Ring2",
    creator: "chiwei",
    creatorUrl: "https://sketchfab.com/chiwei2333",
    sourceUrl: "https://sketchfab.com/3d-models/gem-ring2-ecf2c089271b4f11a34714042c6ff687",
    changes: COMMON,
    basedOn: {
      title: "Ring",
      creator: "Diana123456 (Thunk3D scanner)",
      url: "https://sketchfab.com/3d-models/ring-79815758886049699dcc60eb472c871f",
    },
  },
  {
    usedFor: "aurelia-solitaire",
    label: "The Aurelia Solitaire",
    title: "Black Diamond Solitaire Engagement Ring",
    creator: "Busanello",
    creatorUrl: "https://sketchfab.com/busanello",
    sourceUrl: "https://sketchfab.com/3d-models/black-diamond-solitaire-engagement-ring-61e45adb7e4a4d0f9f9d6f1375dc8334",
    changes: COMMON,
  },
  {
    usedFor: "celeste-ring",
    label: "The Celeste Ring",
    title: "Engagement Ring",
    creator: "yuta",
    creatorUrl: "https://sketchfab.com/yuanzhengyang",
    sourceUrl: "https://sketchfab.com/3d-models/engagement-ring-c33773298a344e528c8d4c5d9b7e6a8c",
    changes: COMMON,
  },
  {
    usedFor: "nocturne-pendant",
    label: "The Nocturne Pendant",
    title: "932 - Pendant",
    creator: "Lizardsking",
    creatorUrl: "https://sketchfab.com/lizardsking",
    sourceUrl: "https://sketchfab.com/3d-models/932-pendant-75103c2f09b74d0ebc77ed2cff94b3d8",
    changes: COMMON,
  },
  {
    usedFor: "solenne-chain",
    label: "The Solenne Chain",
    title: "Necklace_01 - Free",
    creator: "ucukcontorian",
    creatorUrl: "https://sketchfab.com/ucukcontorian",
    sourceUrl: "https://sketchfab.com/3d-models/necklace-01-free-e8f2c75bb613455f907221e7c95b95ff",
    changes: COMMON,
  },
  {
    usedFor: "seraphine-earrings",
    label: "The Seraphine Earrings",
    title: "Earrings 001",
    creator: "N.ahmad",
    creatorUrl: "https://sketchfab.com/N.ahmad",
    sourceUrl: "https://sketchfab.com/3d-models/earrings-001-72b8f6adbb844a20980bc5c90d788961",
    changes: `${COMMON} Pearls smoothed.`,
  },
  {
    usedFor: "etoile-bangle",
    label: "The Étoile Bangle",
    title: "Bangle_01 - Free",
    creator: "ucukcontorian",
    creatorUrl: "https://sketchfab.com/ucukcontorian",
    sourceUrl: "https://sketchfab.com/3d-models/bangle-01-free-4d0f3e0f8e7548a8b95a914a65ffef39",
    changes: COMMON,
  },
  {
    usedFor: "editorial",
    label: "Uncut stones (About section)",
    title: "Jewels Galore!",
    creator: "Friendly Ninja 27",
    creatorUrl: "https://sketchfab.com/Starovoytovm.20",
    sourceUrl: "https://sketchfab.com/3d-models/jewels-galore-14b6b6c16d934f94ad387a58db655378",
    changes: "Only the crystals are used, with textures removed, material replaced and rendered as an image.",
  },
];
