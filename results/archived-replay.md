# Archived outputs under the v5 cost rules

Each model row covers 100 tasks. Exact and rank scores use all 100 tasks, including correct reports of infeasibility. The rank score is a historical comparison. Percentile intervals resample complete query maps 10,000 times with one common set of draws.

## CondRouteBench

| Method | Exact % [95% CI] | Rank % [95% CI] | Valid / feasible | Optimal / feasible | Mean excess % among valid | Correct infeasible |
|---|---|---|---|---|---|---|
| gemma3-4b | 57.00 [33.00, 79.00] | 58.25 [34.25, 80.00] | 63/99 | 57/99 | 1.551 | 0/1 |
| gemma3-4b-fbf | 57.00 [33.00, 79.00] | 58.25 [34.25, 80.00] | 63/99 | 57/99 | 1.551 | 0/1 |
| gpt-5 | 70.00 [55.00, 84.00] | 76.00 [63.25, 88.00] | 84/99 | 70/99 | 1.662 | 0/1 |
| gpt-5-mini | 70.00 [55.00, 84.00] | 76.00 [63.25, 88.00] | 84/99 | 70/99 | 1.662 | 0/1 |
| ministral-3-8b | 57.00 [33.00, 79.00] | 57.75 [33.75, 80.00] | 61/99 | 57/99 | 1.389 | 0/1 |
| qwen3-vl-235b | 54.00 [35.00, 74.00] | 57.00 [37.00, 76.50] | 64/99 | 54/99 | 2.277 | 0/1 |
| duration_only | 55.00 [29.00, 80.00] | 55.75 [29.75, 80.75] | 56/99 | 55/99 | 0.021 | 0/1 |
| keyword_reference_images | 81.00 [71.00, 91.00] | 82.25 [72.00, 91.51] | 86/99 | 81/99 | 0.808 | 0/1 |
| reference | 100.00 [100.00, 100.00] | 100.00 [100.00, 100.00] | 99/99 | 99/99 | 0.000 | 1/1 |

| Method | Original exact / rank % | Paths changed by alignment | Ref. descriptors exact % | Ref. request exact % | Both ref. exact % | Descriptors changed | Routes changed by aggregation | Alternate exact / rank % |
|---|---|---|---|---|---|---|---|---|
| gemma3-4b | 57.00 / 58.25 | 0 | 78.0 | 61.0 | 100.0 | 0 | 0 | 57.00 / 58.25 |
| gemma3-4b-fbf | 57.00 / 58.25 | 0 | 78.0 | 61.0 | 100.0 | 0 | 0 | 57.00 / 58.25 |
| gpt-5 | 70.00 / 76.00 | 0 | 78.0 | 72.0 | 100.0 | 0 | 0 | 70.00 / 76.00 |
| gpt-5-mini | 70.00 / 76.00 | 0 | 78.0 | 73.0 | 100.0 | 0 | 0 | 70.00 / 76.00 |
| ministral-3-8b | 57.00 / 57.75 | 0 | 78.0 | 57.0 | 100.0 | 0 | 0 | 57.00 / 57.75 |
| qwen3-vl-235b | 54.00 / 57.00 | 0 | 78.0 | 60.0 | 100.0 | 0 | 0 | 54.00 / 57.00 |

| Method | Canonical incl. correct empty | Ranked | Feasible unranked | False empty | Constraint violation incl. path on infeasible | Invalid output |
|---|---|---|---|---|---|---|
| gemma3-4b | 57 | 4 | 2 | 0 | 37 | 0 |
| gemma3-4b-fbf | 57 | 4 | 2 | 0 | 37 | 0 |
| gpt-5 | 70 | 11 | 3 | 0 | 16 | 0 |
| gpt-5-mini | 70 | 11 | 3 | 0 | 16 | 0 |
| ministral-3-8b | 57 | 2 | 2 | 0 | 39 | 0 |
| qwen3-vl-235b | 54 | 7 | 3 | 0 | 36 | 0 |
| duration_only | 55 | 1 | 0 | 0 | 44 | 0 |
| keyword_reference_images | 81 | 3 | 2 | 0 | 14 | 0 |
| reference | 100 | 0 | 0 | 0 | 0 | 0 |

| Method | Image field accuracy % | Image macro F1 % | Exact image % | Plan field accuracy % | Exact plan % | Defaults after explicit error |
|---|---|---|---|---|---|---|
| gemma3-4b | 84.2 | 50.8 | 10.5 | 80.0 | 30.0 | 0 |
| gemma3-4b-fbf | 83.6 | 49.8 | 10.5 | 80.0 | 30.0 | 0 |
| gpt-5 | 92.1 | 83.0 | 42.1 | 78.6 | 30.0 | 0 |
| gpt-5-mini | 91.4 | 79.6 | 42.1 | 78.6 | 30.0 | 0 |
| ministral-3-8b | 83.6 | 50.3 | 0.0 | 78.6 | 30.0 | 0 |
| qwen3-vl-235b | 85.5 | 63.6 | 5.3 | 79.1 | 30.0 | 0 |

