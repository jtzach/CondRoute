"""Reproduce the controlled route-efficiency scores offline (Python 3.11+).

Run python -B efficiency/controlled.py --check after extracting the archive.
Without --check the script writes only its own controlled_*.csv tables here.
Existing ablation and primary records describe overlapping runs. Do not pool
those files. The sweep includes assignment 0 at the main weight of 0.5.

Scores are percentages. For each task, recompute both costs from the same
reference labels and authored plan before taking their ratio. A tied optimum
or a correctly empty decision scores 100. Every other non-walk, infeasible
walk or invalid response scores 0. The mean includes every planned decision.
Excess cost remains conditional on feasible returned walks.
"""
import argparse
import csv
import io
import json
import math
import random
import statistics
import sys
from collections import defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
RESULTS = ROOT / 'supplement' / 'results'
if not __debug__:
    raise SystemExit('Run with assertions enabled.')
sys.dont_write_bytecode = True
sys.path.insert(0, str(ROOT / 'supplement'))
import score as sc
import robustness as rb

sc.CHECK = True  # collect() checks the archived timing and billing files in place.
KEYS = ('study', 'source', 'parser', 'observations', 'solver')


def load(name):
    with name.open('r', newline='', encoding='utf-8-sig') as file:
        yield from csv.DictReader(file)


def emit(name, records):
    f = io.StringIO()
    writer = csv.DictWriter(f, fieldnames=records[0], lineterminator='\n')
    writer.writeheader()
    writer.writerows(records)
    target = HERE / ('controlled_' + name + '.csv')
    data = f.getvalue().encode('utf-8')
    if args.check:
        assert target.read_bytes() == data, name
    else:
        target.write_bytes(data)
    print(target.name, len(records), 'rows', flush=True)


def reference_costs(source, draw=0, weight=0.5):
    """Use physical edge times and the unrounded objective for each trip."""
    assignment = sc.g.assignment(source, draw)
    result = {}
    for m in sc.g.graphs:
        fields = {e: sc.decode(vision[source]['reference'][assignment[m, e]])
                  for e in sc.g.times[m]}
        for profile in sc.pro:
            if profile.startswith('A') != (source == 'Seoul'):
                continue
            costs = sc.costs(m, fields, sc.gold[profile], weight)
            route = sc.route(m, costs)
            best = sum(costs[e] for e in route) if route else None
            result[m, profile] = (costs, route, best)
    assert len(result) == 50
    return result


def value(row, ref):
    """Validate path, outcome and stored rounded numbers, grade on original costs."""
    m, key = row['map'], row['profile']
    costs, optimum, best = ref[m, key]
    outcome = row['outcome']
    path = None if outcome == 'schema' else row['path'].split()
    result, excess = sc.score(m, path, costs, optimum)
    assert result == outcome and row['reference'] == ' '.join(optimum)
    assert bool(int(row['solvable'])) == bool(optimum)
    actual = sum(costs[e] for e in path) if excess is not None else None
    for field, raw, places in [('best', best, 7), ('actual', actual, 7), ('excess', excess, 6)]:
        if field in row:
            stored = row[field]
            assert (None if stored in ('', None) else float(stored)) == (
                None if raw is None else round(raw, places)
            ), (field, stored, raw, m, key)
    if outcome in ('optimal', 'correct_empty'):
        points = 100.0
    elif outcome == 'costlier':
        assert actual > best > 0
        points = 100.0 * best / actual
        assert 0 < points < 100 and math.isclose(points, 100 / (1 + excess / 100), abs_tol=0.00000051)
    else:
        assert outcome in ('schema', 'disconnected', 'missed', 'violation', 'on_impossible')
        assert actual is None
        points = 0.0
    assert int(row['good']) == (points == 100)
    return points


def totals(values):
    score = math.fsum(values)
    n = len(values)
    assert n and 0 <= score <= 100 * n
    return dict(efficiency_sum=round(score, 10), efficiency_pct=round(score / n, 10))


def append_summary(path, keys, groups):
    out = []
    for row in load(path):
        key = tuple(row[name] for name in keys)
        values = groups[key]
        assert len(values) == int(row['n'])
        assert values.count(100.0) == int(row['correct'])
        assert sum(0 < v < 100 for v in values) == int(row['costlier'])
        assert sum(v > 0 for v in values) == int(row['valid']) + int(row['correct_empty'])
        out.append(dict(row, **totals(values)))
    assert len(set(tuple(r[name] for name in keys) for r in out)) == len(out) == len(groups)
    return out


