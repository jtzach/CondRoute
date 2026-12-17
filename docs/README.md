# CondRoute · Route explorer

Open index.html in a modern browser. It works offline and makes no live model calls. The [Seoul network audit](seoul/index.html?geometry) is linked from the header. The public version omits photograph files. There is no build or API dependency for viewing.

Start with Seoul, map 06, A1. The fastest route includes two stretches below 1.5 m. Switch to GPT-6.3 Astra, select edge e7 and toggle the first width estimate to No. That correction removes the last narrow stretch from the suggested path and recovers the best feasible route. Reset returns to the opening example. Edited decisions are hypothetical.

The indicator colors trace the reference path, the current selection and the time-only comparator. The penalty weight changes both the selected and the reference objective. Reference decisions on the constructed maps use human annotations or field measurements and authored plans. The Kypseli view replays the historical outputs, including no-route decisions, with fixed weights.

To host the portable demo, serve this directory as a static site. Only index.html and the four web assets inside seoul are needed. The scripts use the complete downloaded replication archive, where demo and supplement are sibling directories. From the archive root run python -B demo/build.py --check and python -B demo/test.py with Node.js available. If the photographs have been acquired, use python -B demo/build.py --photos to create local_photos.html in the demo folder. The latter is a private viewer with relative paths. Do not copy it to a public site.

The optional browser-test.cjs uses Playwright and local Edge, or a supported browser channel set with BROWSER_CHANNEL. It checks all four studies and three viewport widths. See the data attribution and restrictions in the supplement, including the WalkScapes noncommercial license. This is a research comparison and cannot establish sidewalk safety.

