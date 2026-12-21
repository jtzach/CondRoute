"""Include route efficiency in the two standalone interactive reports.

Call ablation(html, efficiency_directory) or explorer(html, efficiency_directory)
on the rendered HTML text. The resulting page works without a web server.
"""
import csv
import json
import re
from pathlib import Path


def _read(directory, name):
    with (Path(directory) / (name + ".csv")).open(encoding="utf-8-sig", newline="") as src:
        return list(csv.DictReader(src))


def _replace(html, old, new):
    if html.count(old) != 1:
        raise ValueError(f"Expected one HTML marker: {old!r}")
    return html.replace(old, new)


def explorer(html, directory):
    """Keep the original plan and decision denominators. Score every planned route."""
    data = {}
    for r in _read(directory, "language"):
        if (r["vision"], r["source"], r["profile"]) != ("reference", "all", "all"):
            continue
        method = r["method"]
        level = 0 if r["level"] == "all" else int(r["level"])
        data.setdefault(method, [None]*5)[level] = [float(r["efficiency_pct"]), int(r["planned"])]
    if not data or any(None in a for a in data.values()):
        raise ValueError("Missing summary for wording study")
    values = json.dumps(data, separators=(",", ":"), allow_nan=False)
    html = _replace(html, "function route(){", """
const routeMeans = """ + values + """;
const efficiency = row => !row ? 0 : row[0] < 2 ? 100 : row[0] === 2 ? 10000/(100+row[3]) : 0;
const meanEfficiency = rows => rows ? rows.reduce((a,r)=>a+efficiency(r),0)/rows.length : 0;
const ef = value => value === 100 || value === 0 ? value+'%' : fmt(value,value>=99.995?4:2)+'%';
function route(){""")
    html = _replace(html, "$('narrative').textContent=messages[status];",
                    "$('narrative').textContent=messages[status]+' Route efficiency is '+ef(efficiency(rec))+'.';")
    html = _replace(html, 'Correct on 10 maps</th>', 'Correct on 10 maps</th><th scope="col">Mean efficiency</th>')
    html = _replace(html, "(d?correct(d)+' / 10':'—')+'</td>",
                    "(d?correct(d)+' / 10':'—')+'</td><td>'+ef(meanEfficiency(d))+'</td>")
    html = _replace(html, '<button data-mode="2">Correct decision</button>',
                    '<button data-mode="2">Correct decision</button><button data-mode="4">Route efficiency</button>')
    html = _replace(html, ".mode{gap:.35rem}", ".mode{gap:.35rem;flex-wrap:wrap}")
    html = _replace(html, "$('basis').textContent=metric===0?",
                    "$('basis').textContent=metric===4?'Mean route efficiency covers all 3,000 planned decisions per wording level. Each feasible route earns 100 × minimum cost ÷ returned cost, using the reference rules. Correct no-route decisions earn 100%. Failures and missing decisions earn 0%.':metric===0?")
    html = _replace(html, "const a=D.summary[m][l][metric]", """if(metric===4){
        const [score,n]=routeMeans[m][l];
        return '<td><strong>'+ef(score)+'</strong><span class="line" aria-hidden="true"><i style="width:'+score+'%"></i></span><em>'+n.toLocaleString('en-US')+' decisions</em></td>';
      }
      const a=D.summary[m][l][metric]""")
    html = _replace(html, "Each bar shows the proportion correct among observed outputs. Missing records are excluded.",
                    "Plan match and correct decision use observed outputs. Route efficiency includes missing records as zero.")
    html = _replace(html, "Excess cost compares feasible routes only.",
                    "Excess cost compares feasible routes only. Route efficiency divides the minimum feasible cost by the returned cost. A route costing 12 when 10 is possible earns 83.3%. Correct no-route decisions earn 100%. All other failures earn 0%.")
    return html


