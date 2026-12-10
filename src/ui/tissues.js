// Tissue builder, cell builder, whole-system demonstrations and the evolution sandbox.
import { h, esc, openModal, slider, toast, download } from './dom.js';
import { drawChart } from './graphs.js';
import { log, addTable } from './notebook.js';
import { TISSUES } from '../data/tissues.js';
import * as M from '../sim/models.js';

export function installTissues(app) {
  app.tools.push({ id: 'tissue', name: 'Tissue builder', sub: '11 real tissue architectures', cat: 'Workbenches', glyph: '🧱', color: '#f687b3', activate: () => tissueBench(app), info: () => tissueBench(app) });
  app.tools.push({ id: 'cellbuilder', name: 'Cell builder', sub: 'Design a hypothetical cell', cat: 'Workbenches', glyph: '🛠', color: '#f687b3', activate: () => cellBuilder(app), info: () => cellBuilder(app) });
  app.tools.push({ id: 'systems', name: 'Systems', sub: 'Whole-body loops end to end', cat: 'Workbenches', glyph: '🔄', color: '#f687b3', activate: () => systemsBench(app), info: () => systemsBench(app) });
  app.tools.push({ id: 'evolution', name: 'Evolution sandbox', sub: 'Mutation, selection, drift', cat: 'Workbenches', glyph: '🧭', color: '#f687b3', activate: () => evolutionBench(app), info: () => evolutionBench(app) });
  app.buildTissue = (id) => build(app, TISSUES.find((t) => t.id === id));
}

function build(app, t) {
  if (!t) return;
  const w = app.world;
  w.clear();
  const place = (type, x, y, opts = {}) => w.spawn(type, x, y, opts);
  t.build(place, w);
  app.zoomTo(w.size / 2, w.size / 2, 0.55);
  app.progress?.award('tissue');
  log(`Built tissue: ${t.name} — ${w.cells.length} cells`, 'act');
  toast(`${t.name}: ${w.cells.length} cells`);
}

function tissueBench(app) {
  const body = h('div', { class: 'cols' });
  const list = h('div', { class: 'card' }), info = h('div', { class: 'card' });
  const show = (t) => {
    info.innerHTML = '';
    info.append(h('h3', {}, t.name), h('p', {}, t.about),
      h('h4', {}, 'What you are looking at'),
      h('ul', {}, ...t.legend.map((l) => h('li', {}, l))),
      h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => { build(app, t); } }, 'Build it in the dish')));
  };
  const cats = [...new Set(TISSUES.map((t) => t.cat))];
  for (const c of cats) {
    list.append(h('h4', {}, c));
    list.append(h('div', { class: 'row' }, ...TISSUES.filter((t) => t.cat === c).map((t) => h('button', { class: 'btn sm', onclick: () => show(t) }, t.name))));
  }
  body.append(list, info);
  show(TISSUES[0]);
  openModal('🧱 Tissue builder', body, { wide: true });
}

