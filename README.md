# CondRoute experiments

This branch preserves the original study and documents the evaluation of preference-conditioned routing with street-level images. It keeps the ten synthetic maps, the ten origin–destination queries in Kypseli and both catalogs of traveler profiles.

## Reproduce the results

[Download the image-free replay archive](CondRoute_replay.zip) and verify its [SHA-256 checksum](CondRoute_replay.sha256). Extract into a fresh directory. From its root, use a Python 3.11 environment and run:

```sh
python -m pip install -r requirements.txt
python -B replay.py
python -B verify_revision.py
```

The two replay commands work offline with saved predictions. They require no API account or API credits. The archive includes the original benchmark inputs in structured form, matched photo manifests, saved classifications and compiled plans, per-attempt telemetry, paired interventions, reference checks and analysis code. For new paid inference consult the separate opt-in instructions in `api/README.md`. Results can vary with model and provider revisions.

- [Archived runs and corrected tables](results/archived-replay.md)
- [Matched photograph comparison](results/matched-photographs.md)
- [Protocol and interpretation](experiments/README.md)

## Evaluation protocol

1. Recompute the optimal path using the authored constraints, edge durations and nonnegative penalties. Check the optimum independently with Bellman–Ford. Report requests without a feasible path separately.
2. Check each candidate against the reference constraints. Report how many feasible tasks return a valid path, how many attain the minimum cost, and the relative excess cost of valid paths. Keep the historical exact and rank scores for comparison.
3. For the photograph experiment, use the same 847 Attain images and 233 eligible AlleyFloodNet test images for every method. Score image classification separately from routing. The 474 distinct photographs used for routing form a subset of this evaluation.
4. Predict potholes and visible flooding separately. Hold the other five attributes fixed. Compare image features and a linear SVM, a linear probe on frozen CLIP features, GPT-5 and Gemma 3 4B. Run the latter two on the same natural-language requests and repeat with the authored rules.
5. Check every edge on the ten flood-averse reference paths in paired dry and flooded conditions. Record detours and cases with no feasible path.

The original ZIP is retained for historical comparison. Its evaluation script awards a flat half point for any stored alternative. The archived reference files contain rank weights of 0.75, 0.50 and 0.25. Those weights are synthetic. Human annotations in the photograph experiment describe visible conditions and supply no route preferences.

### Data sources

- [Attain version 1](https://doi.org/10.17632/nykrzdm74f.1), Rezaeimanesh et al. (2025).
- [AlleyFloodNet](https://doi.org/10.3390/electronics14102082), Lee and Joo (2025). [Image release](https://www.kaggle.com/datasets/seonyseony/alleyfloodnet).

Please obtain these image collections directly from the original providers. They are excluded from this branch.
