# CondRoute

How much can a single missed pothole change a route? CondRoute translates a traveler's request and street observations into exclusions and costs. Dijkstra's algorithm finds a minimum-cost route for those inputs. The evaluation checks the returned route against the reference conditions.

## Try a route

Download [docs/index.html](docs/index.html) using **Download raw file** and open the saved file in a browser. It works offline and makes no model calls. On Map 10, change the pothole prediction on e25 to **Yes** and see what happens to the Cautious Cyclist. You can compare six methods across ten maps and ten traveler profiles. The [demo guide](docs/README.md) explains how to rebuild, verify or serve the page as a static site.

## What we found

The [expanded results](results/expanded.md) compare image recognition, route quality and responses to a change on the preferred path. On the fixed two-attribute test, GPT-5 returned 41 optimal paths in 49 solvable cases involving the two hazards. In 197 paired tests where the answer had to change, batched GPT-6.3 Astra handled both conditions correctly in 128 cases, a classifier on frozen CLIP embeddings in 103 and GPT-5 in 79. These experiments answer different questions.

Each of the 1,232 test photographs in the new evaluation has an external human annotation for the field tested. The photograph labels concern visible conditions. Graphs, times and authored preferences determine the reference routes. The original 19-image condition and the 36 Kypseli views remain separate.

## Reproduce the results

Download [CondRoute_replay.zip](CondRoute_replay.zip) and check the [SHA-256 digest](CondRoute_replay.sha256). Extract into a fresh directory, then run these commands at the extracted root with Python 3.11.

```sh
python -m pip install -r requirements.txt
python -B replay.py
python -B verify_revision.py
python -B verify_expanded.py
```

All three checks work offline with saved predictions after dependency installation. They require no account or API credits. The archive includes graphs, authored requests, label manifests, predictions, service measurements, scoring code, intervention pairs and comparison results. Follow the individual experiment instructions in the archive for optional refitting or new paid inference. Use a separate working copy for new runs.

- [Expanded evaluation and interpretation](results/expanded.md)
- [Corrected replay of the archived routes](results/archived-replay.md)
- [Initial matched photograph comparison](results/matched-photographs.md)
- [Initial protocol and baselines](experiments/README.md)

The historical ZIP is retained for comparison. Its evaluator used a flat half point for any stored alternative. The corrected analysis reads the rank rewards of 0.75, 0.50 and 0.25 from the reference files. We also evaluate feasibility, minimum cost and excess cost. No independent user scores are available for those routes.

## Photo sources

The image-free replay omits the original pictures. Obtain photographs from the original providers and consult the credits and selection protocols in the archive.

- [Attain version 1](https://doi.org/10.17632/nykrzdm74f.1) for pothole annotations
- [AlleyFloodNet](https://doi.org/10.3390/electronics14102082) for visible flooding and [the image release](https://www.kaggle.com/datasets/seonyseony/alleyfloodnet)
- [Open Images](https://storage.googleapis.com/openimages/web/download_v7.html) for human-verified traffic congestion and crowd labels, with [dataset description](https://doi.org/10.1007/s11263-020-01316-z)

The graphs and assignments are research materials. A route in this simulation gives no assurance of accessibility or current conditions on a real street.