// ---------------- cell builder ----------------
function cellBuilder(app) {
  const st = { name: 'My cell', size: 20, wall: false, chloro: false, mito: 30, nucleus: true, motile: false, doubling: 24 };
  const body = h('div', { class: 'cols' });
  const left = h('div', { class: 'card' }), right = h('div', { class: 'card' });
  const verdict = h('div', {});
  const assess = () => {
    const notes = [];
    if (st.chloro && !st.nucleus) notes.push('Chloroplasts in a cell without a nucleus describes a cyanobacterium, not a plant cell — chloroplasts themselves descend from one (endosymbiosis).');
    if (st.chloro && st.motile && st.wall) notes.push('A walled, swimming, photosynthetic cell is unusual but real: Chlamydomonas does exactly this.');
    if (st.size > 100 && st.mito < 20) notes.push('A cell this large needs far more mitochondria, or it cannot supply its interior — diffusion alone takes minutes across 100 µm.');
    if (st.size > 200) notes.push('Above about 200 µm, surface area per volume becomes limiting. Real giants (frog eggs, Acetabularia) are either storage cells or highly compartmentalised.');
    if (!st.nucleus && st.size > 10) notes.push('Prokaryotes larger than ~10 µm are rare because transport and transcription are diffusion-limited without compartments; Thiomargarita is the exception, and it is mostly vacuole.');
    if (st.doubling < 10 && st.size > 50) notes.push('A large cell dividing this fast would need an implausible rate of biosynthesis.');
    if (!st.mito && !st.chloro) notes.push('With neither mitochondria nor chloroplasts this cell must ferment, which yields 2 ATP per glucose instead of about 30.');
    const sa = 4 * Math.PI * (st.size / 2) ** 2, vol = (4 / 3) * Math.PI * (st.size / 2) ** 3;
    verdict.innerHTML = `<div class="kv"><span>Surface area</span><b>${sa.toFixed(0)} µm²</b></div>
      <div class="kv"><span>Volume</span><b>${vol.toFixed(0)} µm³ (${(vol * 1e-12).toExponential(1)} L)</b></div>
      <div class="kv"><span>SA : V</span><b>${(sa / vol).toFixed(2)} µm⁻¹ ${sa / vol < 0.2 ? '— low, exchange limited' : '— good exchange'}</b></div>
      <div class="kv"><span>ATP capacity</span><b>${st.chloro ? 'photosynthetic + ' : ''}${st.mito ? 'oxidative' : 'fermentative only'}</b></div>
      ${notes.length ? '<h4>Plausibility</h4>' + notes.map((n) => '<p>' + esc(n) + '</p>').join('') : '<p class="muted">Nothing here contradicts known cell biology, but it is still hypothetical.</p>'}`;
  };
  left.append(h('h4', {}, 'Design'),
    slider('Diameter (µm)', 1, 300, 1, 20, (v) => { st.size = v; assess(); }, (v) => v + ' µm'),
    slider('Mitochondria', 0, 2000, 10, 30, (v) => { st.mito = v; assess(); }, (v) => v + ''),
    slider('Doubling time (h)', 0.3, 72, 0.1, 24, (v) => { st.doubling = v; assess(); }, (v) => v + ' h'),
    ...[['nucleus', 'Nucleus'], ['wall', 'Cell wall'], ['chloro', 'Chloroplasts'], ['motile', 'Motile (flagella/cilia)']].map(([k, label]) => {
      const cb = h('input', { type: 'checkbox', checked: st[k] ? 'checked' : undefined });
      cb.addEventListener('change', () => { st[k] = cb.checked; assess(); });
      return h('label', { class: 'kv' }, cb, h('span', {}, label));
    }),
    h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => spawnIt() }, 'Put it in the dish')));
  right.append(h('h4', {}, 'Properties'), verdict,
    h('p', { class: 'muted' }, 'Anything built here is labelled "Hypothetical" in the dish and is not based on a measured organism: use it to test ideas, not as a source of facts.'));
  function spawnIt() {
    const w = app.world;
    const base = st.chloro ? 'palisade' : st.wall ? 'yeast' : st.nucleus ? 'fibroblast' : 'ecoli';
    const c = w.spawn(base, w.size / 2, w.size / 2, {});
    if (c) { c.hypothetical = true; c.label = st.name + ' (Hypothetical)'; c.r = c.r0 = st.size / 2; }
    log(`Cell builder: placed a hypothetical cell, ${st.size} µm, ${st.mito} mitochondria, ${st.wall ? 'walled' : 'no wall'}${st.chloro ? ', photosynthetic' : ''}`, 'act');
    toast('Hypothetical cell placed');
  }
  body.append(left, right);
  assess();
  openModal('🛠 Cell builder', body, { wide: true });
}

