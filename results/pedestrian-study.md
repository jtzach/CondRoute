# CondRouteBench · Pedestrian study

We keep ten maps, all 336 durations, and their ten fixed origin–destination pairs. The mapped Kypseli case keeps the original 36 image anchors and 100 requests. The historical road-hazard experiment stays in the archive. The pedestrian study has three distinct sources.

| Source | Photographs for perception | First assignment | Use |
|---|---:|---:|---|
| [Seoul](https://doi.org/10.5281/zenodo.22908353) | 514 | 336 | Measured widths, along and across slopes, majority pavement grade |
| [SANPO-Real](https://github.com/google-research-datasets/sanpo_dataset) | 336 | 336 | Human semantic masks from 40 recordings |
| [WalkScapes](https://doi.org/10.3390/app16199781) | 405 | 336 | Polish scenes with human-refined masks |

The first assignment uses 50 trips per source. The five access profiles use Seoul, while the same five visual profiles are tested on both mask collections. A reference optimum is computed from an authored rule and the source labels. Nobody judged the routes. The penalty weight is 0.5. We check 0.25 and 1.0, and compare 100 assignments per source including the first. These repetitions reuse maps and photos. The choices were exploratory and are not a preregistration.

### Why use constructed assignments even for Seoul?

The [coverage explorer](../docs/seoul/index.html?geometry) shows why the geotagged samples do not suffice to compare complete routes. Restricting local support to ten metres along the same unbranched link in either direction covers 1.49 of 18.76 km of mapped pedestrian links. None of the supported subgraphs contain a cycle under our 36 same-chain settings. We do not extrapolate sidewalk measurements through unknown junctions or across a road. The measured attributes are useful for controlled tests of route selection. They do not certify a continuous walk in Seoul.

### Attribution

Seoul sidewalk photographs and measures are from [Lieu et al.](https://arxiv.org/abs/2609.17882), Zenodo 22908353 (CC0). Map geometry is derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. SANPO-Real is from Waghmare et al. under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). WalkScapes Dataset © 2026 Kacper Chabros et al. is licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Derived WalkScapes material is for noncommercial use. We filter and aggregate labels, make binary comparisons and assign photographs to graphs. No raw photos are distributed here.

