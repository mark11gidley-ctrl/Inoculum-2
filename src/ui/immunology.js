// IMMUNOLOGY SUITE — the quantitative immune responses: innate-to-adaptive timing, clonal
// selection, affinity maturation, vaccination schedules and the breakdown of self-tolerance.
// Values from Janeway's Immunobiology and WHO immunisation schedules.
import { h, esc, openModal, slider, toast, fmtNum } from './dom.js';
import { drawChart } from './graphs.js';
import { log, addTable } from './notebook.js';
import * as M from '../sim/models.js';

export function installImmunology(app) {
  const TOOLS = [
    { id: 'imm-response', name: 'Infection response timeline', sub: 'Innate → adaptive, hour by hour', glyph: '🛡️', fn: timeline },
    { id: 'imm-clonal', name: 'Clonal selection', sub: 'One antigen picks its lymphocyte', glyph: '🎯', fn: clonal },
    { id: 'imm-affinity', name: 'Affinity maturation', sub: 'Somatic hypermutation in a germinal centre', glyph: '🔬', fn: affinity },
    { id: 'imm-vaccine', name: 'Vaccination schedule', sub: 'Prime, boost and waning', glyph: '💉', fn: vaccine },
    { id: 'imm-tolerance', name: 'Tolerance and autoimmunity', sub: 'Central and peripheral checkpoints', glyph: '⚖️', fn: tolerance },
  ];
  for (const t of TOOLS) {
    app.tools.push({
      id: t.id, name: t.name, sub: t.sub, cat: 'Immunology', glyph: t.glyph, color: '#63b3ed',
      tip: () => `<b>${esc(t.name)}</b><div>${esc(t.sub)}</div>`,
      activate: () => { app.visited?.add(t.id); t.fn(app); }, info: () => { app.visited?.add(t.id); t.fn(app); },
    });
  }
}

const cv = (w = 470, hh = 240) => { const c = h('canvas', { class: 'bench' }); const d = devicePixelRatio || 1; c.width = w * d; c.height = hh * d; c.style.width = w + 'px'; c.style.height = hh + 'px'; return c; };

// ---------------- infection timeline ----------------
function timeline(app) {
  const c = cv(470, 260), res = h('div', { class: 'card' });
  let dose = 1000, primed = false, innateOk = 1;
  const run = () => {
    const pathogen = [], innate = [], tcell = [], ab = [];
    let P = dose;
    for (let hr = 0; hr <= 336; hr += 2) {
      const d = hr / 24;
      const inn = innateOk * (1 - Math.exp(-hr / 6)) * Math.exp(-hr / 220); // minutes to hours, then resolves
      const adaptive = primed ? 1 / (1 + Math.exp(-(d - 1.5) * 3)) : 1 / (1 + Math.exp(-(d - 5) * 1.4)); // memory responds in days, naive in a week
      const antibody = primed ? 1 / (1 + Math.exp(-(d - 2.5) * 2.2)) * 3 : 1 / (1 + Math.exp(-(d - 8) * 1.1));
      const kill = inn * 0.35 + adaptive * 0.9 + antibody * 0.5;
      P = Math.max(0.01, P * Math.exp((0.35 - kill * 0.5) * 2));
      P = Math.min(P, 1e9);
      pathogen.push([d, P]); innate.push([d, inn * 100]); tcell.push([d, adaptive * 100]); ab.push([d, Math.min(300, antibody * 100)]);
    }
    drawChart(c, [{ name: 'pathogen', pts: pathogen }], { xLabel: 'days', yLabel: 'organisms', log: true, xFmt: (v) => 'd' + v.toFixed(0), title: 'Infection' });
    const peak = pathogen.reduce((a, b) => (b[1] > a[1] ? b : a));
    const cleared = pathogen.find((p) => p[0] > peak[0] && p[1] < 1);
    res.innerHTML = `<div class="kv"><span>Peak burden</span><b>${fmtNum(peak[1])} at day ${peak[0].toFixed(1)}</b></div>
      <div class="kv"><span>Cleared by</span><b>${cleared ? 'day ' + cleared[0].toFixed(1) : 'not cleared in 14 days'}</b></div>
      <div class="kv"><span>Innate response</span><b>${innateOk > 0.5 ? 'intact' : 'impaired'}</b></div>
      <div class="kv"><span>Prior immunity</span><b>${primed ? 'memory present' : 'naive'}</b></div>
      <p class="muted">${primed ? 'A memory response starts in 1–3 days instead of 5–7, with antibody already of high affinity and the IgG class. That head start is the whole point of vaccination.' : 'A naive response needs 5–7 days: antigen must reach a lymph node, find the one lymphocyte in 10⁵ that fits, and expand it.'}</p>`;
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'Barriers act immediately, innate immunity within minutes to hours, and adaptive immunity after days. Changing which arm works shows what each one actually contributes.')),
    slider('Starting inoculum', 10, 100000, 10, 1000, (v) => { dose = +v; run(); }, (v) => fmtNum(+v)),
    slider('Innate function', 0, 1, 0.05, 1, (v) => { innateOk = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    h('button', { class: 'btn sm', onclick: (e) => { primed = !primed; e.target.classList.toggle('on'); run(); } }, 'Previously vaccinated or infected'),
    c, res);
  openModal('🛡️ Infection response timeline', body, { wide: true });
  run();
}

