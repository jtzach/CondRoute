# CondRouteBench results

The [four tracks](pedestrian-study.md) cover **250 routing tasks and 1,291 street images**. We evaluate 150 tasks on the controlled maps and 100 on the mapped Kypseli network. The reference observations and penalty rules differ, so we report the tracks individually. [Explore the decisions and their street evidence](https://jtzach.github.io/CondRoute/results.html).

### Exact decisions and route efficiency

Each cell gives **exact decisions out of 50 / mean efficiency** on the first assignment with specified plans and preference weight 0.5. Efficiency counts missing and infeasible returns as zero. A correct no-route report earns 100%. A dash marks an inapplicable setting.

| Street observations | SANPO-Real | WalkScapes | Seoul |
|---|---:|---:|---:|
| Travel time only | 32 / 98.28% | 24 / 95.92% | 21 / 49.41% |
| HOG + HSV SVM | 32 / 97.35% | 31 / 97.19% | 18 / 50.91% |
| CLIP + logistic | 36 / 97.58% | 29 / 97.56% | 19 / 50.17% |
| SegFormer-B0 | 39 / 99.27% | 43 / 99.32% | — |
| Gemma 3 4B | 23 / 95.32% | 20 / 94.84% | 2 / 4.00% |
| GPT-5-mini | 19 / 67.44% | 12 / 57.53% | 18 / 41.51% |
| GPT-5 | 32 / 97.94% | 29 / 96.49% | 18 / 47.21% |
| GPT-6.3 Astra | 47 / 99.58% | 39 / 99.42% | 31 / 72.91% |
| Measured geometry | — | — | 48 / 99.64% |
| Geometry and Astra grade | — | — | 48 / 99.71% |

On SANPO-Real, Astra finds eight more optima than SegFormer, yet the difference in mean efficiency is just 0.31 percentage points (paired 95% interval −0.03 to 0.66). On Seoul, measured geometry with grade A everywhere reaches 99.64% efficiency against 72.91% for Astra alone. These scores assess the specified objective. They do not establish safe passage.

On the 100 Kypseli tasks, keyword rules with reference observations and Qwen3-VL-235B both make 72 exact decisions. The rules reach 93.34% efficiency and Qwen reaches 85.64%. Qwen returns a walk on every impossible trip.

With reference observations across 12,000 repeated decisions per parser, mean efficiencies are 85.75% for keywords, 90.42% for context rules, 98.97% for GPT-5 and 99.9995% for Astra (11,999 exact). [See the calculations and all comparison files](../efficiency/README.md).

### Controlled tracks · Seoul, WalkScapes (Poland) and SANPO-Real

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

**Transfer and coverage.** The same maps recur across sources and profiles. The replay includes 100 photo assignments per source and three weights, with uncertainty estimated by resampling maps. These are sensitivity tests. In the real Seoul study, none of 6,831 junction pairs with a qualifying alternative have local photo support along at least half of both selected paths. We therefore assign the Seoul observations to the controlled graphs for routing. The [Seoul atlas](https://jtzach.github.io/CondRoute/seoul/) shows the measured coverage.

### Mapped track · Kypseli, Athens

The [Kypseli track](https://jtzach.github.io/CondRoute/?source=Kypseli#explorer) uses 36 fixed Mapillary anchors, ten trips and ten profiles. Its 100 tasks include 89 with a feasible path and 11 without one under the reference rules. The replay uses the same cost convention for search and scoring.

| Method | Optimal paths / 89 | Correct no-route decisions / 11 | Correct decisions / 100 |
|---|---:|---:|---:|
| Time alone | 52 | 0 | 52 |
| Gemma 3 4B, field by field | 62 | 0 | 62 |
| GPT-5-mini | 38 | 11 | 49 |
| GPT-5 | 46 | 11 | 57 |
| Qwen3-VL-235B | 72 | 0 | 72 |

These counts come from `demo/kypseli.json` in the replay ZIP. A method can find many optimal paths on solvable tasks and still propose a path when no feasible route exists. The [dashboard](https://jtzach.github.io/CondRoute/results.html?source=Kypseli) separates both outcomes.

### Request wording

GPT-6.3 Astra recovered both the required and preferred conditions on **176 of 176 requests**. It matched 10 of 10 core plans, 30 of 30 paraphrases and 136 of 136 constructed combinations. With reference street observations, Astra’s paraphrase plans led to 450 correct route decisions out of 450 (100.00% mean efficiency). The 450 decisions reuse 150 tasks. The combinations test parsing alone. [Compare all parsers](https://jtzach.github.io/CondRoute/results.html?source=Seoul&tab=Language) or [inspect the route ablations](https://jtzach.github.io/CondRoute/tour/ablation/#language).

The [interactive language test](https://jtzach.github.io/CondRoute/tour/explorer/) compares 800 scripted requests expressing ten plans. Keyword rules recover 324 plans, context rules 487, GPT-5-mini 639, GPT-5 749 and GPT-6.3 Astra 799. These are counts of exactly recovered plans. The routing evaluations reuse the 150 controlled tasks. The offline archive includes both language experiments.

[Study and licenses](pedestrian-study.md) · [Replay instructions](../experiments/README.md) · [Offline archive](../CondRoute_replay.zip)
