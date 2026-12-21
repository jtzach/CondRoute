"""Reproduce the 19 mapped-track comparisons using only Python's standard library.

The matched replay in history.zip stores both costs under the reference rules.
The four alternative aggregation runs preserve every path, as audited there.
We use the same configurations as ablation/kypseli.csv, excluding superseded
solver outputs. Each configuration has 100 decisions on the same 100 trips.
"""
import argparse
import csv
import io
import json
import math
from pathlib import Path
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent


def score(r):
    """Return correctness and efficiency (%) for one mapped-track decision."""
    status = r['status']
    if status == 'valid':
        best, cost = r['reference_cost'], r['reference_path_cost']
        assert r['solvable'] and 0 < best < math.inf and 0 < cost < math.inf
        # Match pilot/evaluation.py in history.zip, including its rounding tolerance.
        tie = math.isclose(cost, best, abs_tol=1e-9, rel_tol=1e-12)
        assert tie == r['optimal'] and (tie or cost > best)
        gap = 0.0 if tie else 100 * (cost / best - 1)
        assert math.isclose(gap, r['excess_pct'], abs_tol=1e-9)
        return int(tie), 100.0 if tie else 100 * best / cost
    assert r['excess_pct'] is None and r.get('reference_path_cost') is None
    if status == 'correct_no_route':
        assert not r['solvable']
        return 1, 100.0
    assert status in ('false_no_route', 'constraint_violation', 'invalid_output')
    return 0, 0.0


def calculate(root=HERE.parent):
    root = Path(root)
    with ZipFile(root / 'history.zip') as archive:
        aligned = json.loads(archive.read('revision/aligned_details.json'))['kypselibench']['tasks']
        audit = json.loads(archive.read('legacy/tables.json'))['kypselibench']
    with (root / 'ablation' / 'kypseli.csv').open(encoding='utf-8-sig', newline='') as f:
        baseline = list(csv.DictReader(f))
    expected = set(aligned) | {name + ' alternate' for name in audit['models']}
    assert {r['configuration'] for r in baseline} == expected
    assert len(baseline) == len(expected) == 19
    keys = {(f'map_{i:02d}', f'P{j:02d}') for i in range(1, 11) for j in range(1, 11)}
    ref = {(r['map'], r['persona']): r['reference_cost'] for r in aligned['reference']}
    summary, decisions = [], []
    for saved in baseline:
        cfg = saved['configuration']
        source = cfg.removesuffix(' alternate')
        if source != cfg:
            assert audit['models'][source]['aggregation']['changed_routes'] == 0
            assert audit['metrics'][source] == audit['metrics'][cfg]
        rows = aligned[source]
        assert len(rows) == 100 and {(r['map'], r['persona']) for r in rows} == keys
        values = []
        for r in rows:
            assert r['reference_cost'] == ref[r['map'], r['persona']]
            assert r['solvable'] == (r['reference_cost'] is not None)
            exact, eff = score(r)
            assert 0 <= eff <= 100 and exact == int(eff == 100)
            values.append(eff)
            decisions.append(dict(configuration=cfg, map=r['map'], persona=r['persona'],
                                  status=r['status'], reference_cost=r['reference_cost'],
                                  reference_path_cost=r.get('reference_path_cost'),
                                  excess_pct=r['excess_pct'], correct=exact, efficiency_pct=eff))
        valid = [r for r in rows if r['status'] == 'valid']
        solvable = [r for r in rows if r['solvable']]
        stats = dict(n=len(rows), solvable=len(solvable), valid=len(valid),
                     optimal=sum(r['optimal'] for r in valid),
                     costlier=sum(not r['optimal'] for r in valid),
                     violation=sum(r['status'] == 'constraint_violation' for r in solvable),
                     missed=sum(r['status'] == 'false_no_route' for r in solvable),
                     correct_empty=sum(r['status'] == 'correct_no_route' for r in rows),
                     on_impossible=sum(not r['solvable'] and r['status'] == 'constraint_violation' for r in rows),
                     invalid=sum(r['status'] == 'invalid_output' for r in rows),
                     correct=values.count(100.0))
        for field, value in stats.items():
            assert int(saved[field]) == value, (cfg, field, value)
        assert stats['correct'] == stats['optimal'] + stats['correct_empty']
        excess = math.fsum(r['excess_pct'] for r in valid) / len(valid)
        assert math.isclose(float(saved['excess']), excess, abs_tol=5.01e-6)
        summary.append(dict(saved, efficiency_pct=math.fsum(values) / len(rows)))
    return summary, decisions


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true', help='Verify both CSVs without writing.')
    args = parser.parse_args()
    if not __debug__:
        raise SystemExit('Run without -O so validation is enabled.')
    summary, decisions = calculate()
    for name, rows in [('kypseli.csv', summary), ('kypseli_decisions.csv', decisions)]:
        buffer = io.StringIO(newline='')
        writer = csv.DictWriter(buffer, fieldnames=list(rows[0]), lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)
        target = HERE / name
        if args.check:
            assert target.read_text(encoding='utf-8') == buffer.getvalue(), name
        else:
            target.write_bytes(buffer.getvalue().encode('utf-8'))
    print(f'Kypseli efficiency verified for {len(summary)} configurations and {len(decisions)} decisions.')


if __name__ == '__main__':
    main()
