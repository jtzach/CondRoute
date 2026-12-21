# CondRouteBench · Four tracks, one benchmark

[CondRoute](https://jtzach.github.io/CondRoute/) computes a route from street observations and a pedestrian’s request. [CondRouteBench](https://jtzach.github.io/CondRoute/#benchmark) tests that decision against a specified plan and reference street conditions. The benchmark includes 250 tasks across 1,291 images. Each task has a pedestrian profile, a start and a destination on a particular track.

| Track | Images | Assigned images | Tasks | Reference information |
|---|---:|---:|---:|---|
| [Kypseli, Athens](https://jtzach.github.io/CondRoute/?source=Kypseli#explorer) | 36 | 36 | 100 | Spatial priors on the mapped network |
| [Seoul](https://jtzach.github.io/CondRoute/?source=Seoul#explorer) | 514 | 336 | 50 | Measured width, running slope, cross slope and majority pavement grade |
| [WalkScapes, Poland](https://jtzach.github.io/CondRoute/?source=WalkScapes#explorer) | 405 | 336 | 50 | Street photographs with human-refined semantic masks |
| [SANPO-Real](https://jtzach.github.io/CondRoute/?source=SANPO#explorer) | 336 | 336 | 50 | Hand-labeled frames from 40 pedestrian recordings |
| **Total** | **1,291** | **1,044** | **250** | |

Assigned images count distinct images used for the fixed Kypseli network and one draw of each controlled track.

### How the tasks are built

- **Kypseli** pairs ten trips with ten profiles on a mapped network of 91 nodes and 153 sidewalk segments. The 36 Mapillary image anchors supply 173 assignments. Several segments share photographs. The reference uses spatial rules. The explorer displays image IDs and street attributes because per-image photographer credits are unavailable.
- **Seoul, WalkScapes and SANPO-Real** share ten controlled maps with 336 edges, fixed endpoints and simulated travel times. We assign one distinct image per edge in each track. Five access profiles use Seoul measurements. Five visual profiles run on both WalkScapes and SANPO-Real. The controlled routes combine photographs from different streets.

### How a decision is scored

![A pedestrian needs at least 1.5 m of width. A shortcut fails. A feasible path with cost 12 against an optimum of 10 earns 83.3% efficiency with 20% excess cost.](../media/condroutebench.jpg)

In this illustrative example, a 1.2 m shortcut violates a 1.5 m requirement. With a minimum feasible cost of 10, a route costing 12 scores zero for exact correctness, earns 83.3% efficiency and has 20% excess cost. The scenes are conceptual illustrations created with the image tool in OpenAI Codex. The diagram does not supply experimental observations.

1. **Build the reference.** Apply the authored plan to the reference street attributes. Remove segments that violate requirements. On the controlled maps, the cost of each remaining segment is `minutes × (1 + weight × fraction of preferences missed)`. At weight 0.5, a ten-minute segment missing one of two preferences costs 12.5 equivalent minutes. Kypseli uses fixed penalties in equivalent minutes based on the degree of deviation from each preference.
2. **Run the method.** Vary the street estimator, request parser or routing procedure on the same task. The [comparisons](https://jtzach.github.io/CondRoute/tour/ablation/) also fix individual components at reference values to isolate their effects.
3. **Check the answer.** Evaluate a returned path against the reference requirements and costs. Accept every feasible minimum-cost path, including ties. If the destination is unreachable, count a no-route report as correct. For a feasible path, report excess cost as `100 × (path cost − minimum cost) / minimum cost`. For each valid path, route efficiency is 100 × (minimum feasible cost / returned cost). Every tied optimum and correct no-route report earns 100%. Invalid or missing outputs, infeasible walks and incorrect no-route reports earn zero. We average per-task efficiency over every planned decision. Mean excess cost uses only feasible walks. [Replay these calculations](../efficiency/README.md). The scoring rule measures agreement with the specified objective. Travelers did not rate the paths.

The controlled comparison uses the first image assignment and a weight of 0.5. We also evaluate 100 assignments per source, including the first, at weights 0.25, 0.5 and 1.0. These exploratory sensitivity tests reuse maps and photographs. Likewise, the [800 scripted requests](https://jtzach.github.io/CondRoute/tour/explorer/) vary wording while preserving the ten controlled plans. Neither repetition increases the 250-task total.

### Why use constructed assignments even for Seoul?

The [coverage explorer](https://jtzach.github.io/CondRoute/seoul/index.html?geometry) shows why the geotagged samples do not suffice to compare complete routes. Restricting local support to ten metres along the same unbranched link in either direction covers 1.49 of 18.76 km of mapped pedestrian links. None of the supported subgraphs contain a cycle under our 36 same-chain settings. We do not extrapolate sidewalk measurements through unknown junctions or across a road. The measured attributes are useful for controlled tests of route selection. They do not certify a continuous walk in Seoul.

### Attribution

The [Seoul sidewalk photographs and measures](https://doi.org/10.5281/zenodo.22908353) are from [Lieu et al.](https://arxiv.org/abs/2609.17882), Zenodo 22908353 (CC0). Map geometry is derived from [© OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0. The Athens track uses [Mapillary](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data) image identifiers. [SANPO-Real](https://github.com/google-research-datasets/sanpo_dataset) is from Waghmare et al. under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [WalkScapes Dataset](https://doi.org/10.3390/app16199781) © 2026 Kacper Chabros et al. is licensed under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). Derived WalkScapes material is for noncommercial use. We filter and aggregate labels, make binary comparisons and assign photographs to graphs. The offline archive contains derived data. Obtain the photographs from their providers.
