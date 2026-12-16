"""Package the fixed-persona matched-photo experiment in one offline file."""
from argparse import ArgumentParser
import json
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT = HERE.parent / "supplement"
FIELDS = {"attain": "pothole_present", "flood": "flooded_present"}
FIXED = ("blocked", "construction_present", "traffic_jam", "lighting", "pedestrian_density")


def read(path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def require(ok, message):
    if not ok:
        raise ValueError(message)


def pack(root):
    pilot = root / "pilot"
    assigned = read(pilot / "edge_assignments.json")
    models = {"gpt5": "GPT-5", "gemma": "Gemma 3 4B", "clip": "CLIP probe",
              "svm": "Linear SVM", "clear": "All-clear control"}
    predictions = {
        "clip": {s: read(root / "revision/vision" / f"{s}_probe.json")["predictions"] for s in FIELDS},
        "svm": {s: read(pilot / f"{s}_cv.json")["predictions"] for s in FIELDS},
        "gpt5": {s: {} for s in FIELDS}, "gemma": {s: {} for s in FIELDS},
    }
    for line in (root / "api/live/calls.jsonl").read_text(encoding="utf-8-sig").splitlines():
        if not line.strip():
            continue
        row = json.loads(line)
        if row["src"] in FIELDS and row["model"] in ("gpt5", "gemma") and row["value"] is not None:
            pool = predictions[row["model"]][row["src"]]
            require(row["id"] not in pool, "Duplicate accepted response")
            pool[row["id"]] = row["value"]
    extra = root / "astra/predictions.json"
    if extra.exists():
        predictions["astra"] = read(extra)
        models["astra"] = "Astra"

    graph_dir = root / "input/condroutebench"
    people = {}
    maps = {}
    used = {s: set() for s in FIELDS}
    for path in sorted(graph_dir.glob("map_*")):
        graph = read(path / "graph.json")
        meta = read(path / "map_metadata.json")
        truth = read(path / "edge_conditions_ground_truth.json")
        require(not graph["directed"], "Only undirected maps are supported")
        people_here = {}
        for file in sorted((path / "personas").glob("P*.json")):
            p = read(file)
            hard = p["hard_constraints"]
            soft = p["soft_preferences"]
            require(all(r["op"] in ("==", "!=") for r in hard), "Unknown hard rule")
            require(all(r["penalty_if"] is not None or r["attribute"] == "lighting" for r in soft),
                    "Unknown ordinal penalty")
            people_here[p["persona_id"]] = {"name": p["name"], "hard": hard, "soft": soft}
        require(not people or people == people_here, "Persona rules vary across maps")
        people = people_here
        edges = {}
        for edge in graph["edges"]:
            eid = edge["id"]
            record = assigned[path.name][eid]
            controls = {k: record["controlled_attributes"][k] for k in FIXED}
            require(controls == {k: truth[eid][k] for k in FIXED}, "Control mismatch")
            labels, inputs = [], {}
            for source, field in FIELDS.items():
                ev = record["visual_evidence"][field]
                require(ev["source"] == source and ev["reference"] == truth[eid][field],
                        "Assignment or label mismatch")
                used[source].add(ev["image_id"])
                labels.append(int(ev["reference"]))
                inputs[source] = ev["image_id"]
            pairs = {"human": labels, "clear": [0, 0]}
            for method, pools in predictions.items():
                pair = [pools[s][k] for s, k in inputs.items()]
                require(all(x in (0, 1) for x in pair), "Invalid prediction")
                pairs[method] = list(map(int, pair))
            edges[eid] = {"a": edge["src"], "b": edge["dst"], "minutes": edge["duration_min"],
                          "fixed": controls, "pairs": pairs}
        maps[path.name] = {"start": meta["start"], "goal": meta["goal"],
                           "xy": {n["id"]: [n["x"], n["y"]] for n in graph["nodes"]},
                           "edges": edges}
    require(len(maps) == len(people) == 10 and sum(len(g["edges"]) for g in maps.values()) == 336,
            "Incomplete maps or personas")
    require([len(used[s]) for s in FIELDS] == [336, 138], "Unexpected routing subset")
    return {"people": people, "maps": maps, "models": models}


def render(root):
    data = json.dumps(pack(root), ensure_ascii=False, separators=(",", ":"), allow_nan=False)
    page = (HERE / "template.html").read_text(encoding="utf-8")
    for marker, filename in [("CSS", "style.css"), ("ENGINE", "engine.js"), ("APP", "app.js")]:
        page = page.replace(f"/*{marker}*/", (HERE / filename).read_text(encoding="utf-8"))
    return page.replace("/*DATA*/", data.replace("<", "\\u003c"))


if __name__ == "__main__":
    cli = ArgumentParser(description=__doc__)
    cli.add_argument("supplement", nargs="?", type=Path, default=DEFAULT)
    page = render(cli.parse_args().supplement)
    (HERE / "index.html").write_text(page, encoding="utf-8", newline="\n")
    print(f"Built index.html ({len(page.encode('utf-8')):,} bytes)")
