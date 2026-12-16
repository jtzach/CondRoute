"use strict";
const $ = id => document.getElementById(id);
const {maps, people, models} = JSON.parse($("data").textContent);
const examples = [
  ["Missed pothole", "map_10", "P01", "gpt5", "e25"],
  ["Flood detour", "map_06", "P05", "gemma", "e4"],
  ["Missed route", "map_01", "P01", "gemma", "e0"],
  ["No solution", "map_06", "P08", "gemma", "e23"],
  ["Optimal route", "map_07", "P05", "gpt5", "e18"]
];
const label = {
  blocked: "blocked roads", construction_present: "construction", traffic_jam: "traffic jams",
  lighting: "low lighting", pedestrian_density: "high pedestrian density",
  pothole_present: "potholes", flooded_present: "visible flooding"
};
let graph, person, method, selected, edits = {}, result;

function options(id, entries) {
  $(id).replaceChildren(...entries.map(([value, name]) => new Option(name, value)));
}
function number(n) { return n === null ? "—" : n.toFixed(2); }
function present(value) { return value ? "Yes" : "No"; }
function trialBits(id) { return edits[id] ?? graph.edges[id].pairs[method]; }

function focusEdge() {
  const differs = id => attributes.some((a, i) =>
    uses(person, a) && trialBits(id)[i] !== graph.edges[id].pairs.human[i]);
  return result.violations[0] ?? result.ref.edges.find(id => result.estimated[id].failures.length)
    ?? result.ref.edges.find(differs) ?? result.trial.edges.find(differs)
    ?? result.trial.edges[0] ?? Object.keys(graph.edges).find(differs) ?? Object.keys(graph.edges)[0];
}

function setTrip(edge) {
  graph = maps[$("map").value];
  person = people[$("person").value];
  method = $("model").value;
  edits = {};
  result = compare(graph, person, method);
  selected = edge ?? focusEdge();
  options("segment", Object.entries(graph.edges).map(([id,e]) => [id, `${id}  ·  ${e.a}–${e.b}`]));
  $("trip").textContent = `A  ${graph.start}   →   B  ${graph.goal}`;
  $("counts").textContent = `${Object.keys(graph.xy).length} nodes  ·  ${Object.keys(graph.edges).length} segments`;
  $("hard").textContent = "Exclude " + person.hard.map(x => label[x.attribute]).join(", ") + ".";
  $("soft").textContent = person.soft.length ? "Add " + person.soft.map(x =>
    x.attribute === "lighting" ? `${x.weight / 2} for medium light and ${x.weight} for low light`
      : `${x.weight} for ${label[x.attribute]}`).join(", ") + " per segment." : "Minimize travel time only.";
  render();
}
function loadSample([,m,p,model,edge]) {
  $("map").value = m;
  $("person").value = p;
  $("model").value = model;
  setTrip(edge);
}

function showScore() {
  const {status, optimal, score, gap, ref, trial, violations} = result;
  const edited = Object.keys(edits).length;
  const rejected = ref.edges.find(id => result.estimated[id].failures.length);
  const flagged = rejected && result.estimated[rejected].failures[0] === "flooded_present"
    ? "flooding" : "a pothole";
  let title, text, tone;
  if (status === "constraint_violation") {
    title = "Constraint violation";
    tone = "bad";
    const why = violations.map(id => result.reference[id].failures.map(a =>
      (a === "pothole_present" ? "a pothole" : "flooding") + " on " + id).join(" and "));
    text = `The trial misses ${why.join(" and ")}, so the route breaks a hard rule.`;
    if (ref.cost === null) text += " No reference route exists.";
  } else if (status === "correct_no_route") {
    title = "No feasible route";
    tone = "ok";
    text = "Both searches find no path that respects every hard rule. This case is scored separately.";
  } else if (status === "false_no_route") {
    title = "Missed route";
    tone = "bad";
    text = `The trial finds no path. It flags ${flagged} on ${rejected}, a segment the reference route can use.`;
  } else if (!optimal) {
    title = "Valid detour";
    tone = "warn";
    text = rejected
      ? `The trial flags ${flagged} on ${rejected}. The detour meets every hard rule but costs more under human labels.`
      : "The trial obeys every hard rule. Its cost under human labels exceeds the reference minimum.";
  } else {
    title = "Valid and optimal";
    tone = "ok";
    text = attributes.some(a => uses(person, a))
      ? "The trial obeys every hard rule and matches the minimum cost under human labels."
      : "This persona uses neither photo feature. Changing either prediction leaves the route unchanged.";
  }
  $("outcome").dataset.tone = tone;
  $("status").textContent = title;
  $("mode").textContent = edited ? "Edited trial" : "Archived inputs";
  $("reason").textContent = text;
  $("score").textContent = number(score);
  $("minimum").textContent = number(ref.cost);
  $("gap").textContent = gap === null ? "—" : (gap > 0 ? "+" : "") + gap.toFixed(1) + "%";
  for (const [id, route] of [["trialPath", trial], ["refPath", ref]]) {
    $(id).replaceChildren(...route.edges.map(e => {
      const button = document.createElement("button");
      button.textContent = e;
      button.title = "Inspect segment " + e;
      button.setAttribute("aria-pressed", String(selected === e));
      button.onclick = () => {
        selectEdge(e);
        $(id).querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
      };
      return button;
    }));
    if (!route.edges.length) $(id).textContent = "No route";
  }
}