Among noncanonical outputs, the columns below count which substitutions recover the canonical decision. The categories are mutually exclusive.

| Method | Reference descriptors only | Reference request only | Either substitution | Both required |
|---|---|---|---|---|
| gemma3-4b | 21 | 5 | 0 | 17 |
| gemma3-4b-fbf | 21 | 5 | 0 | 17 |
| gpt-5 | 8 | 13 | 0 | 9 |
| gpt-5-mini | 8 | 13 | 0 | 9 |
| ministral-3-8b | 23 | 1 | 0 | 19 |
| qwen3-vl-235b | 23 | 8 | 1 | 14 |

## KypseliBench

| Method | Exact % [95% CI] | Rank % [95% CI] | Valid / feasible | Optimal / feasible | Mean excess % among valid | Correct infeasible |
|---|---|---|---|---|---|---|
| gemma3-4b-fbf | 62.00 [47.00, 76.00] | 70.00 [56.25, 81.50] | 79/89 | 62/89 | 0.370 | 0/11 |
| gpt-5 | 57.00 [41.00, 74.00] | 65.75 [51.99, 80.25] | 78/89 | 46/89 | 2.724 | 11/11 |
| gpt-5-mini | 49.00 [34.00, 63.00] | 56.25 [45.75, 66.75] | 64/89 | 38/89 | 1.811 | 11/11 |
| qwen3-vl-235b | 72.00 [63.00, 81.00] | 77.50 [70.75, 84.26] | 86/89 | 72/89 | 0.436 | 0/11 |
| duration_only | 52.00 [33.00, 71.00] | 62.00 [46.75, 76.75] | 85/89 | 52/89 | 1.507 | 0/11 |
| keyword_reference_images | 72.00 [61.00, 83.00] | 82.50 [74.50, 89.75] | 84/89 | 62/89 | 0.832 | 10/11 |
| reference | 100.00 [100.00, 100.00] | 100.00 [100.00, 100.00] | 89/89 | 89/89 | 0.000 | 11/11 |

| Method | Original exact / rank % | Paths changed by alignment | Ref. descriptors exact % | Ref. request exact % | Both ref. exact % | Descriptors changed | Routes changed by aggregation | Alternate exact / rank % |
|---|---|---|---|---|---|---|---|---|
| gemma3-4b-fbf | 62.00 / 70.00 | 0 | 52.0 | 66.0 | 100.0 | 190 | 0 | 62.00 / 70.00 |
| gpt-5 | 57.00 / 65.75 | 0 | 82.0 | 54.0 | 100.0 | 110 | 0 | 57.00 / 65.75 |
| gpt-5-mini | 48.00 / 55.75 | 2 | 76.0 | 66.0 | 100.0 | 90 | 0 | 49.00 / 56.25 |
| qwen3-vl-235b | 72.00 / 77.50 | 0 | 80.0 | 78.0 | 100.0 | 0 | 0 | 72.00 / 77.50 |

| Method | Canonical incl. correct empty | Ranked | Feasible unranked | False empty | Constraint violation incl. path on infeasible | Invalid output |
|---|---|---|---|---|---|---|
| gemma3-4b-fbf | 62 | 14 | 3 | 7 | 14 | 0 |
| gpt-5 | 57 | 16 | 16 | 11 | 0 | 0 |
| gpt-5-mini | 49 | 13 | 13 | 25 | 0 | 0 |
| qwen3-vl-235b | 72 | 10 | 4 | 0 | 14 | 0 |
| duration_only | 52 | 18 | 15 | 0 | 15 | 0 |
| keyword_reference_images | 72 | 18 | 4 | 5 | 1 | 0 |
| reference | 100 | 0 | 0 | 0 | 0 | 0 |

| Method | Image field accuracy % | Image macro F1 % | Exact image % | Plan field accuracy % | Exact plan % | Defaults after explicit error |
|---|---|---|---|---|---|---|
| gemma3-4b-fbf | 43.8 | 24.5 | 0.0 | 73.8 | 20.0 | 1 |
| gpt-5 | 31.2 | 21.7 | 0.0 | 86.9 | 20.0 | 0 |
| gpt-5-mini | 29.9 | 19.2 | 0.0 | 84.9 | 16.0 | 0 |
| qwen3-vl-235b | 41.9 | 21.1 | 0.0 | 89.3 | 20.0 | 0 |

Among noncanonical outputs, the columns below count which substitutions recover the canonical decision. The categories are mutually exclusive.

| Method | Reference descriptors only | Reference request only | Either substitution | Both required |
|---|---|---|---|---|
| gemma3-4b-fbf | 14 | 4 | 8 | 12 |
| gpt-5 | 26 | 2 | 0 | 15 |
| gpt-5-mini | 20 | 12 | 9 | 10 |
| qwen3-vl-235b | 13 | 5 | 5 | 5 |

