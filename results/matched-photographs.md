# Matched photograph results

The original 100 synthetic tasks are reused. The photograph condition fixes five controlled attributes and estimates potholes and visible flooding from separate photos. This is a designed assignment on synthetic maps. The human annotations supply street conditions, while the path and its cost come from a reference solver using authored preferences.

## What changes in routing?

The fixed-rule comparison covers 49 solvable tasks whose authored rules use the photographed attributes. The text comparison covers 99 solvable tasks. The text parser is a keyword matcher for both classifiers and for the clear-street control. Each generative model also compiles its own ten persona descriptions. The last column requires a correct outcome in both conditions of a single-edge flood intervention.

| Image source | Valid /49, fixed | Optimal /49, fixed | Valid /99, text | Optimal /99, text | Correct flood pairs /45 |
|---|---:|---:|---:|---:|---:|
| Both hazards absent | 37 | 37 | 77 | 75 | 0 |
| HOG and LBP + linear SVM | 35 | 19 | 71 | 59 | 23 |
| CLIP + logistic regression | 30 | 18 | 62 | 51 | 45 |
| Gemma 3 4B | 19 | 11 | 45 | 44 | 33 |
| GPT-5 | 41 | 41 | 81 | 77 | 43 |

With fixed rules, GPT-5 improves on the negative control by 4 of 49 valid routes. The paired map-bootstrap interval for the difference includes zero (0.0 to 20.8 percentage points). With GPT-5 visual decisions, swapping the language model for keyword parsing leaves the optimal count at 77. These controlled comparisons do not establish an advantage for a learned preference parser.

## What changes in recognition?

Positive-class F1 is reported on all eligible test images. The routing pool contains only 21 positive road photos among 336, so false positives can remove many usable paths.

| Method | Attain, 847 images | AlleyFloodNet, 233 images |
|---|---:|---:|
| HOG and LBP + linear SVM | 0.380 | 0.774 |
| CLIP + logistic regression | 0.427 | 0.988 |
| Gemma 3 4B | 0.326 | 0.886 |
| GPT-5 | 0.385 | 0.962 |

A frozen CLIP encoder with a trained linear head achieved the highest F1 on both complete image sets. Its 124 false pothole alarms on the routing subset help explain why a higher full-set F1 did not translate into better routes. The classifiers use training labels. GPT-5 and Gemma use fixed zero-shot prompts. This comparison therefore involves different training regimes.

The available evidence includes per-image decisions, route outputs, failure labels, spans of within-label reassignments, timing, costs and the paired tests in the [replay archive](../CondRoute_replay.zip). See [the original benchmark replay](archived-replay.md) for all 1,000 archived outputs.
