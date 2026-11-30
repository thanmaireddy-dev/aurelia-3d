# Asset register

Every third-party asset in this repository. Originals are kept out of Git in `asset-sources/`; only optimised, adapted builds are published. Licences were read from the metadata embedded in each downloaded file and match the model's Sketchfab page (checked 30 November 2026).

## Published

### Black Diamond Solitaire Engagement Ring

| Field | Value |
| --- | --- |
| Used for | The Aurelia Solitaire |
| Creator | [Busanello](https://sketchfab.com/busanello) |
| Source | https://sketchfab.com/3d-models/black-diamond-solitaire-engagement-ring-61e45adb7e4a4d0f9f9d6f1375dc8334 |
| Licence | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| Attribution | Required: creator, source, licence and changes. Shown on `/credits` and here. |
| Downloaded format | GLB, 13.6 MB, 406,038 triangles |
| Local file | `frontend/public/models/solitaire.glb` (747 KB, 203,234 triangles) |
| Changes made | Metal simplified with original normals restored, textures and UVs removed, materials replaced at runtime, Meshopt compression. Stone geometry unchanged. |

## Created for this project

- Studio lighting (`frontend/components/viewer/studio-light.ts`)
- Gemstone ray tracing shader (`frontend/components/viewer/gem-material.ts`)
- Illustrations in `frontend/components/drawings/`, scheduled for replacement by renders

## Rejected

- Models whose descriptions say they reproduce retail jewellery from photographs. A modeller's licence cannot grant rights to another designer's piece.
- CGTrader models. The royalty-free terms require measures that stop end users obtaining the model, which a web viewer cannot provide.
- Other people's designs on iJewel. Its terms give no right to embed or copy them.