// ---------------- clonal selection ----------------
function clonal(app) {
  const c = cv(470, 250), res = h('div', { class: 'card' });
  let repertoire = 1e7, precursor = 100;
  const run = () => {
    const pts = [], others = [];
    let n = precursor;
    for (let d = 0; d <= 12; d += 0.25) {
      n = precursor * Math.pow(2, d / 0.33); // doubling roughly every 8 hours
      pts.push([d, Math.min(n, 1e9)]);
      others.push([d, precursor]);
    }
    const final = Math.min(pts[pts.length - 1][1], 1e9);
    drawChart(c, [{ name: 'selected clone', pts }, { name: 'every other clone', pts: others }], { xLabel: 'days', yLabel: 'cells', log: true, xFmt: (v) => 'd' + v.toFixed(0), title: 'Clonal expansion' });
    res.innerHTML = `<div class="kv"><span>Repertoire size</span><b>${fmtNum(repertoire)} distinct receptors</b></div>
      <div class="kv"><span>Precursors that fit this antigen</span><b>${precursor}</b></div>
      <div class="kv"><span>After 12 days</span><b>${fmtNum(final)} cells</b></div>
      <div class="kv"><span>Expansion</span><b>${fmtNum(final / precursor)}-fold</b></div>
      <p class="muted">The repertoire is built before any antigen is ever seen, by V(D)J recombination — which is why a receptor exists for molecules that do not occur in nature. Antigen does not instruct the cell; it selects one that already fits, and that cell divides every 6–8 hours.</p>`;
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'Burnet\'s clonal selection theory, 1957: each lymphocyte carries one receptor, antigen finds the few that match, and only those divide.')),
    slider('Repertoire size', 1e6, 1e8, 1e6, 1e7, (v) => { repertoire = +v; run(); }, (v) => fmtNum(+v)),
    slider('Antigen-specific precursors', 10, 1000, 10, 100, (v) => { precursor = +v; run(); }, (v) => v + ' cells'),
    c, res);
  openModal('🎯 Clonal selection', body, { wide: true });
  run();
}

