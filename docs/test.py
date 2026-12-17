"""Offline engine parity check. Use Python 3.11+ and Node.js. No browser or network.
The default checks the data and engine in index.html. --partial checks a trial build in memory.
"""
import argparse
import csv
import json
import math
from pathlib import Path
import subprocess
import sys
from unittest.mock import patch

sys.dont_write_bytecode = True
import build
from fields import decode
from queries import gold
import data.pilot as g

HERE = Path(__file__).resolve().parent
S = HERE.parent / 'supplement'
SOURCES = {'SANPO', 'WalkScapes', 'Seoul'}
VISION = {'astra', 'clip', 'gpt5', 'mini', 'gemma', 'segformer_b0', 'hog_svm'}
STATUS = {'correct_empty': 'correct_no_route', 'missed': 'false_no_route',
          'schema': 'missing', 'on_impossible': 'constraint_violation',
          'violation': 'constraint_violation', 'optimal': 'optimal', 'costlier': 'costlier'}


def payload(partial, inputs):
    if partial:
        with patch.object(build, 'read', side_effect={'results/demo_inputs.json': inputs}.__getitem__):
            return build.data()
    page = (HERE / 'index.html').read_text(encoding='utf-8')
    block = page.split('<script>const d=', 1)[1]
    d, end = json.JSONDecoder().raw_decode(block)
    assert block[end:].startswith(';\n' + (HERE / 'engine.js').read_text(encoding='utf-8')), 'stale engine'
    assert d == build.data(), 'portable demo and current inputs differ'
    return d


def close(actual, expected, tolerance, detail):
    if expected in ('', None):
        assert actual is None, (detail, actual, expected)
    else:
        assert actual is not None and math.isclose(actual, float(expected), rel_tol=1e-10,
                                                    abs_tol=tolerance), (detail, actual, expected)


def check_csv(z, r, key):
    assert z['ref'] == r['reference'].split(), (key, 'reference')
    assert z['path'] == r['path'].split(), (key, 'path')
    assert z['status'] == STATUS[r['outcome']], (key, z['status'], r['outcome'])
    assert int(r['solvable']) == bool(z['ref']), key
    assert int(r['good']) == (z['status'] in {'optimal', 'correct_no_route'}), key
    close(z['best'], r['best'], 5.1e-8, key)
    close(z['excess'], r['excess'], 5.1e-7, key)


def costs(m, k, flags, weight):
    if any(v is None for v in flags.values()):
        return None
    hard, soft = set(gold[k]['hard']), set(gold[k]['soft'])
    return {e: duration * (1 + weight * len(soft - flags[e]) / len(soft))
            for e, duration in g.times[m].items() if hard <= flags[e]}


def check_engine(s, m, k, a, w, z, assignment, inputs):
    """Check all weights against the Python solver with Bellman-Ford cost validation."""
    detail = s, m, k, a, w
    baseline = g.compare(m, k, assignment, w)
    ref = baseline['reference_edges'].split()
    assert z['ref'] == ref, detail
    best = baseline['best_cost']
    close(z['best'], best, 1e-9, detail)
    # Construct reference weights directly from the pilot measurements and the authored rules.
    _, _, hard, penalties = g.profiles[k]
    flags = {e: g.flags_all[assignment[m, e]] for e in g.times[m]}
    c = {e: t * (1 + w * sum(flags[e][f] for f in penalties) / len(penalties))
         for e, t in g.times[m].items() if not hard or flags[e][hard]}
    missing = False
    if a == 'reference':
        path = ref
    elif a == 'time':
        path = baseline['fastest_edges'].split()
    else:
        view = {e: decode(inputs[s][a][assignment[m, e]]) for e in g.times[m]}
        weights = costs(m, k, view, w)
        missing = weights is None
        result = None if missing else g.solve(m, weights)
        path = list(result[1]) if result else []
    assert z['path'] == path, (detail, z['path'], path)
    failed = [e for e in path if e not in c]
    assert z['fails'] == failed, detail
    excess = None
    if missing:
        outcome = 'missing'
    elif not path:
        outcome = 'false_no_route' if ref else 'correct_no_route'
    elif failed:
        outcome = 'constraint_violation'
    else:
        assert best is not None, detail
        actual = sum(c[e] for e in path)
        assert actual >= best - 1e-8, detail
        excess = 100 * (actual - best) / best
        outcome = 'optimal' if math.isclose(actual, best, rel_tol=1e-10) else 'costlier'
    assert z['status'] == outcome, (detail, z['status'], outcome)
    close(z['excess'], excess, 1e-8, detail)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--partial', action='store_true')
    partial = parser.parse_args().partial
    if not __debug__:
        raise SystemExit('Enable Python assertions.')
    root = S / ('cache/trial' if partial else 'results')
    inputs = json.loads((root / 'demo_inputs.json').read_bytes())
    assert set(inputs) == SOURCES
    d = payload(partial, inputs)
    assert not d['local'] and set(d['evidence']) == SOURCES and set(d['maps']) == set(g.graphs)
    assert d['ky'] == json.loads((HERE / 'kypseli.json').read_bytes())
    assignments = {s: g.assignment(s, 0) for s in SOURCES}
    keys = set()
    for s, methods in inputs.items():
        required = VISION - ({'segformer_b0'} if s == 'Seoul' else set())
        assert set(methods) <= required if partial else set(methods) == required
        for m in g.graphs:
            assert d['assigned'][s][m] == {e: assignments[s][m, e] for e in g.times[m]}
            for k in g.profiles:
                if k.startswith('A') == (s == 'Seoul'):
                    keys.update((s, m, k, a) for a in ['time', 'reference', *methods])
    assert len({key[:3] for key in keys}) == 150
    expected = {}
    with (root / 'routes.csv').open(encoding='utf-8-sig', newline='') as f:
        for r in csv.DictReader(f):
            if r['method'] in VISION | {'time', 'reference'}:
                key = r['set'], r['map'], r['profile'], r['method']
                assert key not in expected, key
                expected[key] = r
    assert expected.keys() == keys, 'trial or final input and route records differ'
    proc = subprocess.run(['node', str(HERE / 'engine-test.cjs')], check=True,
                          input=json.dumps(d, allow_nan=False).encode(), stdout=subprocess.PIPE)
    result = json.loads(proc.stdout)
    seen = set()
    for s, m, k, a, w, z in result['rows']:
        key = s, m, k, a
        assert key in keys and (key, w) not in seen
        seen.add((key, w))
        if w == .5:
            check_csv(z, expected[key], key)
        check_engine(s, m, k, a, w, z, assignments[s], inputs)
    assert seen == {(key, w) for key in keys for w in (.25, .5, 1.)}
    print('Trial build' if partial else 'Portable index.html', 'verified on 150 trips.')
    print(len(keys), 'published-method rows at weight 0.5 and', len(seen),
          'Python/JS comparisons across weights 0.25, 0.5 and 1.')
    print(result['cases'], 'Kypseli results verified. Exact paths', result['exact'])


if __name__ == '__main__':
    main()