def ablations():
    ab = ROOT / 'ablation'
    by_cfg, by_profile = defaultdict(list), defaultdict(list)
    decisions = []
    direct = defaultdict(list)
    for row in load(ab / 'decisions.csv'):
        points = value(row, refs[row['source']])
        cfg = tuple(row[name] for name in KEYS)
        by_cfg[cfg].append(points)
        by_profile[cfg + (row['profile'],)].append(points)
        decisions.append(dict(row, efficiency_pct=round(points, 10)))
        if row['solver'].startswith('direct_'):
            direct[row['solver']].append(points)
    assert len(decisions) == 64970 and len(by_cfg) == 741
    assert len(direct) == 3 and all(len(v) == 150 for v in direct.values())
    emit('summary', append_summary(ab / 'summary.csv', KEYS, by_cfg))
    emit('profiles', append_summary(ab / 'profiles.csv', KEYS + ('profile',), by_profile))
    emit('direct', [dict(solver=m, n=len(v), correct=v.count(100.), **totals(v)) for m, v in direct.items()])
    emit('decisions', decisions)
    # The ablated plan changes only the candidate. Keep every task's original
    # authored hard restrictions and soft preferences when scoring the walk.
    components = []
    for method, study, parser, obs in [
            ('time', 'control', 'none', 'time'),
            ('mandatory', 'keep_hard', 'authored', 'reference'),
            ('preferences', 'keep_soft', 'authored', 'reference'),
            ('reference', 'core', 'authored', 'reference')]:
        pooled = []
        for source in (*rb.STUDIES, 'pooled'):
            if source == 'pooled':
                values = pooled
                assert len(values) == 150
            else:
                values = by_cfg[study, source, parser, obs, 'dijkstra']
                assert len(values) == 50
                pooled.extend(values)
            components.append(dict(set=source, method=method, n=len(values),
                                   correct=values.count(100.), efficiency_pct=totals(values)['efficiency_pct']))
    emit('components', components)


def primary():
    by_method, by_profile, scores = defaultdict(list), defaultdict(list), {}
    routes = []
    for row in load(RESULTS / 'routes.csv'):
        key = row['set'], row['method']
        points = value(row, refs[row['set']])
        by_method[key].append(points)
        by_profile[key + (row['profile'],)].append(points)
        scores[key + (row['map'], row['profile'])] = points
        routes.append(dict(row, efficiency_pct=round(points, 10)))
    assert len(routes) == len(scores) == 4420 and len(by_method) == 90
    fields = ('set', 'method')
    emit('primary', append_summary(RESULTS / 'primary.csv', fields, by_method))
    emit('primary_profiles', append_summary(RESULTS / 'profiles.csv', fields + ('profile',), by_profile))
    emit('routes', routes)
    return scores


def robustness():
    """Match the complete-map and fallback diagnostics, including pooled panels."""
    meta = json.loads((RESULTS / 'robustness.json').read_text(encoding='utf-8'))
    records = []
    panels = {}
    predictions = rb.predictions()
    for source in rb.STUDIES:
        coverage, panels[source] = rb.one(source, predictions, 'mini')
        assert coverage == meta['coverage'][source]
    panels['visual_comfort'] = panels['SANPO'] + panels['WalkScapes']
    panels['pooled'] = [r for r in panels['visual_comfort'] + panels['Seoul']
                        if r['method'] != 'segformer_b0']
    coverage, gemma = rb.one('Seoul', predictions, 'gemma')
    assert coverage == meta['gemma_seoul']['coverage']

    def add(model, source, cohort, rows, expected):
        groups = sc.blocks(rows)
        assert set(groups) == set(expected['methods'])
        for method, block in sorted(groups.items()):
            actual = sc.count(block)
            saved = expected['methods'][method]
            assert all(saved[k] == v for k, v in actual.items())
            values = [value(r, refs[r['set']]) for r in block]
            assert len(values) == expected['queries']
            assert values.count(100.) == saved['correct']
            records.append(dict(model=model, set=source, cohort=cohort, method=method,
                                **{k: saved[k] for k in ['n', 'correct', 'valid', 'excess']},
                                **totals(values)))

    for model, sets, saved in [('mini', panels, meta['routes']),
                               ('gemma', {'Seoul': gemma}, {'Seoul': meta['gemma_seoul']['routes']})]:
        for source, rows in sets.items():
            for cohort, expected in saved[source].items():
                block = [r for r in rows if cohort == 'all' or r['complete'] == (cohort == 'complete')]
                add(model, source, cohort, block, expected)
    common = set(meta['gemma_seoul']['common_complete_maps'])
    add('mini', 'Seoul', 'common_complete', [r for r in panels['Seoul'] if r['map'] in common],
        meta['gemma_seoul']['common_complete'])
    emit('robustness', records)