// ---------------- systems ----------------
const SYSTEMS = [
  {
    id: 'glucose', name: 'Blood sugar loop', glyph: '🍬',
    about: 'β cells sense glucose and release insulin; insulin moves GLUT4 to the membrane of muscle and fat and switches off hepatic glucose output; glucose falls; α cells release glucagon when it falls too far.',
    setup: (app) => {
      const w = app.world; w.clear(); w.env.setMedium('plasma');
      for (let i = 0; i < 10; i++) w.spawn('betaCell', 500 + (i % 5) * 90, 600 + Math.floor(i / 5) * 90, { fixed: true });
      for (let i = 0; i < 4; i++) w.spawn('alphaCell', 500 + i * 90, 820, { fixed: true });
      for (let i = 0; i < 8; i++) w.spawn('hepatocyte', 1100 + (i % 4) * 110, 600 + Math.floor(i / 4) * 110, { fixed: true });
      for (let i = 0; i < 8; i++) w.spawn('skeletalMuscle', 1100 + (i % 4) * 120, 950 + Math.floor(i / 4) * 120, { fixed: true });
      for (let i = 0; i < 4; i++) w.spawn('adipocyte', 760 + i * 110, 1200, { fixed: true });
    },
    run: (app, push) => {
      // whole-body glucose–insulin kinetics (Bergman minimal model) drive the dish, because a
      // dish of cells is far too small a sink to move plasma glucose by itself.
      const w = app.world, m = M.glucoseModel();
      m.meal(75); // 75 g oral glucose, as in a glucose tolerance test
      for (let i = 0; i < 180; i++) {
        m.step(1);
        w.env.glucose = m.st.G / 18; // mg/dL → mmol/L, so the β cells in the dish see the same level
        w.step(20);
        if (i % 3 === 0) push(i, m.st.G / 18, m.st.I);
      }
    },
    series: ['Plasma glucose (mM)', 'Plasma insulin (µU/mL)'],
    teaching: 'Normal fasting glucose is 3.9–5.5 mmol/L (70–100 mg/dL) and a meal peak stays below about 7.8. Insulin rises within minutes, glucose follows down. In type 1 the β cells are gone; in type 2 the tissues respond poorly and the β cells eventually fail.',
  },
  {
    id: 'immune', name: 'Innate → adaptive immunity', glyph: '🛡',
    about: 'Neutrophils and macrophages arrive first; dendritic cells carry antigen to lymphocytes; B cells make antibody and CD8 T cells kill infected cells. Memory makes the second response much faster.',
    setup: (app) => {
      const w = app.world; w.clear(); w.env.setMedium('plasma');
      for (let i = 0; i < 18; i++) w.spawn('staph', 950 + (Math.random() - 0.5) * 160, 950 + (Math.random() - 0.5) * 160);
      for (let i = 0; i < 8; i++) w.spawn('neutrophil', 300 + Math.random() * 1400, 300 + Math.random() * 1400);
      for (let i = 0; i < 4; i++) w.spawn('macrophage', 300 + Math.random() * 1400, 300 + Math.random() * 1400);
      w.spawn('dendritic', 600, 1400); w.spawn('cd4', 1500, 500); w.spawn('cd8', 1500, 620); w.spawn('bcell', 1500, 740);
    },
    run: (app, push) => {
      const w = app.world;
      for (let i = 0; i < 240; i++) {
        w.step(30);
        if (i % 4 === 0) push(w.time / 3600, w.cells.filter((c) => c.alive && w.typeOf(c).kingdomName === 'bacteria').length, w.immune.antibody);
      }
    },
    series: ['Bacteria', 'Antibody titre'],
    teaching: 'Neutrophils reach an infected site within minutes and are the commonest white cell (40–70%). The adaptive response needs days the first time: a primary antibody response peaks around day 10–14, a secondary one within 3–5 days and at a far higher titre — the principle behind vaccination.',
  },
  {
    id: 'clotting', name: 'Clotting cascade', glyph: '🩸',
    about: 'Injury exposes collagen and tissue factor; platelets adhere and aggregate; the cascade converts prothrombin to thrombin, which turns fibrinogen into fibrin and cross-links the plug.',
    setup: (app) => {
      const w = app.world; w.clear(); w.env.setMedium('plasma');
      for (let x = 200; x < 1800; x += 60) { w.spawn('endothelial', x, 900, { fixed: true }); w.spawn('endothelial', x, 1100, { fixed: true }); }
      for (let i = 0; i < 40; i++) w.spawn('platelet', 220 + Math.random() * 1560, 950 + Math.random() * 100);
      for (let i = 0; i < 30; i++) w.spawn('rbc', 220 + Math.random() * 1560, 950 + Math.random() * 100);
      w.injuries.push({ x: 1000, y: 1000, r: 150, t: 0 });
      w.flow = { y: 1000, halfWidth: 100, v: 700 };
    },
    run: (app, push) => {
      const w = app.world;
      for (let i = 0; i < 200; i++) {
        w.step(2);
        if (i % 4 === 0) {
          const plugged = w.cells.filter((c) => c.type === 'platelet' && c.flags.activated).length;
          push(w.time, plugged, w.cells.filter((c) => c.type === 'platelet').length);
        }
      }
    },
    series: ['Activated platelets', 'Total platelets'],
    teaching: 'Primary haemostasis (the platelet plug) takes 3–5 minutes — that is what bleeding time measures. The coagulation cascade then stabilises it with fibrin; prothrombin time tests the extrinsic arm (INR), APTT the intrinsic arm. Haemophilia A is missing factor VIII, so the plug forms but is never reinforced.',
  },
  {
    id: 'nmj', name: 'Nerve to muscle', glyph: '⚡',
    about: 'An action potential reaches the terminal, Ca²⁺ enters, acetylcholine is released, nicotinic receptors open, the muscle fibre depolarises and contracts.',
    setup: (app) => {
      const w = app.world; w.clear(); w.env.setMedium('plasma');
      w.spawn('motorNeuron', 600, 1000, { fixed: true });
      for (let i = 0; i < 6; i++) w.spawn('skeletalMuscle', 1100, 700 + i * 120, { fixed: true });
    },
    run: (app, push) => {
      const w = app.world;
      const n = w.cells.find((c) => c.type === 'motorNeuron');
      for (let i = 0; i < 300; i++) {
        if (i === 40) { w.secrete(n, 'ach', 5e-5, 600); n.flags.firing = true; }
        w.step(0.05);
        if (i % 2 === 0) push(w.time, n.vm, w.cells.filter((c) => c.type === 'skeletalMuscle').reduce((s, c) => s + (c.phase2 || 0), 0) / 6);
      }
    },
    series: ['Neuron Vm (mV)', 'Muscle contraction (0–1)'],
    teaching: 'One motor neuron action potential releases about 100 vesicles, each with ~10 000 ACh molecules — a huge safety factor, which is why neuromuscular transmission almost never fails. Botulinum toxin stops release; curare blocks the receptor; organophosphates block the breakdown of ACh, causing continuous stimulation.',
  },
  {
    id: 'water', name: 'Plant water transport', glyph: '🌿',
    about: 'Transpiration from the leaf pulls a continuous water column up the xylem, held together by cohesion between water molecules and adhesion to the vessel walls.',
    setup: (app) => {
      const w = app.world; w.clear(); w.env.setMedium('freshwater'); w.env.light = 800;
      for (let i = 0; i < 8; i++) w.spawn('rootHair', 700 + i * 80, 1600, { fixed: true });
      for (let j = 0; j < 10; j++) for (let i = 0; i < 2; i++) w.spawn('xylem', 980 + i * 60, 1500 - j * 110, { fixed: true });
      for (let i = 0; i < 10; i++) w.spawn('palisade', 700 + i * 80, 450, { fixed: true });
      for (const x of [820, 1120]) { w.spawn('guardCell', x - 28, 560, { fixed: true }); w.spawn('guardCell', x + 28, 560, { fixed: true }); }
    },
    run: (app, push) => {
      const w = app.world;
      for (let i = 0; i < 200; i++) {
        if (i === 100) { w.env.light = 20; } // dusk: light falls, stomata close
        w.step(30);
        if (i % 4 === 0) {
          const g = w.cells.filter((c) => c.type === 'guardCell');
          push(w.time / 60, (g.reduce((s, c) => s + (c.phase2 || 0), 0) / Math.max(1, g.length)) * 100, w.env.light);
        }
      }
    },
    series: ['Stomatal opening (%)', 'Light (µmol/m²/s)'],
    teaching: 'Water potential drives everything: about −0.3 MPa in the soil, −0.8 in the root, −1.5 in the leaf and −100 MPa in dry air. A tall tree moves water 100 m up under tension, which is why cavitation (an air bubble) is such a serious failure. Stomata open in light and close under drought via abscisic acid.',
  },
  {
    id: 'osmo', name: 'Fish osmoregulation', glyph: '🐟',
    about: 'A freshwater fish is saltier than its water, so water floods in and salts leak out; a marine fish has the opposite problem. The same gill ionocytes run in reverse to solve each.',
    setup: (app) => {
      const w = app.world; w.clear(); w.env.setMedium('freshwater');
      for (let i = 0; i < 10; i++) w.spawn('ionocyteFW', 500 + (i % 5) * 110, 700 + Math.floor(i / 5) * 110, { fixed: true });
      for (let i = 0; i < 10; i++) w.spawn('ionocyteSW', 1200 + (i % 5) * 110, 700 + Math.floor(i / 5) * 110, { fixed: true });
      for (let i = 0; i < 8; i++) w.spawn('fishRBC', 600 + i * 110, 1200);
    },
    run: (app, push) => {
      const w = app.world;
      for (let i = 0; i < 200; i++) {
        if (i === 100) { w.env.setMedium('seawater'); }
        w.step(30);
        if (i % 4 === 0) {
          const fw = w.cells.filter((c) => c.type === 'ionocyteFW' && c.alive).length;
          const sw = w.cells.filter((c) => c.type === 'ionocyteSW' && c.alive).length;
          push(w.time / 60, fw, sw);
        }
      }
    },
    series: ['Freshwater ionocytes alive', 'Seawater ionocytes alive'],
    teaching: 'Freshwater fish produce large volumes of dilute urine and take up ions actively at the gill; marine fish drink seawater and pump chloride out through their ionocytes. Euryhaline fish such as salmon remodel their gills over days when they move between the two — the halfway point of this run shows why the wrong ionocyte fails.',
  },
];

