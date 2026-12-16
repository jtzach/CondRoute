# CondRoute route explorer

Open **index.html** directly in a modern browser with JavaScript enabled, or put that one file at the root of a static site. All data, graphics and code are inline. The page makes no requests, stores no edits and contains no photos, credentials or prompt logs.

## Try it

1. On Map 10, GPT-5 misses a pothole on segment e25. Switch **Pothole** to **Yes**. The Cautious Cyclist now gets a valid route at the reference minimum.
2. Select **Flood detour** to see a valid route with 67.3% excess cost. Turn off the trial flood prediction on e4 and compare the paths.
3. **Missed route** and **No solution** show how the score depends on whether a feasible reference path exists.

Pick a line, path button or segment in the menu to inspect it. Use the switches to edit individual trial inputs. The reference stays fixed. Changing the map, traveler, method or example clears edits. **Results** always summarizes the archived inputs.

## Scope

This is the matched-photo experiment with fixed authored traveler rules. It covers 10 undirected synthetic CondRouteBench graphs, 10 personas and 336 segments. Each axis is normalized for display. Only nodes connect crossing lines. Five personas use a photo feature. Of their 50 trips, 49 have feasible reference routes.

The solver removes forbidden segments and minimizes minutes plus penalties. It rescales low, medium and high lighting using the benchmark's two-step range. Equal-cost queue entries sort by node ID. Feasibility and cost are checked against human image labels. Any valid minimum counts as optimal. Invalid or absent paths have no scored cost. The trial cost shown is the cost under reference inputs, even when the solver used different inputs during search.

The two photos assigned to each segment match synthetic labels. They have no geographic connection to that segment. The experiment cannot establish real road conditions, individual preferences or route safety. Attain supplies annotated pothole presence, while AlleyFloodNet supplies visible flooding. Image-level labels are derived from these sources under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

- [Attain v1](https://doi.org/10.17632/nykrzdm74f.1), Mohammad Rezaeimanesh, Amir Golroo, Mohammad Sadegh Fahmani, Mohammad Javad Amani, Farid Hasanitabar, Mohammad Saleh Entezari and Sane Karimi (2025). © Attain Lab. The 336 selected images use the union of low and high pothole annotations.
- [AlleyFloodNet v1](https://www.kaggle.com/datasets/seonyseony/alleyfloodnet), seonyseony, [Lee and Joo (2025)](https://doi.org/10.3390/electronics14102082). The demo uses binary labels for 138 distinct eligible test images, with reuse.

## Rebuild and verify

Run in this directory with Python 3.11 and Node.js 18+ using their standard libraries. Omit the argument when the supplement is at `../supplement`.

```text
python -B build.py /path/to/supplement
python -B test.py /path/to/supplement
```

The builder uses the graphs and personas in `input/condroutebench`, `pilot/edge_assignments.json`, SVM and CLIP prediction files and only accepted image bits from `api/live/calls.jsonl`. The file `astra/predictions.json` adds GPT-6.3 Astra (Codex, batches up to eight) using its Attain and flood predictions. Persona outputs are ignored. The all-clear control sets both bits to zero.

The test checks the generated HTML, compares the embedded solver against `pilot/reference_routes.json` and `api/task_results.json` for all fixed-rule rows, and replaces every method's predictions with human labels. Astra parity requires `astra/task_results.json` with the `astra_fixed` key.

Optional browser checks use `node browser-test.cjs` with Playwright and its Chromium browser available. Set `BROWSER_CHANNEL` to `msedge` to use an installed Edge browser.
