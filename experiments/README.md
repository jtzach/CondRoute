# Reproducing CondRouteBench

[CondRouteBench](../results/pedestrian-study.md) covers 250 tasks and 1,291 street images across four tracks. The core replay checks 150 tasks on ten controlled graphs using Seoul, WalkScapes (Poland) and SANPO-Real observations. The extended command below also reconstructs the 100 Kypseli tasks on the mapped network in Athens. The comparisons use saved image records. Kypseli references its 36 Mapillary anchors by ID.

The [live route explorer](https://jtzach.github.io/CondRoute/) and [five-minute demo](https://jtzach.github.io/CondRoute/tour/) are the quickest way to try CondRoute. The [800-request language test](https://jtzach.github.io/CondRoute/tour/explorer/) is included in the replay alongside the [route efficiency tables](../efficiency/README.md).

## Compact language test

The [176-request comparison](https://jtzach.github.io/CondRoute/results.html?source=Seoul&tab=Language) includes ten core requests, 30 paraphrases and 136 constructed combinations per parser. Each Astra request used a separate low-effort Codex session. The core used CLI 0.178.0-alpha.5 and the 166 follow-up requests used 0.180.0-alpha.5.1. The released prompt and targets were unchanged.

Inside the replay ZIP, see \`supplement/astra_ped/extension/\` for the follow-up runner, prompt hashes, responses and independent verification. The combined scores are in \`supplement/results/language.csv\`. The [ablations](https://jtzach.github.io/CondRoute/tour/ablation/#language) include all 35 observation settings for the paraphrases. The [per-parser scores](../results/compact-language.csv) and [full configuration summary](../efficiency/controlled_summary.csv) are also available directly.

## Run the replay

Download [CondRoute_replay.zip](../CondRoute_replay.zip), check [the SHA-256 digest](../CondRoute_replay.sha256) and extract the whole archive. Use Python 3.11 in a fresh environment. From the extracted root run

~~~sh
python -m pip install -r requirements.txt
python -B verify_all.py --quick
~~~

Install Node.js for the optional cross-checks of the standalone demo. The following command also tests the historical replay and reconstructs the Kypseli results.

~~~sh
python -B verify_all.py
~~~

Verification uses saved predictions, measurements and labels. It does not need photographs, model weights, a login or an API key. Keep assertions enabled. Networked experiment scripts require explicit opt-in and may incur charges.

| Look inside the ZIP | Contents |
|---|---|
| index.html | Scoring example, aggregate results and links to interactive reports |
| efficiency/ | Reference-cost replay scripts, individual decision scores, pooled comparisons and sensitivity tables |
| evaluation/ and language/ | Matched requests, parser outputs and crossed decisions |
| explorer/ and ablation/ | Offline request explorer and intervention tables |
| supplement/README.md | Protocol, commands, attribution and access to source photographs |
| supplement/data | Ten controlled graphs, profile definitions, observation assignments and source selection |
| supplement/seoul | Street geometry, map matching, local coverage, candidate paths and sensitivity tests |
| supplement/vision and supplement/astra_ped | Computer vision controls, inference records and the Codex protocol |
| supplement/results | Image fields, route outcomes, inference failures, costs, timings, repeated assignments and uncertainty |
| demo/index.html | Offline trip explorer for all four tracks |
| demo/kypseli.json | Network, image anchors, reference paths and evaluated routes for Kypseli |
| history.zip | Earlier experiments and frozen Kypseli replay |

The [prompts](pedestrian-prompts.json) and [profiles](pedestrian-profiles.json) are provided here for convenience. For the demo source in this repository, docs corresponds to the archive's demo directory. Build from the extracted archive so that the sibling supplement directory is available. See the [results](../results/pedestrian-results.md) and [data licenses](../results/pedestrian-study.md#attribution) before reusing the outputs.