function inspect() {
  const edge = graph.edges[selected];
  $("segment").value = selected;
  const pair = trialBits(selected);
  const changes = Object.keys(edits).length;
  for (const [i,id] of ["pot", "flood"].entries()) {
    $("truth"+i).textContent = present(edge.pairs.human[i]);
    $(id).setAttribute("aria-checked", String(!!pair[i]));
    $(id).textContent = present(pair[i]);
    $(id).classList.toggle("changed", pair[i] !== edge.pairs[method][i]);
  }
  const different = attributes.filter((key,i) => pair[i] !== edge.pairs.human[i] && uses(person,key));
  $("hint").textContent = changes
    ? `${changes} segment${changes === 1 ? "" : "s"} edited. Human labels stay fixed.`
    : different.length ? "Switch a trial value to test the human label."
      : "Select any segment or switch a trial value.";
  $("restore").disabled = !changes;
  const v = edge.fixed;
  $("values").textContent = `${number(edge.minutes)} min · Lighting ${v.lighting} · Pedestrian density ${v.pedestrian_density} · Blocked ${present(v.blocked)} · Construction ${present(v.construction_present)} · Traffic jam ${present(v.traffic_jam)}`;
}

// Favor a label position clear of endpoints, route segments and nearby nodes.
function placeLabel(x, y, xy, routes) {
  const offsets = [[0,-37],[0,37],[-48,0],[48,0],[-45,-32],[45,-32],[45,32],[-45,32]];
  const obstacles = Object.entries(xy).map(([id,[a,b]]) =>
    [a, b, [graph.start,graph.goal].includes(id) ? 20 : 8, 25]);
  for (const id of routes) {
    const {a,b} = graph.edges[id];
    for (let t=.05; t<1; t+=.05) obstacles.push([
      xy[a][0]*t+xy[b][0]*(1-t), xy[a][1]*t+xy[b][1]*(1-t), 6, 1
    ]);
  }
  const penalty = ([dx,dy]) => {
    const cx = x+dx, cy = y+dy;
    if (cx<29 || cy<18 || cx>611 || cy>347) return Infinity;
    return obstacles.reduce((sum,[a,b,r,w]) =>
      sum + (Math.abs(cx-a)<25+r && Math.abs(cy-b)<14+r ? w : 0), 0);
  };
  return offsets.sort((a,b) => penalty(a)-penalty(b))[0];
}

