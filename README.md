# CondRoute and CondRouteBench

**Preference-Conditioned Routing on Map Graphs with Street-Level Visual Evidence**

[**Watch the five-minute demo**](https://jtzach.github.io/CondRoute/tour/) · [Open the route explorer](https://jtzach.github.io/CondRoute/) · [Compare results](https://jtzach.github.io/CondRoute/results.html) · [Download the replay](CondRoute_replay.zip)

## CondRoute · The method

Which detours are worth taking? CondRoute interprets a pedestrian’s request, derives street attributes from images or measurements and runs Dijkstra’s algorithm. Requirements remove ineligible streets. Preferences add costs to the remaining streets. Inspect a segment to trace a route decision back to its evidence.

**Try it on [map 06](https://jtzach.github.io/CondRoute/?source=Seoul&map=map_06&profile=A1#explorer).** Compare time-only Dijkstra with the wheelchair profile A1. The 57.5-minute route includes two stretches below 1.5 m. The feasible detour takes 63.5 minutes. Switch to GPT-6.3 Astra and inspect edge e7 to see how a width estimate changes the route.

## CondRouteBench · The benchmark

CondRouteBench brings together **250 routing tasks, 1,291 street images and 20 pedestrian profiles**. Each task pairs a profile with a start and destination. Select a track to open it in the explorer.

[![Four CondRouteBench tracks and one detour. The orange route is wide enough but costs 12 against a minimum of 10. It earns zero exact points, 83.3% efficiency and 20% extra cost.](media/condroutebench.jpg)](https://jtzach.github.io/CondRoute/#scoring)

[Explore the scoring example](https://jtzach.github.io/CondRoute/#scoring) · Illustrations depict the tracks. The experiments use measured or annotated data from the source collections and spatial priors for Kypseli.

| Track | Images | Routing tasks | What it tests |
|---|---:|---:|---|
| [Kypseli, Athens](https://jtzach.github.io/CondRoute/?source=Kypseli#explorer) | 36 | 100 | Ten pedestrian profiles on a mapped network with Mapillary image anchors |
| [Seoul](https://jtzach.github.io/CondRoute/?source=Seoul#explorer) | 514 | 50 | Sidewalk width, slope and pavement quality |
| [WalkScapes, Poland](https://jtzach.github.io/CondRoute/?source=WalkScapes#explorer) | 405 | 50 | Visible greenery, vehicles and people in photographs with human-refined masks |
| [SANPO-Real](https://jtzach.github.io/CondRoute/?source=SANPO#explorer) | 336 | 50 | The same visual preferences in hand-labeled frames from pedestrian videos |
| **Total** | **1,291** | **250** | **Four tracks** |

Kypseli tests ten trips on the Athens network. The three controlled tracks share ten synthetic maps with 336 edges in total. Each track assigns 336 distinct images per draw and tests five profiles per map. Repeated assignments and alternative request wordings reuse the same tasks.

We score each decision against a reference plan and reference observations. Any minimum-cost feasible path is correct, including ties. When no feasible path exists, the correct decision is to report that outcome. These scores measure compliance with the specified objective. They do not establish traveler satisfaction or safe passage.

## How close was a feasible detour?

**Route efficiency** gives partial credit to a feasible walk. Divide the minimum feasible cost by the returned cost using the reference preferences and street conditions. A walk costing 12 instead of 10 earns **83.3% efficiency**. Its exact score is **0/1** and its excess cost is **20%**. The mean includes every planned decision. Correct no-route reports earn 100%. Malformed or missing outputs, false no-route reports and infeasible walks earn zero.

On the first 150 controlled tasks, mandatory requirements alone yield **95 exact decisions and 97.6% efficiency**. Preferences alone yield **126 exact decisions and 84.0% efficiency**. With requirements alone, every error is a feasible detour. The preferences-only run returns 24 infeasible walks.

[Results by track](results/pedestrian-results.md) · [Scoring code and tables](efficiency/README.md) · [Compare routes live](https://jtzach.github.io/CondRoute/#scoring)

## Interpreting a walking request

GPT-6.3 Astra recovered both the required and preferred conditions on **176 of 176 requests**. It matched 10 of 10 core plans, 30 of 30 paraphrases and 136 of 136 constructed combinations. The [compact comparison](https://jtzach.github.io/CondRoute/results.html?source=Seoul&tab=Language) shows each parser’s scores. The [800-request experiment](https://jtzach.github.io/CondRoute/tour/explorer/) separately tests longer descriptions and changes of mind.

## Explore the evidence

- [Study design, scoring and attribution](results/pedestrian-study.md) · [Results and limitations](results/pedestrian-results.md)
- [Persona guide](https://jtzach.github.io/CondRoute/personas.html) · [Compare 800 scripted requests](https://jtzach.github.io/CondRoute/tour/explorer/) · [All ablations](https://jtzach.github.io/CondRoute/tour/ablation/)
- [Photo gallery and credits](https://jtzach.github.io/CondRoute/photos.html#credits) · [Seoul coverage atlas](https://jtzach.github.io/CondRoute/seoul/) · [Website source](https://github.com/jtzach/CondRoute/tree/gh-pages)

The gallery shows 1,255 resized previews from the controlled tracks. For Kypseli the explorer displays the 36 Mapillary image IDs and the associated street attributes. The archive lacks individual photographer credits for those images.

## Replay the core experiments

Extract [CondRoute_replay.zip](CondRoute_replay.zip) and open **index.html** locally. The [standalone demo](docs/index.html) also runs without an API key. Keep [docs/seoul](docs/seoul/) beside it for the geographic coverage study. The [reproduction guide](experiments/README.md) lists the scripts, [prompts](experiments/pedestrian-prompts.json), [profiles](experiments/pedestrian-profiles.json) and [checksum](CondRoute_replay.sha256). The replay includes the 800-request wording study, the four-track scoring tables and the offline explorers.

The release contains derived observations and assignments. Obtain photographs from the original providers and retain the [source credits and licenses](results/pedestrian-study.md#attribution). WalkScapes derivatives are restricted to noncommercial use. Map geometry is derived from © OpenStreetMap contributors under the ODbL.

The earlier hazard experiments, the original supplementary ZIP and the notes named archived-replay, matched-photographs and expanded are historical. The replay includes a frozen history.zip to recover the earlier results and audit Kypseli.