// ---------------- affinity maturation ----------------
function affinity(app) {
  const c = cv(470, 250), res = h('div', { class: 'card' });
  let rounds = 6, mutRate = 1e-3, selection = 0.1;
  const run = () => {
    const rng = M.makeRng(42);
    let pop = Array.from({ length: 200 }, () => 1e-6); // Kd in M, starting at micromolar
    const best = [], mean = [];
    for (let r = 0; r <= rounds; r++) {
      best.push([r, pop.reduce((a, b) => Math.min(a, b))]);
      mean.push([r, pop.reduce((a, b) => a + b, 0) / pop.length]);
      // mutate: each cell's affinity changes, most for the worse
      pop = pop.map((kd) => kd * Math.exp((rng() - 0.72) * mutRate * 2500));
      // select: only the tightest binders capture antigen and survive
      pop.sort((a, b) => a - b);
      const keep = Math.max(10, Math.floor(pop.length * selection));
      pop = pop.slice(0, keep);
      while (pop.length < 200) pop.push(pop[Math.floor(rng() * keep)]);
    }
    drawChart(c, [
      { name: 'best clone Kd (M)', pts: best.map(([r, k]) => [r, k]) },
      { name: 'population mean Kd (M)', pts: mean },
    ], { xLabel: 'germinal centre round', yLabel: 'Kd (M)', log: true, xFmt: (v) => 'r' + v.toFixed(0), title: 'Affinity maturation' });
    const gain = best[0][1] / best[best.length - 1][1];
    res.innerHTML = `<div class="kv"><span>Starting affinity</span><b>Kd ≈ ${best[0][1].toExponential(1)} M</b></div>
      <div class="kv"><span>Final affinity</span><b>Kd ≈ ${best[best.length - 1][1].toExponential(1)} M</b></div>
      <div class="kv"><span>Improvement</span><b>${gain.toFixed(0)}-fold</b></div>
      <p class="muted">AID deliberately mutates the antibody variable genes about a million times faster than the rest of the genome. Most mutations are harmful, but follicular helper T cells provide only enough survival signal for the tightest binders — Darwinian selection inside a lymph node, over about a week. Real responses improve affinity 10–1000 fold.</p>`;
    addTable('Affinity maturation', ['round', 'best Kd (M)'], best.map(([r, k]) => [String(r), k.toExponential(2)]));
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'In a germinal centre, B cells mutate their own antibody genes and compete for a limited supply of antigen. The best binders survive and mutate again.')),
    slider('Germinal centre rounds', 1, 12, 1, 6, (v) => { rounds = +v; run(); }, (v) => v + ' rounds'),
    slider('Hypermutation rate', 2e-4, 3e-3, 1e-4, 1e-3, (v) => { mutRate = +v; run(); }, (v) => (+v).toExponential(1)),
    slider('Selection stringency', 0.02, 0.5, 0.02, 0.1, (v) => { selection = +v; run(); }, (v) => 'top ' + Math.round(v * 100) + '%'),
    c, res);
  openModal('🔬 Affinity maturation', body, { wide: true });
  run();
}

// ---------------- vaccination ----------------
function vaccine(app) {
  const c = cv(470, 250), res = h('div', { class: 'card' });
  let doses = [0, 28], halfLife = 120, protective = 10;
  const run = () => {
    const pts = []; let memory = 0;
    for (let d = 0; d <= 730; d += 2) {
      let titre = 0;
      doses.forEach((t0, i) => {
        if (d < t0) return;
        const since = d - t0;
        const amp = i === 0 ? 30 : 30 * Math.pow(4, i); // each boost gives a larger, faster response
        const rise = 1 / (1 + Math.exp(-(since - (i === 0 ? 14 : 5)) / (i === 0 ? 3 : 1.5)));
        titre += amp * rise * Math.exp(-Math.max(0, since - 30) * Math.LN2 / halfLife);
      });
      memory = Math.max(memory, titre * 0.05);
      pts.push([d, Math.max(titre + memory * 0.4, 0.1)]);
    }
    drawChart(c, [{ name: 'antibody titre', pts }, { name: 'protective threshold', pts: [[0, protective], [730, protective]] }],
      { xLabel: 'days', yLabel: 'titre (arbitrary)', log: true, xFmt: (v) => 'd' + v.toFixed(0), title: 'Prime, boost and waning' });
    const protectedDays = pts.filter((p) => p[1] >= protective).length * 2;
    const lastAbove = [...pts].reverse().find((p) => p[1] >= protective);
    res.innerHTML = `<div class="kv"><span>Schedule</span><b>${doses.map((d) => 'day ' + d).join(', ')}</b></div>
      <div class="kv"><span>Days above threshold</span><b>${protectedDays} of 730</b></div>
      <div class="kv"><span>Protection lasts until</span><b>${lastAbove ? 'day ' + lastAbove[0] : 'never reached'}</b></div>
      <p class="muted">The second dose is not a repeat: memory B cells respond in days instead of weeks, make more antibody, and make it of higher affinity and of the IgG class. That is why schedules space doses at least 3–4 weeks apart — the germinal centre needs time to finish.</p>`;
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'Primary and secondary antibody responses, with decay. Change the interval between doses and watch how much difference the timing makes.')),
    slider('Interval to second dose (days)', 7, 180, 7, 28, (v) => { doses = [0, +v]; run(); }, (v) => v + ' days'),
    slider('Antibody half-life (days)', 20, 400, 10, 120, (v) => { halfLife = +v; run(); }, (v) => v + ' d'),
    slider('Protective threshold', 1, 50, 1, 10, (v) => { protective = +v; run(); }, (v) => String(v)),
    h('div', { class: 'row' },
      h('button', { class: 'btn sm', onclick: () => { doses = [0]; run(); } }, 'Single dose'),
      h('button', { class: 'btn sm', onclick: () => { doses = [0, 28]; run(); } }, 'Two doses'),
      h('button', { class: 'btn sm', onclick: () => { doses = [0, 28, 180]; run(); } }, 'Three doses'),
      h('button', { class: 'btn sm', onclick: () => { doses = [0, 28, 180, 365]; run(); } }, 'With annual booster')),
    c, res);
  openModal('💉 Vaccination schedule', body, { wide: true });
  run();
}