function draw() {
  // Retain original positions, normalize each axis to the plotting rectangle.
  const entries = Object.entries(graph.xy);
  const axis = i => {
    const values = entries.map(([,p])=>p[i]);
    const lo = Math.min(...values), span = Math.max(...values) - lo;
    return v => (v - lo) / span;
  };
  const x = axis(0), y = axis(1);
  const xy = Object.fromEntries(entries.map(([id,p])=>[id,[44+x(p[0])*552,329-y(p[1])*290]]));
  const edges = Object.keys(graph.edges);
  const line = (id,kind) => {
    const {a,b} = graph.edges[id];
    return `<path class="${kind}" d="M${xy[a]} L${xy[b]}" data-id="${id}"/>`;
  };
  const ref = result.ref.edges, trial = result.trial.edges;
  let markup = edges.map(id=>line(id,"link")).join("") + line(selected,"highlight");
  for (const id of ref) markup += line(id,"outline");
  for (const id of trial) markup += line(id,"outline");
  for (const id of trial) markup += line(id,"trial");
  for (const id of ref) markup += line(id,trial.includes(id) ? "shared" : "reference");
  for (const [id,[px,py]] of Object.entries(xy)) {
    const live = ref.concat(trial).some(e => [graph.edges[e].a,graph.edges[e].b].includes(id));
    markup += `<circle cx="${px}" cy="${py}" r="${live ? 6 : 4.5}" class="${live ? "stop" : "node"}"/>`;
  }
  for (const [id,name] of [[graph.start,"A"],[graph.goal,"B"]]) {
    const [px,py] = xy[id];
    markup += `<g transform="translate(${px} ${py})"><circle r="17" class="end"/><text y="6">${name}</text></g>`;
  }
  // Draw the hit targets last. The drop-down uniquely addresses overlapping edges.
  for (const id of edges) {
    const {a,b} = graph.edges[id];
    markup += `<g class="target"><title>${id} · ${a}–${b}</title>${line(id,"hit")}</g>`;
  }
  const {a,b} = graph.edges[selected];
  const px = (xy[a][0]+xy[b][0])/2, py = (xy[a][1]+xy[b][1])/2;
  const [dx,dy] = placeLabel(px, py, xy, new Set([...ref, ...trial, selected]));
  const color = result.violations.includes(selected) ? "#ff8e7c" : "#ffffff";
  markup += `<g pointer-events="none" transform="translate(${px} ${py})">
      <path d="M0 0L${dx} ${dy}" stroke="${color}" stroke-width="2"/>
      <circle r="6" fill="${color}" stroke="#102c34" stroke-width="2"/>
      <rect x="${dx-24}" y="${dy-14}" width="48" height="28" rx="8" fill="${color}" stroke="#102c34" stroke-width="2"/>
      <text x="${dx}" y="${dy+5}">${selected}</text></g>`;
  $("mapSvg").innerHTML = markup;
}

function render() {
  showScore();
  inspect();
  draw();
  [...$("samples").children].forEach((button,i) => {
    const [,m,p,k] = examples[i];
    button.setAttribute("aria-pressed", String(!Object.keys(edits).length && graph === maps[m]
      && person === people[p] && method === k));
  });
}
function evaluateEdits() {
  result = compare(graph, person, method, edits);
  render();
}
function selectEdge(id) { selected = id; render(); }

function summary() {
  if ($("stats").children.length) return;
  const correct = [];
  for (const [method,name] of Object.entries(models)) {
    const counts = [0,0,0,0];
    for (const g of Object.values(maps)) for (const p of Object.values(people)) {
      if (!attributes.some(a => uses(p,a))) continue;
      const r = compare(g,p,method);
      if (r.ref.cost === null) {
        if (r.status === "correct_no_route") correct.push(name);
        continue;
      }
      counts[0] += r.status === "valid";
      counts[1] += r.optimal;
      counts[2] += r.status === "constraint_violation";
      counts[3] += r.status === "false_no_route";
    }
    const row = $("stats").insertRow();
    for (const val of [name, ...counts]) row.insertCell().textContent = val;
  }
  $("excluded").textContent = "The remaining trip, Map 06 with P08, has no feasible path. These inputs correctly return no route — " + correct.join(", ") + ".";
}

options("map", Object.keys(maps).map(id => [id, "Map " + id.slice(-2)]));
options("person", Object.entries(people).map(([id,p]) => [id, `${id}  ·  ${p.name}`]));
options("model", Object.entries(models));
for (const id of ["map", "person", "model"]) $(id).onchange = () => setTrip();
$("segment").onchange = event => selectEdge(event.target.value);
$("mapSvg").onclick = event => {
  const id = event.target.dataset.id;
  if (id) selectEdge(id);
};
for (const [i,id] of ["pot","flood"].entries()) $(id).onclick = () => {
  const pair = [...trialBits(selected)];
  pair[i] = 1 - pair[i];
  if (pair.every((v,n) => v === graph.edges[selected].pairs[method][n])) delete edits[selected];
  else edits[selected] = pair;
  evaluateEdits();
};
$("restore").onclick = () => { edits = {}; evaluateEdits(); };
for (const sample of examples) {
  const button = document.createElement("button");
  button.textContent = sample[0];
  button.onclick = () => {
    loadSample(sample);
    if ($("map").getBoundingClientRect().top < 0) {
      document.querySelector(".inputs").scrollIntoView();
      $("map").focus({preventScroll:true});
    }
  };
  $("samples").append(button);
}
$("reset").onclick = () => loadSample(examples[0]);
for (const id of ["notes","results"]) {
  const dialog = $(id);
  dialog.querySelector("button").onclick = () => dialog.close();
  $(id+"Btn").onclick = () => {
    if (id === "results") summary();
    dialog.showModal();
  };
}
loadSample(examples[0]);
