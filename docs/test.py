"""Compare the JavaScript shipped in index.html to independent archived outputs."""
from argparse import ArgumentParser
from pathlib import Path
import json
import math
import re
import subprocess
from build import DEFAULT, HERE, read, render, require

RUN = """
const data = JSON.parse(require("fs").readFileSync(0, "utf8"));
let records = [];
for (const [m,g] of Object.entries(data.maps)) {
  for (const [p,person] of Object.entries(data.people)) {
    for (const method of Object.keys(data.models)) {
      const result = compare(g,person,method);
      const edits = Object.fromEntries(Object.entries(g.edges).map(([id,e])=>[id,e.pairs.human]));
      const corrected = compare(g,person,method,edits);
      if (JSON.stringify(result.ref) !== JSON.stringify(corrected.trial))
        throw Error("Manual replacement with all human inputs failed");
      records.push([m,p,method,result.ref,result.trial.edges,result.status,result.violations,
                    result.score,result.optimal,result.gap]);
    }
  }
}
process.stdout.write(JSON.stringify(records));
"""


def near(a, b):
    if a is None or b is None:
        return a is b
    return math.isclose(a, b, rel_tol=1e-12, abs_tol=1e-9)


def check(root):
    page = (HERE / "index.html").read_text(encoding="utf-8")
    require(page == render(root), "Out of date. Run build.py first.")
    require(not re.search(r'(?:src|href)\s*=\s*["\'](?!#)', page, re.I), "External resource found")
    engine = re.search(r'<script id="engine">(.*?)</script>', page, re.S)[1]
    data = re.search(r'<script id="data" type="application/json">(.*?)</script>', page, re.S)[1]
    output = subprocess.run(["node", "-e", engine + RUN], input=data, text=True,
                            encoding="utf-8", capture_output=True)
    require(output.returncode == 0, output.stderr)
    results = json.loads(output.stdout)
    refs = {(r["map"], r["persona"]): r for r in read(root / "pilot/reference_routes.json")}
    runs = read(root / "api/task_results.json")
    extra = root / "astra/task_results.json"
    if extra.exists():
        runs["astra_fixed"] = read(extra)["astra_fixed"]
    expected = {(r["map"], r["persona"], k[:-6]): r for k, rows in runs.items()
                if k.endswith("_fixed") for r in rows}
    checked = set()
    for m, p, k, ref, edges, status, violations, cost, optimal, gap in results:
        key = (m, p, k)
        target = refs[m, p]
        require(ref["edges"] == target["edges"] and near(ref["cost"], target["cost"]), key)
        if k == "astra" and not extra.exists():
            continue
        row = expected[key]
        require(row["edges"] == edges and row["status"] == status, (key, edges, status))
        require(row.get("violating_edges", []) == violations, key)
        require(near(row["reference_cost"], ref["cost"]) and near(row.get("reference_path_cost"), cost), key)
        require(row.get("optimal", False) == optimal and near(row["excess_pct"], gap), key)
        checked.add(key)
    require(len(refs) == 100 and len(checked) >= 500 and checked == set(expected), "Missing cases")
    print(f"PASS: {len(refs)} human references, {len(checked)} archived trials, "
          f"{len(results)} manual label replacements.")
    if len(checked) < len(results):
        print("Astra predictions included without archived task results. Astra parity remains unchecked.")


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("supplement", nargs="?", type=Path, default=DEFAULT)
    check(cli.parse_args().supplement)
