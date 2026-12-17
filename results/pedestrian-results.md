# CondRouteBench results

The table gives correct decisions out of 50 per source on the first assignment with weight 0.5. Each column uses ten fixed maps and five profiles. All methods here receive the same authored preference plans. A correct answer achieves minimum reference cost on a feasible path or correctly reports that no feasible route exists. Missing outputs count against the method. Results conditional on readable records are reported separately.

| Method | SANPO-Real | WalkScapes | Seoul observations |
|---|---:|---:|---:|
| Time alone | 32 | 24 | 21 |
| HOG and HSV with an SVM | 32 | 31 | 18 |
| CLIP with a classifier | 36 | 29 | 19 |
| SegFormer-B0 | 39 | 43 | — |
| Gemma 3 4B | 23 | 20 | 2 |
| GPT-5-mini | 19 | 12 | 18 |
| GPT-5 | 32 | 29 | 18 |
| GPT-6.3 Astra via Codex | 47 | 39 | 31 |
| Measured width and slopes, default pavement grade | — | — | 48 |

**Visual preferences.** Astra recovers 15 of the 18 SANPO optima missed by time alone. On WalkScapes, segmentation obtains four more optima than Astra. Neither source measures perceived comfort directly. The masks support visible proportions of greenery, motor vehicles and people.

**Access constraints.** On Seoul, 45 tasks admit a feasible path and five have none. Astra finds 27 reference optima and correctly reports four infeasible tasks. It accepts 131 of 148 observations above the two-degree cross-slope limit. Supplying measured geometry and treating pavement as grade A gives 43 optima and five correct no-route decisions. We did not use the semantic segmenter to estimate metric geometry.

**Missing predictions.** The primary analysis requires complete map observations. A single missing vector affects all five requests on that map. Gemma leaves 45 Seoul tasks without a complete input. A separate SVM fallback raises GPT-5-mini from 49 to 66 correct decisions across the 150 tasks.

**Interpreting the comparison.** The keyword parser already recovers all ten authored core plans. When asked to return a walk from eligible links and known costs, GPT-5 reaches 129 of 150 correct decisions at low effort. The deterministic solver reaches 150. Direct generation results depend on the prompt, effort and output limits. Astra uses batches of up to eight photographs. The image-level comparison includes a separate single-photo consistency check.

**Transfer and coverage.** The same maps recur across sources and profiles. The replay includes 100 photo assignments per source and three weights, with uncertainty estimated by resampling maps. These are sensitivity tests. In the real Seoul study, none of 6,831 junction pairs with a qualifying alternative have local photo support along at least half of both selected paths. We therefore assign the Seoul observations to the controlled graphs for routing. The 100 Kypseli tasks retain their original reference priors and are reported separately.

[Study and licenses](pedestrian-study.md) · [Replay instructions](../experiments/README.md) · [Offline archive](../CondRoute_replay.zip)

