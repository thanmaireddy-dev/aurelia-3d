import type { ModelStage } from "@/components/viewer/jewellery-model";
import type { Gemstone, Metal, ModelConfig, Vector3Tuple } from "@/types/product";
import { findProduct, PRODUCTS } from "./products";

/** One image to be rendered by the photo studio (bun run dev, then open /studio). */
export interface Shot {
  name: string;
  model: ModelConfig;
  metal: Metal;
  gemstone?: Gemstone;
  stage?: ModelStage;
  cameraDirection: Vector3Tuple;
  distance: number;
  target?: Vector3Tuple;
  width: number;
  aspect: number;
}

/** Catalogue images use the viewer's own opening angle, so a card and its 3D view match. */
const catalogue: Shot[] = PRODUCTS.map(({ id, model, metals, gemstones }) => ({
  name: id,
  model,
  metal: metals[0],
  gemstone: gemstones[0],
  cameraDirection: model.cameraDirection,
  distance: 38,
  width: 1000,
  aspect: 0.8,
}));

const reverie = findProduct("reverie-ring");
const stages: ModelStage[] = ["lines", "clay", "metal", "finished"];

/** The same ring at four stages of making, and a close study of its setting. */
const editorial: Shot[] = reverie
  ? [
      ...stages.map(
        (stage): Shot => ({
          name: `craft-${stage}`,
          model: { ...reverie.model, grounded: false },
          metal: "yellow-gold",
          gemstone: "emerald",
          stage,
          cameraDirection: [0.62, 0.6, 1],
          distance: 36,
          width: 640,
          aspect: 0.9,
        }),
      ),
      {
        name: "reverie-study",
        model: { ...reverie.model, grounded: false },
        metal: "yellow-gold",
        gemstone: "emerald",
        cameraDirection: [-0.5, 1.25, 1],
        distance: 17,
        target: [0, 6, 0],
        width: 1400,
        aspect: 1,
      },
    ]
  : [];

const rough: Shot = {
  name: "rough-stones",
  model: { src: "/models/rough_stones.glb", cameraDirection: [0.4, 0.3, 1], grounded: false },
  metal: "yellow-gold",
  gemstone: "emerald",
  cameraDirection: [0.4, 0.3, 1],
  distance: 38,
  width: 900,
  aspect: 1,
};

export const SHOTS: Shot[] = [...catalogue, ...editorial, rough];
