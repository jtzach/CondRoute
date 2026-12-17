// Called by test.py. The engine is the same local module embedded in the demo.
'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const { evaluate } = require('./engine.js');
const d = JSON.parse(fs.readFileSync(0, 'utf8'));

const counts = {
  reference: 100, time: 52, 'gemma3-4b-fbf': 62,
  'gpt-5': 57, 'gpt-5-mini': 49, 'qwen3-vl-235b': 72
};
const edges = new Map(d.ky.graph.edges.map(e => [e.id, e]));
assert.equal(edges.size, 153);
assert.equal(d.ky.graph.nodes.length, 91);
assert.equal(d.ky.graph.directed, false);
assert.equal(Object.keys(d.ky.trips).length, 10);
const exact = Object.fromEntries(Object.keys(counts).map(k => [k, 0]));
let cases = 0, feasible = 0;
for (const [m, trip] of Object.entries(d.ky.trips)) {
  assert.equal(Object.keys(trip.routes).length, 10);
  for (const [k, records] of Object.entries(trip.routes)) {
    assert.ok(k in d.ky.people);
    assert.deepEqual(Object.keys(records).sort(), Object.keys(counts).sort());
    const ref = records.reference.path;
    if (ref.length) feasible++;
    for (const [a, stored] of Object.entries(records)) {
      const z = evaluate(d, 'Kypseli', m, k, a);
      assert.deepEqual(z.path, stored.path);
      assert.deepEqual(z.ref, ref);
      assert.deepEqual(z.fails, stored.fails);
      assert.equal(z.best, records.reference.best);
      assert.equal(z.excess, stored.excess);
      assert.equal(z.best !== null, ref.length > 0);
      assert.ok(z.fails.every(e => z.path.includes(e)));
      if (z.path.length) {
        let v = trip.start;
        for (const id of z.path) {
          const e = edges.get(id);
          assert.ok(e && (e.src === v || e.dst === v), [m, k, a, id].join(' '));
          v = e.src === v ? e.dst : e.src;
        }
        assert.equal(v, trip.goal);
      }
      const valid = z.path.length > 0 && !z.fails.length;
      assert.equal(z.excess !== null, valid);
      if (valid) assert.ok(ref.length && z.excess >= -1e-7);
      const status = !z.path.length ? (ref.length ? 'false_no_route' : 'correct_no_route')
        : z.fails.length ? 'constraint_violation' : z.excess < 1e-7 ? 'optimal' : 'costlier';
      assert.equal(stored.status, valid ? 'valid' : status);
      assert.equal(z.status, status);
      if (JSON.stringify(z.path) === JSON.stringify(ref)) exact[a]++;
      cases++;
    }
  }
}
assert.equal(cases, 600);
assert.equal(feasible, 89);
assert.deepEqual(exact, counts);

const rows = [];
for (const [s, records] of Object.entries(d.evidence)) {
  const methods = Object.keys(Object.values(records)[0].flags);
  assert.equal(Object.keys(records).length, 336);
  for (const row of Object.values(records))
    assert.deepEqual(Object.keys(row.flags).sort(), [...methods].sort());
  for (const m of Object.keys(d.maps)) {
    for (const k of Object.keys(d.people)) {
      if ((s === 'Seoul') !== k.startsWith('A')) continue;
      for (const w of [0.25, 0.5, 1]) {
        for (const a of ['time', ...methods]) {
          const z = evaluate(d, s, m, k, a, w);
          rows.push([s, m, k, a, w, z]);
        }
      }
    }
  }
}
process.stdout.write(JSON.stringify({cases, exact, rows}));

