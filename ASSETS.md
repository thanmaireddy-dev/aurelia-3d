# Asset register

Every third-party asset in this repository. Originals are kept out of Git in `asset-sources/`. Only adapted, optimised builds are published.

All models are **[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)**: sharing and adapting are allowed, including commercially, with credit, a licence link and a note of changes. The licence was read from the metadata inside each downloaded file (30 November 2026). Credit appears here and on the site at `/credits`.

| Used for | Original | Creator | Published file |
| --- | --- | --- | --- |
| The Reverie Ring | [Gem Ring2](https://sketchfab.com/3d-models/gem-ring2-ecf2c089271b4f11a34714042c6ff687), adapted by its author from [Ring](https://sketchfab.com/3d-models/ring-79815758886049699dcc60eb472c871f) by Diana123456 (Thunk3D scanner), also CC BY 4.0 | [chiwei](https://sketchfab.com/chiwei2333) | `models/gem_ring2.glb` |
| The Nocturne Pendant | [932 - Pendant](https://sketchfab.com/3d-models/932-pendant-75103c2f09b74d0ebc77ed2cff94b3d8) | [Lizardsking](https://sketchfab.com/lizardsking) | `models/pendant.glb` |
| The Aurelia Solitaire | [Black Diamond Solitaire Engagement Ring](https://sketchfab.com/3d-models/black-diamond-solitaire-engagement-ring-61e45adb7e4a4d0f9f9d6f1375dc8334) | [Busanello](https://sketchfab.com/busanello) | `models/solitaire.glb` |
| The Seraphine Earrings | [Earrings 001](https://sketchfab.com/3d-models/earrings-001-72b8f6adbb844a20980bc5c90d788961) | [N.ahmad](https://sketchfab.com/N.ahmad) | `models/earrings.glb` |
| The Solenne Chain | [Necklace_01 - Free](https://sketchfab.com/3d-models/necklace-01-free-e8f2c75bb613455f907221e7c95b95ff) | [ucukcontorian](https://sketchfab.com/ucukcontorian) | `models/necklace_01.glb` |
| The Celeste Ring | [Engagement Ring](https://sketchfab.com/3d-models/engagement-ring-c33773298a344e528c8d4c5d9b7e6a8c) | [yuta](https://sketchfab.com/yuanzhengyang) | `models/engagement_ring.glb` |
| The Étoile Bangle | [Bangle_01 - Free](https://sketchfab.com/3d-models/bangle-01-free-4d0f3e0f8e7548a8b95a914a65ffef39) | [ucukcontorian](https://sketchfab.com/ucukcontorian) | `models/bangle.glb` |
| Uncut stones image | [Jewels Galore!](https://sketchfab.com/3d-models/jewels-galore-14b6b6c16d934f94ad387a58db655378) (crystals only) | [Friendly Ninja 27](https://sketchfab.com/Starovoytovm.20) | `models/rough_stones.glb` |

Published files are in `frontend/public/`. All were downloaded as GLB.

## Changes made

Meshes sorted into metal, stones and pearls; metal simplified with its original normals restored; small stones reduced to their facets; pearls smoothed; textures removed; materials replaced at runtime; Meshopt compression. `frontend/scripts/` holds the exact process. Images in `public/renders/` are rendered from these models.

## Created for this project

Studio lighting, gemstone and small-stone shaders, product names and all copy.

## Known limit

A CC BY licence covers the modeller's work. It cannot prove that the jewellery design itself is original. Models were screened for recognisable or stated copies, and the scan behind Gem Ring2 does not name the maker of the ring that was scanned.

## Rejected

- Models whose descriptions say they reproduce retail jewellery from photographs.
- Models named after, or closely resembling, an established jewellery house.
- CGTrader models: the royalty-free terms require measures that stop end users obtaining the model, which a web viewer cannot provide.
- Other people's designs on iJewel: its terms give no right to embed or copy them.