// ---------------- tolerance ----------------
function tolerance(app) {
  const c = cv(470, 230), res = h('div', { class: 'card' });
  let central = 1, treg = 1, mimicry = 0;
  const run = () => {
    const start = 1e6; // self-reactive precursors generated
    const afterCentral = start * (1 - 0.96 * central);
    const afterPeripheral = afterCentral * (1 - 0.8 * treg);
    const activated = afterPeripheral * (0.001 + mimicry * 0.4);
    drawChart(c, [{
      name: 'self-reactive cells', pts: [[0, start], [1, afterCentral], [2, afterPeripheral], [3, Math.max(0.1, activated)]],
    }], { xLabel: 'checkpoint', yLabel: 'cells', log: true, xFmt: (v) => ['generated', 'after thymus', 'after Tregs', 'activated'][v] || '', title: 'Where self-reactive cells are removed' });
    const risk = activated > 1000 ? 'high' : activated > 50 ? 'moderate' : 'low';
    res.innerHTML = `<div class="kv"><span>Self-reactive precursors</span><b>${fmtNum(start)}</b></div>
      <div class="kv"><span>Deleted in the thymus</span><b>${Math.round(96 * central)}%</b></div>
      <div class="kv"><span>Suppressed by Tregs</span><b>${Math.round(80 * treg)}%</b></div>
      <div class="kv"><span>Activated self-reactive cells</span><b>${fmtNum(Math.max(0, activated))}</b></div>
      <div class="card ${risk === 'low' ? 'pass' : 'fail'}"><b>Autoimmunity risk: ${risk}</b>
      <p class="muted">${central < 0.6 ? 'Failed negative selection: AIRE mutations stop the thymus displaying tissue antigens, and the result is the multi-organ autoimmunity of APECED.' : treg < 0.6 ? 'Failed peripheral tolerance: without FOXP3 Tregs, IPEX syndrome appears within months of birth.' : mimicry > 0.3 ? 'Molecular mimicry: a microbial epitope resembling a self protein can break tolerance in an otherwise normal immune system — as in rheumatic fever after streptococcal infection.' : 'Both checkpoints intact — a few self-reactive cells remain, which is normal, but they are never given the signals to act.'}</p></div>`;
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'Tolerance is not the absence of self-reactive lymphocytes but their control. Two checkpoints do most of the work, and autoimmunity is what happens when either fails.')),
    slider('Central tolerance (thymic deletion)', 0, 1, 0.05, 1, (v) => { central = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    slider('Peripheral tolerance (Tregs)', 0, 1, 0.05, 1, (v) => { treg = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    slider('Molecular mimicry from infection', 0, 1, 0.05, 0, (v) => { mimicry = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    c, res);
  openModal('⚖️ Tolerance and autoimmunity', body, { wide: true });
  run();
}
