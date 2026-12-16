# How do errors in street observations change a route?

A missed pothole can invalidate a route. A false alarm can remove the only usable connection. We tested both effects by keeping the maps and traveler rules fixed, changing the visual evidence and recomputing the least costly feasible path. [Try it in the route explorer](../docs/README.md).

## Reference data

| Target | Test judgments | Positive | Interpretation |
|---|---:|---:|---|
| Pothole | 847 | 163 | At least one annotated pothole box in Attain |
| Flood | 233 | 124 | Visible flooding in AlleyFloodNet after duplicate filtering |
| Congestion | 83 | 37 | Explicitly verified in Open Images |
| Crowd | 70 | 50 | Explicitly verified in Open Images, used as a proxy for high pedestrian density |

One Open Images photograph has two labels, yielding 1,232 distinct test photos. We keep explicit negatives and exclude unknown Open Images labels. Each picture is matched to an existing synthetic attribute. The photos can show unrelated locations. A label cannot establish flood depth, speed, passability or traveler satisfaction. Neither original benchmark is relabeled.

## Fixed trip versus forced change

| Method | Pothole F1 (%) | Flood F1 (%) | Valid / 49 | Optimal / 49 | Both states correct / 197 |
|---|---:|---:|---:|---:|---:|
| Assume both absent | — | — | 37 | 37 | 0 |
| HOG/LBP + linear SVM | 38.0 | 77.4 | 35 | 19 | 85 |
| Frozen CLIP + logistic regression | 42.7 | 98.8 | 30 | 18 | 103 |
| Gemma 3 4B | 32.6 | 88.6 | 19 | 11 | 34 |
| GPT-5 | 38.5 | 96.2 | 41 | 41 | 79 |
| GPT-6.3 Astra via Codex | 57.2 | 95.8 | 34 | 30 | 128 |

**Fixed trips.** The two-attribute routing comparison uses 474 photographs on 336 segments. Five profiles use at least one of these fields, for 50 tasks of which 49 are solvable. The difference in valid routes for GPT-5 versus assuming both hazards absent is 8.2 percentage points with a paired 95% map bootstrap interval of 0.0 to 20.8. The interval includes zero. We observed 28–48 valid Astra routes and 34–47 valid GPT-5 routes across 100 within-class assignments.

**Forced changes.** Of 29 flooded segments, 25 were already closed. Removing the flood flags alone changes none of the reference decisions. We therefore paired observations of one segment in two states, keeping all other inputs at reference values. The 277 pairs share 82 road segments. In 150 pairs the traveler must detour, 47 lose all feasible routes and 80 retain the optimum. The final column scores both decisions together on the 197 cases requiring change. Astra exceeds CLIP by 12.7 percentage points with a paired 95% interval of 1.0 to 23.8. The comparison is exploratory and conditional on the chosen images and maps. Reusing an edge for several profiles does not create independent streets.

**Protocol.** Trained classifiers use labeled examples. Prompted systems see no labeled examples. GPT-5 and Gemma receive individual photos. Astra receives up to eight shuffled photographs in a Codex session. Of 32 individual repeats, 30 agreed with the batched label. Interface, batching and supervision differ across methods. The results describe these configurations.

## Adding congestion and crowds

For each of 100 additional assignments, we use 591 or 592 unique photos, including the original 474. With the same GPT-5 pothole and flood predictions, assuming congestion and crowds absent gives 84 optimal routes on 99 solvable tasks. Estimating both new fields yields a median of 77, with a range of 65–84. A false alarm can trigger an unnecessary diversion. The all-four-absent control obtains 81. The extra fields have low prevalence on the maps. The local fits for these fields are exploratory five-fold out-of-fold predictions grouped by contributor. The archive also contains a separate fit trained only on validation examples.

## Interpreting traveler requests

With GPT-5 image predictions and the ten original requests, both GPT-5 and the keyword parser attain 77 optimal paths on 99 solvable tasks. Controlled language probes test 64 target plans across 192 trials, including paraphrases and explicit indifference. GPT-5 recovers 192 plans, Gemma 184 and the original keyword parser 66. A rule written for these templates also recovers all 192. These targets follow from construction. A reader study would be required to measure independent human interpretations.

## Reproduction

See the [three offline checks](../README.md#reproduce-the-results) and the [archive](../CondRoute_replay.zip). The directories `astra/`, `interventions/`, `attribute/` and `extra/` document the new comparisons. The additional schema test measures response structure and delivery on 36 separate validation photographs. It does not evaluate whether the descriptions are correct.