def ablation(html, directory):
    """Add task-weighted means to the illustrated comparisons and both full tables."""
    sources = ["SANPO", "WalkScapes", "Seoul"]
    studies = ["core","control","replace","keep_hard","keep_soft","green","reworded"]
    keys = ("study","source","parser","observations","solver")
    configs = {tuple(r[k] for k in keys):r for r in _read(directory,"controlled_summary")}
    ordered = [configs[k] for k in sorted(configs, key=lambda x:(studies.index(x[0]),sources.index(x[1]),x[3],x[2],x[4]))]
    ky = _read(directory,"kypseli")
    dist = {(r["set"],r["method"],float(r["weight"])):r for r in _read(directory,"controlled_distribution")}
    parsers = ["authored","keywords","gpt5","mini","astra","gemma","gemma_unwrapped","gemma_strict_repeat","templates"]
    def get(s,obs="reference",p="authored",study="core",solver="dijkstra"):
        return configs.get((study,s,p,obs,solver))
    def pool(*cfg):
        rows = [get(s,*cfg) for s in sources]
        if None in rows:
            return None
        return dict(correct=sum(int(r["correct"]) for r in rows),
                    efficiency_pct=sum(float(r["efficiency_sum"]) for r in rows)/sum(int(r["n"]) for r in rows))
    def efficiency(record):
        pct = float(record["efficiency_pct"])
        return "&lt;100%" if 99.995 < pct < 100-1e-8 else f"{pct:.2f}%"
    def marker(record):
        return '<small class="ef">'+efficiency(record)+'</small>'
    def cells(tr, records):
        it = iter(records)
        def annotate(m):
            r = next(it,None)
            if not r:
                return m.group(0)
            if "correct" in r and int(m[2]) != int(r["correct"]):
                raise ValueError(f"Decision count mismatch: {m[2]} vs {r}")
            return m[1]+m[2]+marker(r)+"</td>"
        return re.sub(r'(<td[^>]*>)([^<]*)</td>', annotate, tr)
    comparisons = []
    for s in sources:
        estimators = [m for m in ["hog_svm","clip","segformer_b0","gpt5","mini","astra","gemma"] if get(s,m)]
        prim = ["reference"] + estimators
        if s=="Seoul":
            prim += ["measured"] + ["measured+"+m for m in estimators]
        fields = ["wide15","wide20","gentle","level","gradeA"] if s=="Seoul" else ["green","vehicle","people"]
        full = ["time"]+prim+[m for m in ("segformer_motor","segformer_jpeg","hog_transfer") if (s,m,.5) in dist]
        comparisons.append((
            [[get(s,m,p) for p in parsers[:7]] for m in prim],
            [[get(s,m)]+[get(s,m+"@"+k,study="replace") for k in fields] for m in estimators],
            [[dist[s,m,w] for w in (.25,.5,1)] for m in full]))
    rules = [[get(s,*cfg) for s in sources] for cfg in [
        ("time","none","control"),("reference","authored","keep_hard"),
        ("reference","authored","keep_soft"),()]]
    wording = [[None]*3+[get(s,"reference",p,"reworded") for s in sources]+[pool("reference",p,"reworded")] for p in parsers[1:]]
    search = [[pool("reference","authored","core" if alg=="dijkstra" else "control",alg)]
              for alg in ("dijkstra","direct_minimal","direct_low","direct_medium")]
    tables = [t[0] for t in comparisons]+[rules]+[t[1] for t in comparisons]+[wording,search]+[t[2] for t in comparisons]+[ordered,ky]
    indexed = iter(enumerate(tables))
    def table(match):
        index, data = next(indexed)
        head,body = match[0].split("<tbody>")
        rows = re.findall("<tr>.*?</tr>",body)
        if len(rows)!=len(data):
            raise ValueError(f"Unexpected number of rows for table {index}")
        if index < 12:
            rows = [cells(row,items) for row,items in zip(rows,data)]
        else:
            head = _replace(head, ">Correct</th>", '>Correct</th><th scope="col">Efficiency</th>')
            for i,(row,rec) in enumerate(zip(rows,data)):
                pos = 6 if index==12 else 2
                cols = row.split("</td>")
                if int(cols[pos-1].split(">")[-1]) != int(rec["correct"]):
                    raise ValueError(f"Unmatched configuration {i} in table {index}")
                cols.insert(pos,'<td class="ef">'+efficiency(rec))
                rows[i] = "</td>".join(cols)
        return head+"<tbody>"+"".join(rows)+"</tbody></table>"
    html = re.sub(r"<table[^>]*>.*?</table>",table,html,flags=re.S)
    if next(indexed,None) is not None:
        raise ValueError("Incomplete ablation report")
    cards = [pool("time","none","control"),pool("astra","astra"),pool("reference","authored","control","direct_low"),pool()]
    values = iter(cards)
    html = re.sub(r"<strong>\d+ / 150</strong>",lambda m:m[0]+marker(next(values)),html)
    html = html.replace("</style>", "small.ef,td.ef{color:#00685f;font-weight:600;font-variant-numeric:tabular-nums}small.ef{display:block;font-size:.92em;margin-top:3px}.stats small.ef{margin-bottom:4px}</style>",1)
    html = _replace(html,'<div class="stats">','''<p class="legend"><strong>How to read the two scores.</strong> Counts show exact decisions. The percentage beneath each count shows mean route efficiency across all planned tasks. Under the reference rules, a feasible route earns 100 × minimum cost ÷ returned cost. A detour costing 12 instead of 10 earns 83.3%. Correct no-route decisions earn 100%. Violations, missed routes and failed outputs earn 0%.</p><div class="stats">''')
    return _replace(html, "The values give the median and range of correct counts over 100 assignments at each penalty weight.",
                    "Counts show the median and range over 100 assignments at each penalty weight. Percentages give mean route efficiency across all 5,000 decisions per cell.")