function systemsBench(app) {
  const body = h('div', { class: 'cols' });
  const left = h('div', { class: 'card' }), right = h('div', { class: 'card' });
  const cv = h('canvas', { class: 'bench', width: 460, height: 230 });
  let cur = SYSTEMS[0];
  const show = (s) => {
    cur = s;
    right.innerHTML = '';
    right.append(h('h3', {}, s.glyph + ' ' + s.name), h('p', {}, s.about), cv,
      h('div', { class: 'row' },
        h('button', { class: 'btn sm', onclick: () => { s.setup(app); app.zoomTo(app.world.size / 2, app.world.size / 2, 0.5); toast('Set up: ' + s.name); } }, 'Set up'),
        h('button', { class: 'btn sm primary', onclick: () => run(s) }, 'Run it')),
      h('h4', {}, 'What matters here'), h('p', {}, s.teaching));
  };
  const run = (s) => {
    s.setup(app);
    app.world.time = 0; // demos plot from the start of the run
    const a = [], b = [];
    s.run(app, (t, v1, v2) => { a.push([t, v1]); b.push([t, v2]); });
    drawChart(cv, [{ name: s.series[0], pts: a }, { name: s.series[1], pts: b }], { xFmt: (v) => v.toFixed(1) });
    log(`System demo: ${s.name} — ${s.teaching.slice(0, 120)}…`, 'act');
    addTable(s.name, ['t', s.series[0], s.series[1]], a.map((p, i) => [p[0].toFixed(2), p[1].toFixed(2), (b[i]?.[1] ?? 0).toFixed(2)]).slice(0, 40));
  };
  left.append(h('h4', {}, 'Systems'), ...SYSTEMS.map((s) => h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => show(s) }, s.glyph + ' ' + s.name))));
  body.append(left, right);
  show(SYSTEMS[0]);
  openModal('🔄 Systems', body, { wide: true });
}

