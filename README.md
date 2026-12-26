# CondRoute and CondRouteBench

**Preference-Conditioned Routing on Map Graphs with Street-Level Visual Evidence**

[**Watch the five-minute demo**](https://jtzach.github.io/CondRoute/tour/) · [Compare routes](https://jtzach.github.io/CondRoute/) · [Code and data](https://github.com/jtzach/CondRoute/tree/codex/condroute-revision-2026-12) · [Results](https://jtzach.github.io/CondRoute/results.html)

The fastest route takes 57.5 minutes, but two sidewalk segments are too narrow for a pedestrian who needs 1.5 m of clear width. [Try the six-minute detour](https://jtzach.github.io/CondRoute/?source=Seoul&map=map_06&profile=A1#explorer) and inspect the streets that change the decision.

## CondRoute · The method

CondRoute translates a walking request into requirements and preferences. It uses street images or measurements to describe each segment, excludes segments that violate requirements and adds a cost for missed preferences. Dijkstra’s algorithm finds the lowest-cost feasible route for those inputs.

## CondRouteBench · The benchmark

CondRouteBench brings together **250 routing tasks and 1,291 street images**. Each task pairs a pedestrian profile with a start and destination. Select a track to open its interactive map.

[![Four CondRouteBench tracks and one detour. The orange route is wide enough but costs 12 against a minimum of 10. It earns zero exact points, 83.3% efficiency and 20% extra cost.](media/condroutebench.jpg)](https://jtzach.github.io/CondRoute/#scoring)

[Explore the scoring example](https://jtzach.github.io/CondRoute/#scoring) · Illustrations depict the tracks. The experiments use measured or annotated data from the source collections and spatial priors for Kypseli.

| Track | Images | Routing tasks | What it tests |
|---|---:|---:|---|
| [Kypseli, Athens](https://jtzach.github.io/CondRoute/?source=Kypseli#explorer) | 36 | 100 | Ten pedestrian profiles on a mapped network with Mapillary image anchors |
| [Seoul](https://jtzach.github.io/CondRoute/?source=Seoul#explorer) | 514 | 50 | Sidewalk width, slope and pavement quality |
| [WalkScapes, Poland](https://jtzach.github.io/CondRoute/?source=WalkScapes#explorer) | 405 | 50 | Visible greenery, vehicles and people in photographs with human-refined masks |
| [SANPO-Real](https://jtzach.github.io/CondRoute/?source=SANPO#explorer) | 336 | 50 | The same visual preferences in hand-labeled frames from pedestrian videos |
| **Total** | **1,291** | **250** | **Four tracks** |

Kypseli uses the mapped network in Athens. The other three tracks use the same ten controlled maps, each with a fixed trip and five profiles per track. The [gallery](https://jtzach.github.io/CondRoute/photos.html) shows 1,255 images. The 36 Kypseli photographs appear as image IDs because individual credits are unavailable.

The benchmark scores routes against the specified preferences and reference street conditions. It accepts all equally optimal routes and correct reports that no feasible route exists. The demo is for research and cannot establish the safety of a real walk.

## How close was a feasible detour?

**Route efficiency** gives partial credit to a feasible walk. Divide the minimum feasible cost by the returned cost using the reference preferences and street conditions. A walk costing 12 instead of 10 earns **83.3% efficiency**. Its exact score is **0/1** and its excess cost is **20%**. The mean includes every planned decision. Correct no-route reports earn 100%. Malformed or missing outputs, false no-route reports and infeasible walks earn zero.

On the first 150 controlled tasks, mandatory requirements alone yield **95 exact decisions and 97.6% efficiency**. Preferences alone yield **126 exact decisions and 84.0% efficiency**. With requirements alone, every error is a feasible detour. The preferences-only run returns 24 infeasible walks.

[Results by track](https://github.com/jtzach/CondRoute/blob/codex/condroute-revision-2026-12/results/pedestrian-results.md) · [Scoring code and tables](https://github.com/jtzach/CondRoute/blob/codex/condroute-revision-2026-12/efficiency/README.md) · [Compare routes live](https://jtzach.github.io/CondRoute/#scoring)

## Interpreting a walking request

GPT-6.3 Astra recovered both the required and preferred conditions on **176 of 176 requests**. It matched 10 of 10 core plans, 30 of 30 paraphrases and 136 of 136 constructed combinations. The [compact comparison](https://jtzach.github.io/CondRoute/results.html?source=Seoul&tab=Language) shows each parser’s scores. The [800-request experiment](https://jtzach.github.io/CondRoute/tour/explorer/) separately tests longer descriptions and changes of mind.

## Explore and reproduce

- [Study design, route scoring and image credits](https://github.com/jtzach/CondRoute/blob/codex/condroute-revision-2026-12/results/pedestrian-study.md)
- [Profiles](https://jtzach.github.io/CondRoute/personas.html) · [800 ways to phrase a request](https://jtzach.github.io/CondRoute/tour/explorer/) · [All ablations](https://jtzach.github.io/CondRoute/tour/ablation/)
- [Replay instructions](https://github.com/jtzach/CondRoute/blob/codex/condroute-revision-2026-12/experiments/README.md) · [Download the offline replay](https://github.com/jtzach/CondRoute/raw/refs/heads/codex/condroute-revision-2026-12/CondRoute_replay.zip)

Use the [research branch](https://github.com/jtzach/CondRoute/tree/codex/condroute-revision-2026-12) for the four-track study. The supplementary ZIP on this default branch preserves an earlier experiment.
