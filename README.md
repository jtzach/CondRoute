# CondRoute

**Preference-Conditioned Routing on Map Graphs with Street-Level Visual Evidence**

Can a pedestrian ask for a greener walk or a minimum sidewalk width and get a route that respects the request? CondRoute separates three steps. It interprets a request, estimates street attributes and runs a shortest-path solver. That separation lets us trace a bad decision to a particular observation.

### [Compare routes in the live demo](https://jtzach.github.io/CondRoute/)

Choose a map, tick Dijkstra and any combination of personas, then inspect the streets where their routes diverge. The [persona guide](https://jtzach.github.io/CondRoute/personas.html) explains each request. The [results dashboard](https://jtzach.github.io/CondRoute/results.html) lets you follow individual decisions back to the route.

Browse [1,255 street photographs and their credits](https://jtzach.github.io/CondRoute/photos.html#credits) and [the Seoul photo atlas](https://jtzach.github.io/CondRoute/seoul/). This noncommercial [site](https://github.com/jtzach/CondRoute/tree/gh-pages) includes resized previews from the three pedestrian collections. Kypseli retains the original routes, street attributes and image IDs. The 36 Mapillary photographs are omitted online because the archive lacks individual credits.

### Replay without photos

[Download the replay ZIP](CondRoute_replay.zip), extract it and open **demo/index.html** in a browser. The same [standalone demo](docs/index.html) is in this branch. Download the HTML to run it locally, or serve the docs directory as a static site. It runs offline with no API key. Keep docs/seoul next to the HTML for the [mapped coverage study](docs/seoul/index.html).

Start with Seoul observations on map 06 and profile A1. Compare travel time alone with GPT-6.3 Astra. Select edge e7 and set the first width estimate to No. See how one measurement changes the recommended path. The map is a controlled assignment. The real Seoul street geometry appears separately in the coverage explorer.

### Study and results

- [Study design, data sources and attribution](results/pedestrian-study.md) covers 1,255 photographs, ten fixed maps with 336 links and ten profiles. CondRouteBench also retains 100 Kypseli tasks in Athens.
- [Results and limitations](results/pedestrian-results.md) compare classical computer vision, segmentation, CLIP and prompted systems. The strongest method depends on the source. Accurate width and slope information matters for access constraints.
- [Reproduction guide](experiments/README.md) lists the scripts, [prompts](experiments/pedestrian-prompts.json) and [profiles](experiments/pedestrian-profiles.json). The [archive checksum](CondRoute_replay.sha256) identifies this release.

Human annotations and field measurements describe the photographs. We compute the reference paths from those records and authored rules. We have no independent human ratings of the routes. The explorer is for research and cannot establish the safety or accessibility of an actual trip.

### Data use and versions

The public release contains derived observations and assignments. Obtain photographs from the original providers. Please retain the [source credits and licenses](results/pedestrian-study.md#attribution). WalkScapes derivatives are restricted to noncommercial use. The map data are derived from © OpenStreetMap contributors under the ODbL.

This branch's current replication package is **CondRoute_replay.zip**. The earlier hazard experiments, the original supplementary ZIP and the notes named archived-replay, matched-photographs and expanded are historical. The replay includes a frozen history.zip to recover the earlier results and audit Kypseli.

