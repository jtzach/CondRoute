# Reproducing CondRouteBench

Download [CondRoute_replay.zip](../CondRoute_replay.zip), check [the SHA-256 digest](../CondRoute_replay.sha256) and extract the whole archive. Use Python 3.11 in a fresh environment. From the extracted root run

~~~sh
python -m pip install -r requirements.txt
python -B supplement/verify.py
~~~

Install Node.js for the optional cross-checks of the standalone demo. The following command also tests the historical replay and reconstructs the Kypseli results.

~~~sh
python -B supplement/verify.py --demo --history
~~~

Verification uses saved predictions, measurements and labels. It does not need photographs, model weights, a login or an API key. Keep assertions enabled. Networked experiment scripts require explicit opt-in and may incur charges.

| Look inside the ZIP | Contents |
|---|---|
| supplement/README.md | Protocol, commands, attribution and access to source photographs |
| supplement/data | Ten original graphs, profile definitions, observation assignments and source selection |
| supplement/seoul | Street geometry, map matching, local coverage, candidate paths and sensitivity tests |
| supplement/vision and supplement/astra_ped | Computer vision controls, inference records and the Codex protocol |
| supplement/results | Image fields, route outcomes, inference failures, costs, timings, repeated assignments and uncertainty |
| demo/index.html | Offline trip explorer with all three controlled studies and Kypseli |
| history.zip | Earlier experiments and frozen Kypseli replay |

The [prompts](pedestrian-prompts.json) and [profiles](pedestrian-profiles.json) are provided here for convenience. For the demo source in this repository, docs corresponds to the archive's demo directory. Build from the extracted archive so that the sibling supplement directory is available. See the [results](../results/pedestrian-results.md) and [data licenses](../results/pedestrian-study.md#attribution) before reusing the outputs.