// ---------------- evolution ----------------
function evolutionBench(app) {
  const st = { mu: 1e-6, cost: 0.95, drug: 0, gens: 300, N0: 1e6, K: 1e9 };
  const cv = h('canvas', { class: 'bench', width: 460, height: 240 });
  const out = h('div', { class: 'muted' });
  const run = () => {
    // two-genotype deterministic model: sensitive S, resistant R (fitness cost), drug kills S
    let S = st.N0, R = 0;
    const fs = [], fr = [], freq = [];
    for (let g = 0; g < st.gens; g++) {
      const N = S + R, space = 1 - N / st.K;
      const growS = 1 + 0.6 * space - st.drug * 0.55;
      const growR = 1 + 0.6 * space * st.cost - st.drug * 0.02;
      const mutants = S * st.mu;
      S = Math.max(0, S * growS - mutants);
      R = Math.max(0, R * growR + mutants);
      fs.push([g, S]); fr.push([g, R]); freq.push([g, (100 * R) / Math.max(1, S + R)]);
    }
    drawChart(cv, [{ name: 'Sensitive', pts: fs }, { name: 'Resistant', pts: fr }], { log: true, yLabel: 'cells', xFmt: (v) => 'gen ' + v.toFixed(0) });
    const finalFreq = freq[freq.length - 1][1];
    out.innerHTML = `Resistant allele frequency after ${st.gens} generations: <b>${finalFreq.toFixed(2)}%</b>.<br>` +
      (st.drug === 0
        ? `Without the drug, resistance carries a fitness cost (${((1 - st.cost) * 100).toFixed(0)}% slower growth), so mutants stay rare — mutation alone does not spread a trait.`
        : finalFreq > 50
          ? 'Under drug pressure the rare mutant has the whole population to itself: selection, not mutation, is what makes resistance common.'
          : 'The drug is not yet strong enough to give the mutant a decisive advantage; resistance rises slowly.');
    addTable('Evolution sandbox', ['Generation', 'Sensitive', 'Resistant', 'R %'],
      freq.filter((_, i) => i % Math.ceil(st.gens / 20) === 0).map((p, i) => [p[0], fs[p[0]][1].toExponential(2), fr[p[0]][1].toExponential(2), p[1].toFixed(3)]));
  };
  const body = h('div', {},
    h('p', {}, 'Two genotypes compete: a sensitive wild type and a resistant mutant that pays a growth cost. Mutation creates variation; selection decides what happens to it.'),
    cv,
    slider('Mutation rate (per division)', -9, -5, 0.1, -6, (v) => { st.mu = Math.pow(10, v); run(); }, (v) => '10^' + v.toFixed(1)),
    slider('Fitness of the resistant mutant', 0.7, 1.05, 0.01, 0.95, (v) => { st.cost = v; run(); }, (v) => (v * 100).toFixed(0) + '% of wild type'),
    slider('Drug pressure', 0, 1, 0.05, 0, (v) => { st.drug = v; run(); }, (v) => (v === 0 ? 'none' : (v * 100).toFixed(0) + '%')),
    slider('Generations', 50, 1000, 50, 300, (v) => { st.gens = v; run(); }, (v) => v + ''),
    out,
    h('p', { class: 'muted' }, 'This is the whole logic of antibiotic resistance, pesticide resistance and cancer relapse: the variant already exists at low frequency, and the treatment selects it. Combination therapy works because needing two independent mutations at once makes the joint probability vanishingly small.'));
  run();
  openModal('🧭 Evolution sandbox', body, { wide: true });
}
