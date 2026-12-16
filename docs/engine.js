// The two bits are ordered as Attain potholes, then AlleyFloodNet visible flooding.
const attributes = ["pothole_present", "flooded_present"];
const lighting = ["low", "medium", "high"];

function uses(person, attribute) {
  return person.hard.concat(person.soft).some(rule => rule.attribute === attribute);
}

function weigh(edge, person, pair) {
  const values = {...edge.fixed, pothole_present: !!pair[0], flooded_present: !!pair[1]};
  const failures = person.hard.filter(rule =>
    (values[rule.attribute] === rule.value) !== (rule.op === "==")
  ).map(rule => rule.attribute);
  let cost = edge.minutes;
  for (const rule of person.soft) {
    const value = values[rule.attribute];
    if (rule.penalty_if !== null) {
      if (value === rule.penalty_if) cost += rule.weight;
    } else {
      cost += Math.abs(lighting.indexOf(value) - lighting.indexOf(rule.prefer)) / 2 * rule.weight;
    }
  }
  return {cost, failures};
}

// On these small undirected maps, scanning unsettled nodes makes the released
// (distance, lexicographic node ID) tie-break explicit. Keep input edge order.
function solve(graph, weights) {
  const {start, goal, edges} = graph;
  const todo = new Set(Object.keys(graph.xy).sort());
  const distance = {[start]: 0}, previous = {};
  while (todo.size) {
    let node, best = Infinity;
    for (const id of todo) {
      if (distance[id] < best) {
        node = id;
        best = distance[id];
      }
    }
    if (node === undefined) return {edges: [], cost: null};
    if (node === goal) break;
    todo.delete(node);
    for (const [id, edge] of Object.entries(edges)) {
      if (weights[id].failures.length) continue;
      const next = edge.a === node ? edge.b : edge.b === node ? edge.a : undefined;
      if (!todo.has(next)) continue;
      const candidate = best + weights[id].cost;
      if (candidate < (distance[next] ?? Infinity)) {
        distance[next] = candidate;
        previous[next] = [node, id];
      }
    }
  }
  const route = [];
  for (let at = goal; at !== start; at = previous[at][0]) route.unshift(previous[at][1]);
  return {edges: route, cost: distance[goal]};
}

function compare(graph, person, method, edits = {}) {
  const reference = {}, estimated = {};
  for (const [id, edge] of Object.entries(graph.edges)) {
    reference[id] = weigh(edge, person, edge.pairs.human);
    estimated[id] = weigh(edge, person, edits[id] ?? edge.pairs[method]);
  }
  const ref = solve(graph, reference);
  const trial = solve(graph, estimated);
  const violations = trial.edges.filter(id => reference[id].failures.length);
  const result = {ref, trial, violations, reference, estimated, score: null, gap: null, optimal: false};
  if (!trial.edges.length) {
    result.status = ref.cost === null ? "correct_no_route" : "false_no_route";
  } else if (violations.length) {
    result.status = "constraint_violation";
  } else {
    result.status = "valid";
    result.score = trial.edges.reduce((cost, id) => cost + reference[id].cost, 0);
    result.optimal = Math.abs(result.score - ref.cost) <= Math.max(1e-9, 1e-12 * result.score);
    result.gap = result.optimal ? 0 : 100 * (result.score / ref.cost - 1);
  }
  return result;
}