def intervals(scores):
    """Resample the same paired maps as the published exact-decision intervals.

    Differences in route efficiency are percentage points over all paired trips.
    A source method specialized to C1 is compared on that same profile only.
    """
    rng = random.Random(17122026)
    draws = [[rng.randrange(10) for _ in range(10)] for _ in range(10000)]
    rows = []
    for row in load(RESULTS / 'intervals.csv'):
        s, method, base = row['set'], row['method'], row['control']
        data = [(m, k, v, scores[s, base, m, k]) for (src, a, m, k), v in scores.items()
                if (src, a) == (s, method)]
        assert len(data) == int(row['n'])
        paired = []
        exact = []
        for m in sc.g.graphs:
            block = [(a, b) for mp, _, a, b in data if mp == m]
            assert len(block) * 10 == len(data)
            paired.append(statistics.mean(a - b for a, b in block))
            exact.append(sum((a == 100.) - (b == 100.) for a, b in block))
        assert ' '.join(map(str, exact)) == row['by_map']
        diff = [math.fsum(paired[i] for i in draw) / 10 for draw in draws]
        rows.append(dict(row, difference_pp=round(statistics.mean(paired), 10),
                         low_pp=sc.q(diff, .025), high_pp=sc.q(diff, .975)))
    emit('intervals', rows)


def sweep(scores):
    """Replay the 100 assignments at three weights from the saved model outputs."""
    saved = {(r['set'], float(r['weight']), int(r['draw']), r['method']): r
             for r in load(RESULTS / 'sensitivity.csv')}
    runs, pooled = [], defaultdict(list)
    for source in rb.STUDIES:
        for weight in (.25, .5, 1.):
            for draw in range(100):
                ref = reference_costs(source, draw, weight)
                groups = sc.blocks(sc.trial(vision, language, direct, source, draw, weight, False))
                for method, block in groups.items():
                    row = saved.pop((source, weight, draw, method))
                    counts = sc.count(block)
                    for field, measured in counts.items():
                        assert (float(row[field]) if row[field] else None) == measured, (row, field)
                    values = [value(r, ref) for r in block]
                    assert values.count(100.0) == counts['correct']
                    if draw == 0 and weight == .5:
                        assert all(v == scores[source, method, r['map'], r['profile']]
                                   for r, v in zip(block, values))
                    runs.append(dict(row, **totals(values)))
                    pooled[source, weight, method].append(values)
        print('Replayed', source, 'at 3 weights on 100 assignments.', flush=True)
    assert not saved and len(runs) == 12000 and sum(int(r['n']) for r in runs) == 576000
    dist = []
    for (s, weight, method), blocks in pooled.items():
        assert len(blocks) == 100
        means = [statistics.mean(block) for block in blocks]
        values = [v for block in blocks for v in block]
        dist.append(dict(set=s, weight=weight, method=method, n=len(values), **totals(values),
                         minimum_pct=round(min(means), 10), median_pct=round(statistics.median(means), 10),
                         maximum_pct=round(max(means), 10)))
    assert len(dist) == 120
    emit('sensitivity', runs)
    emit('distribution', dist)


def run():
    ablations()
    scores = primary()
    robustness()
    intervals(scores)
    sweep(scores)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Read-only verification of all tables.')
    parser.add_argument('--ablations-only', action='store_true', help='Process only the fixed-assignment ablation tables.')
    args = parser.parse_args()
    vision, language, direct = sc.collect()
    refs = {s: reference_costs(s) for s in rb.STUDIES}
    if args.ablations_only:
        ablations()
    else:
        run()
