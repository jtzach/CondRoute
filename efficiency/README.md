# Route efficiency

Each row uses the stated profile, original endpoints and reference edge costs. The exact decision score remains the primary outcome. For each task we assign a second score on a 0–100 scale.

- A feasible walk earns 100 × (minimum feasible cost / returned cost). All tied minima earn 100.
- If no feasible walk exists, only a correct no-route response earns 100.
- An infeasible walk, a false claim of infeasibility, a disconnected path, a missing prediction or a malformed response earns zero.

The mean uses every planned decision within that configuration. For a route costing 12 against a minimum of 10 the exact score is 0, efficiency is 83.33% and excess cost is 20%. For a valid walk the equivalent calculation is 100 / (1 + excess_pct / 100). Applying it to the mean excess would lose the individual ratios and omit failures. The scripts use individual reference costs before rounding.

[Download the complete offline replay](../CondRoute_replay.zip) for the raw route rows, larger CSV tables, inputs and all required modules. The scripts here run in the extracted replay. This directory also exposes compact summary tables for browsing.

## Results and audit trail

| Comparison | Files in this folder | Unit |
|---|---|---|
| Core, controls and substitutions | controlled_summary.csv, controlled_profiles.csv, controlled_decisions.csv | 741 configurations, 64,970 decisions |
| Requirements and preferences | controlled_components.csv | By track and pooled over 150 tasks |
| Direct edge generation | controlled_direct.csv | Three settings, each on 150 tasks |
| First assignment | controlled_primary.csv, controlled_primary_profiles.csv, controlled_routes.csv | 4,420 decisions across 90 groups |
| Paired effects | controlled_intervals.csv | 10,000 paired map resamples per contrast |
| Diagnostics | controlled_robustness.csv | Common subsets, missing records and substitutions |
| Weights and photo draws | controlled_sensitivity.csv, controlled_distribution.csv | 12,000 groups, 576,000 decisions across three weights and 100 draws |
| Wording and image inputs | language.csv, language_decisions.csv | 800,000 decisions across all eight parser settings and applicable visual inputs |
| Wording diagnostics | language_levels.csv, language_paired.csv, language_vocabulary.csv, language_distractors.csv, language_frames.csv | Paired conditions, controls, filtered criteria, 20-frame resampling |
| Kypseli | kypseli.csv, kypseli_decisions.csv | 19 configurations, each on 100 tasks |

These analyses overlap. Totals include repeated use of the same tasks and cannot be summed as independent walks. The mapped case uses the stated spatial priors. The archive of earlier rank-based experiments remains separate. Fields such as F1, parser agreement and latency have no returned route to grade.

The language replay reuses solutions keyed by source, vision, profile, plan_id and map. Join evaluation/results/parsed.csv by profile and plan_id to recover the request multiplicities. In language.csv select a single level, profile and source (or each “all” subtotal). For SegFormer use “visual” and for geometry use “Seoul”. The levels and sources overlap. The paired and frame files give differences in percentage points. Values displayed to one or two decimals can round near-perfect results to 100. Consult the exact counts and high-precision CSV files for those cases.

## Reproduce

From the extracted root run the following commands with Python 3.11 and assertions enabled. Remove --check to regenerate only the corresponding efficiency files. No API credentials, downloads or model calls are needed.

```
python -B efficiency/controlled.py --check
python -B efficiency/language.py --check
python -B efficiency/kypseli.py --check
```

