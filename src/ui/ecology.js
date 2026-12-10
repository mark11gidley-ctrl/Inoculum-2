// ECOLOGY & MICROBIOME SANDBOX — population-level models that run alongside the dish.
// Lotka–Volterra, chemostat, quorum sensing, resistance spread, the nitrogen cycle and gut community shifts.
import { h, esc, openModal, slider, toast, fmtNum } from './dom.js';
import { drawChart } from './graphs.js';
import { log, addTable } from './notebook.js';
import * as M from '../sim/models.js';

export function installEcology(app) {
  const TOOLS = [
    { id: 'eco-predprey', name: 'Predator and prey', sub: 'Lotka–Volterra cycles', glyph: '🦠', fn: predPrey },
    { id: 'eco-chemostat', name: 'Chemostat', sub: 'Continuous culture and washout', glyph: '🫙', fn: chemostat },
    { id: 'eco-quorum', name: 'Quorum sensing & biofilm', sub: 'Density-dependent switching', glyph: '🫧', fn: quorum },
    { id: 'eco-resistance', name: 'Resistance spread', sub: 'Selection and plasmid transfer', glyph: '🧫', fn: resistance },
    { id: 'eco-nitrogen', name: 'Nitrogen cycle', sub: 'Fixation, nitrification, denitrification', glyph: '🌱', fn: nitrogen },
    { id: 'eco-microbiome', name: 'Gut microbiome', sub: 'Diet, antibiotics and recovery', glyph: '🦑', fn: microbiome },
  ];
  for (const t of TOOLS) {
    app.tools.push({
      id: t.id, name: t.name, sub: t.sub, cat: 'Ecology', glyph: t.glyph, color: '#68d391',
      tip: () => `<b>${esc(t.name)}</b><div>${esc(t.sub)}</div>`,
      activate: () => { app.visited?.add(t.id); t.fn(app); }, info: () => { app.visited?.add(t.id); t.fn(app); },
    });
  }
}

const cv = (w = 470, hh = 240) => { const c = h('canvas', { class: 'bench' }); const d = devicePixelRatio || 1; c.width = w * d; c.height = hh * d; c.style.width = w + 'px'; c.style.height = hh + 'px'; return c; };

// ---------------- Lotka–Volterra ----------------
function predPrey(app) {
  const c = cv(470, 250), c2 = cv(470, 220), res = h('div', { class: 'card' });
  let a = 1.0, b = 0.02, cc = 0.5, dd = 0.01, K = 0;
  const run = () => {
    let x = 60, y = 25; const dt = 0.01;
    const prey = [], pred = [], phase = [];
    for (let i = 0; i <= 6000; i++) {
      const t = i * dt;
      const growth = K > 0 ? a * x * (1 - x / K) : a * x;
      const dx = growth - b * x * y;
      const dy = dd * x * y - cc * y;
      x = Math.max(0, x + dx * dt); y = Math.max(0, y + dy * dt);
      if (i % 10 === 0) { prey.push([t, x]); pred.push([t, y]); phase.push([x, y]); }
    }
    drawChart(c, [{ name: 'prey (bacteria)', pts: prey }, { name: 'predator (amoebae)', pts: pred }], { xLabel: 'time', yLabel: 'population', xFmt: (v) => v.toFixed(0), title: 'Populations over time' });
    drawChart(c2, [{ name: 'trajectory', pts: phase }], { xLabel: 'prey', yLabel: 'predator', xFmt: (v) => v.toFixed(0), title: 'Phase plane' });
    res.innerHTML = `<div class="kv"><span>Equilibrium prey</span><b>${(cc / dd).toFixed(1)}</b></div>
      <div class="kv"><span>Equilibrium predator</span><b>${(a / b).toFixed(1)}</b></div>
      <div class="kv"><span>Period of the cycle</span><b>≈ ${(2 * Math.PI / Math.sqrt(a * cc)).toFixed(1)} time units</b></div>
      <p class="muted">${K > 0 ? 'With a carrying capacity the closed orbit becomes an inward spiral — the populations settle instead of cycling forever.' : 'The classical model has neutral cycles: predator peaks always lag prey peaks by a quarter of a period. That lag is the signature ecologists look for in real data.'}</p>`;
    addTable('Predator–prey run', ['time', 'prey', 'predator'], prey.filter((_, i) => i % 60 === 0).map(([t, v], i) => [t.toFixed(1), v.toFixed(1), pred[i * 60][1].toFixed(1)]));
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'Two coupled differential equations, the oldest model in ecology (Lotka 1925, Volterra 1926): prey grow exponentially, predators starve without them, and the two populations chase each other round a closed loop.'),
      h('b', { class: 'seq' }, 'dx/dt = ax − bxy    dy/dt = dxy − cy')),
    slider('Prey growth rate a', 0.2, 2, 0.05, 1, (v) => { a = +v; run(); }, (v) => (+v).toFixed(2)),
    slider('Predation rate b', 0.005, 0.06, 0.005, 0.02, (v) => { b = +v; run(); }, (v) => (+v).toFixed(3)),
    slider('Predator death rate c', 0.1, 1.5, 0.05, 0.5, (v) => { cc = +v; run(); }, (v) => (+v).toFixed(2)),
    slider('Conversion efficiency d', 0.002, 0.03, 0.002, 0.01, (v) => { dd = +v; run(); }, (v) => (+v).toFixed(3)),
    slider('Prey carrying capacity (0 = none)', 0, 300, 10, 0, (v) => { K = +v; run(); }, (v) => (+v === 0 ? 'none' : v)),
    c, c2, res);
  openModal('🦠 Predator and prey', body, { wide: true });
  run();
}

// ---------------- chemostat ----------------
function chemostat(app) {
  const c = cv(470, 250), res = h('div', { class: 'card' });
  let D = 0.3, S0 = 1.0, umax = 1.0, Ks = 0.05, Y = 0.5;
  const run = () => {
    let X = 0.05, S = S0; const dt = 0.01;
    const xs = [], ss = [];
    for (let i = 0; i <= 8000; i++) {
      const t = i * dt;
      const mu = umax * S / (Ks + S);
      const dX = (mu - D) * X;
      const dS = D * (S0 - S) - mu * X / Y;
      X = Math.max(0, X + dX * dt); S = Math.max(0, S + dS * dt);
      if (i % 20 === 0) { xs.push([t, X]); ss.push([t, S]); }
    }
    drawChart(c, [{ name: 'biomass (g/L)', pts: xs }, { name: 'substrate (g/L)', pts: ss }], { xLabel: 'h', yLabel: 'g/L', xFmt: (v) => v.toFixed(0) + 'h', title: 'Continuous culture' });
    const Dcrit = umax * S0 / (Ks + S0);
    const Sss = Ks * D / (umax - D);
    res.innerHTML = `<div class="kv"><span>Dilution rate D</span><b>${D.toFixed(2)} /h</b></div>
      <div class="kv"><span>Critical dilution rate</span><b>${Dcrit.toFixed(2)} /h</b></div>
      <div class="kv"><span>Steady-state substrate</span><b>${D < umax ? Sss.toFixed(3) + ' g/L' : 'washout'}</b></div>
      <div class="kv"><span>Steady-state biomass</span><b>${D < Dcrit ? (Y * (S0 - Sss)).toFixed(3) + ' g/L' : '0 — washed out'}</b></div>
      <p class="muted">${D >= Dcrit ? 'Dilution exceeds the maximum growth rate, so the culture is flushed out faster than it can divide.' : 'At steady state the growth rate equals the dilution rate — so you set how fast the cells grow simply by setting the pump.'}</p>`;
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'A chemostat holds a culture in permanent exponential growth: fresh medium in, culture out, at the same rate. Growth rate is then set by the operator, not by the organism — which is why it is the reference tool for physiology and for evolution experiments.'),
      h('b', { class: 'seq' }, 'µ = µmax·S/(Ks+S);  at steady state µ = D')),
    slider('Dilution rate D (/h)', 0.02, 1.4, 0.02, 0.3, (v) => { D = +v; run(); }, (v) => (+v).toFixed(2)),
    slider('Feed substrate S₀ (g/L)', 0.1, 5, 0.1, 1, (v) => { S0 = +v; run(); }, (v) => (+v).toFixed(1)),
    slider('µmax (/h)', 0.2, 2, 0.05, 1, (v) => { umax = +v; run(); }, (v) => (+v).toFixed(2)),
    slider('Ks (g/L)', 0.005, 0.5, 0.005, 0.05, (v) => { Ks = +v; run(); }, (v) => (+v).toFixed(3)),
    c, res);
  openModal('🫙 Chemostat', body, { wide: true });
  run();
}

// ---------------- quorum sensing ----------------
function quorum(app) {
  const c = cv(470, 250), res = h('div', { class: 'card' });
  let n0 = 10, thresh = 1e-8, degrade = 0.05;
  const run = () => {
    let N = n0, A = 0; const dt = 0.05; // h
    const dens = [], sig = [], biof = [];
    let on = false;
    for (let i = 0; i <= 600; i++) {
      const t = i * dt;
      const mu = on ? 0.25 : 0.6; // biofilm cells grow more slowly
      N = Math.min(1e9, N * Math.exp(mu * dt));
      A += (N * 1e-18 * 3600 * dt) - A * degrade * dt; // autoinducer production per cell
      if (!on && A > thresh) { on = true; }
      dens.push([t, N]); sig.push([t, A / thresh]); biof.push([t, on ? 1 : 0]);
    }
    drawChart(c, [{ name: 'cell density (per mL)', pts: dens }], { xLabel: 'h', yLabel: 'cells/mL', log: true, xFmt: (v) => v.toFixed(0) + 'h', title: 'Growth and the switch' });
    const switchT = biof.find((p) => p[1] === 1);
    res.innerHTML = `<div class="kv"><span>Starting density</span><b>${fmtNum(n0)} cells/mL</b></div>
      <div class="kv"><span>Quorum reached at</span><b>${switchT ? switchT[0].toFixed(1) + ' h' : 'not reached'}</b></div>
      <div class="kv"><span>Density at switching</span><b>${switchT ? fmtNum(dens.find((p) => p[0] === switchT[0])[1]) + ' cells/mL' : '—'}</b></div>
      <p class="muted">Each cell releases a small autoinducer continuously. Below the quorum it diffuses away; above it, the signal binds its receptor and switches on biofilm genes, toxins and bioluminescence together. This is how Vibrio fischeri lights up only inside the squid light organ, and why diluting a culture silences it.</p>`;
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'Bacteria count themselves. Autoinducer accumulates in proportion to cell number; past a threshold the population switches its behaviour all at once.')),
    slider('Starting density (cells/mL)', 1, 100000, 1, 10, (v) => { n0 = +v; run(); }, (v) => fmtNum(+v)),
    slider('Quorum threshold (M)', 1e-9, 1e-7, 1e-9, 1e-8, (v) => { thresh = +v; run(); }, (v) => (+v).toExponential(1)),
    slider('Signal breakdown rate (/h)', 0, 0.5, 0.01, 0.05, (v) => { degrade = +v; run(); }, (v) => (+v).toFixed(2)),
    c, res);
  openModal('🫧 Quorum sensing', body, { wide: true });
  run();
}

// ---------------- resistance spread ----------------
function resistance(app) {
  const c = cv(470, 250), res = h('div', { class: 'card' });
  let mut = 1e-8, cost = 0.1, drug = 0, transfer = 0, cycles = 1;
  const run = () => {
    let S = 1e6, R = 0; const dt = 0.1; // h
    const ss = [], rr = [], ff = [];
    for (let i = 0; i <= 1200; i++) {
      const t = i * dt;
      const onDrug = cycles === 0 ? drug > 0 : (Math.floor(t / 24) % 2 === 0) && drug > 0;
      const killS = onDrug ? drug * 0.9 : 0;
      const muS = 0.7 * (1 - Math.min(0.99, killS));
      const muR = 0.7 * (1 - cost);
      const newMut = S * mut * muS * dt;
      const hgt = transfer * S * R / (S + R + 1) * dt;
      S = Math.max(0, S * Math.exp((muS - (onDrug ? drug * 1.2 : 0)) * dt) - newMut - hgt);
      R = Math.min(1e9, R * Math.exp(muR * dt) + newMut + hgt);
      const total = S + R;
      if (total > 1e9) { S *= 1e9 / total; R *= 1e9 / total; }
      if (i % 5 === 0) { ss.push([t, Math.max(1, S)]); rr.push([t, Math.max(1e-3, R)]); ff.push([t, R / (S + R) * 100]); }
    }
    drawChart(c, [{ name: 'susceptible', pts: ss }, { name: 'resistant', pts: rr }], { xLabel: 'h', yLabel: 'cells', log: true, xFmt: (v) => v.toFixed(0) + 'h', title: 'Selection over 5 days' });
    const finalF = ff[ff.length - 1][1];
    res.innerHTML = `<div class="kv"><span>Resistant fraction at 120 h</span><b>${finalF.toFixed(2)}%</b></div>
      <div class="kv"><span>Fitness cost of resistance</span><b>${Math.round(cost * 100)}%</b></div>
      <div class="kv"><span>Horizontal transfer</span><b>${transfer > 0 ? 'on (conjugation)' : 'off'}</b></div>
      <p class="muted">${finalF > 50 ? 'Resistance has taken over. Note that it only does so under drug pressure — the mutants were already there.' : cost > 0.3 && drug === 0 ? 'Without the drug, the fitness cost means resistant cells are outcompeted and fade away.' : 'Mutation supplies variation at a constant low rate; the drug decides whether it matters.'} Antibiotics do not create resistance, they select for it.</p>`;
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'A susceptible population, a rare resistant mutant, and a drug. Resistance usually costs something to carry, so the outcome depends on how often the drug is present.')),
    slider('Mutation rate (per division)', 1e-10, 1e-6, 1e-10, 1e-8, (v) => { mut = +v; run(); }, (v) => (+v).toExponential(1)),
    slider('Fitness cost of resistance', 0, 0.6, 0.05, 0.1, (v) => { cost = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    slider('Drug exposure', 0, 1, 0.05, 0, (v) => { drug = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    slider('Plasmid transfer rate', 0, 0.02, 0.001, 0, (v) => { transfer = +v; run(); }, (v) => (+v).toFixed(3)),
    h('button', { class: 'btn sm', onclick: (e) => { cycles = cycles ? 0 : 1; e.target.classList.toggle('on'); run(); } }, 'Continuous instead of cycled dosing'),
    c, res);
  openModal('🧫 Resistance spread', body, { wide: true });
  run();
}

// ---------------- nitrogen cycle ----------------
function nitrogen(app) {
  const c = cv(470, 250), res = h('div', { class: 'card' });
  let o2 = 0.8, fixers = 0.3, load = 1;
  const run = () => {
    let n2 = 100, nh4 = load, no2 = 0, no3 = 0, org = 10; const dt = 0.1;
    const A = [], B = [], C = [], D = [];
    for (let i = 0; i <= 1000; i++) {
      const t = i * dt;
      const fix = fixers * 0.02 * (1 - o2 * 0.8) * dt;            // nitrogenase is oxygen-sensitive
      const nitr1 = nh4 * 0.25 * o2 * dt;                          // Nitrosomonas: NH4+ -> NO2-
      const nitr2 = no2 * 0.45 * o2 * dt;                          // Nitrobacter: NO2- -> NO3-
      const denit = no3 * 0.3 * (1 - o2) * dt;                     // anaerobic: NO3- -> N2
      const uptake = no3 * 0.08 * dt;
      const mineral = org * 0.05 * dt;
      n2 += denit - fix; nh4 += fix + mineral - nitr1; no2 += nitr1 - nitr2; no3 += nitr2 - denit - uptake; org += uptake - mineral;
      nh4 = Math.max(0, nh4); no2 = Math.max(0, no2); no3 = Math.max(0, no3);
      if (i % 4 === 0) { A.push([t, nh4]); B.push([t, no2]); C.push([t, no3]); D.push([t, org]); }
    }
    drawChart(c, [{ name: 'ammonium', pts: A }, { name: 'nitrite', pts: B }, { name: 'nitrate', pts: C }, { name: 'organic N', pts: D }], { xLabel: 'days', yLabel: 'mg/L N', xFmt: (v) => v.toFixed(0) + 'd', title: 'Nitrogen pools' });
    res.innerHTML = `<div class="kv"><span>Final ammonium</span><b>${A[A.length - 1][1].toFixed(2)} mg/L</b></div>
      <div class="kv"><span>Final nitrite</span><b>${B[B.length - 1][1].toFixed(2)} mg/L</b></div>
      <div class="kv"><span>Final nitrate</span><b>${C[C.length - 1][1].toFixed(2)} mg/L</b></div>
      <p class="muted">${o2 < 0.3 ? 'Low oxygen: nitrification stalls, ammonia accumulates and denitrification returns nitrogen to the air as N₂ gas.' : 'Well oxygenated: ammonia is converted through nitrite to nitrate within days. This is exactly what "cycling" a new aquarium means — and why the nitrite spike comes second.'}</p>`;
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'Nitrogen moves between five pools: N₂ gas, ammonium, nitrite, nitrate and organic nitrogen. Different organisms run each arrow, and oxygen decides which of them can work.')),
    slider('Dissolved oxygen', 0, 1, 0.05, 0.8, (v) => { o2 = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    slider('Nitrogen fixers present', 0, 1, 0.05, 0.3, (v) => { fixers = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    slider('Ammonia load (mg/L)', 0, 6, 0.1, 1, (v) => { load = +v; run(); }, (v) => (+v).toFixed(1)),
    c, res);
  openModal('🌱 Nitrogen cycle', body, { wide: true });
  run();
}

// ---------------- gut microbiome ----------------
function microbiome(app) {
  const c = cv(470, 250), res = h('div', { class: 'card' });
  let fibre = 0.5, abx = 0, fmt = false;
  const run = () => {
    const taxa = [
      { n: 'Bacteroides (fibre degraders)', k: 0.25, abx: 0.9, base: 30 },
      { n: 'Firmicutes / butyrate producers', k: 0.3, abx: 0.95, base: 40 },
      { n: 'Bifidobacterium', k: 0.2, abx: 0.85, base: 12 },
      { n: 'Proteobacteria (E. coli etc.)', k: -0.1, abx: 0.4, base: 6 },
      { n: 'Clostridioides difficile', k: -0.2, abx: 0.05, base: 0.2 },
    ];
    let pops = taxa.map((t) => t.base);
    const series = taxa.map((t) => ({ name: t.n, pts: [] }));
    for (let day = 0; day <= 60; day++) {
      const onAbx = abx > 0 && day >= 10 && day < 10 + abx * 10;
      pops = pops.map((p, i) => {
        const t = taxa[i];
        let g = 1 + (t.k * (t.k > 0 ? fibre : 1 - fibre)) * 0.25;
        if (onAbx) g *= 1 - t.abx * 0.8;
        if (fmt && day === 25) p = t.base; // faecal transplant restores the donor community
        return Math.max(0.01, p * g);
      });
      const total = pops.reduce((s, x) => s + x, 0);
      pops.forEach((p, i) => series[i].pts.push([day, p / total * 100]));
    }
    drawChart(c, series, { xLabel: 'day', yLabel: '% of community', xFmt: (v) => 'd' + v.toFixed(0), title: 'Community composition' });
    const final = series.map((s) => s.pts[s.pts.length - 1][1]);
    const shannon = -final.map((p) => p / 100).filter((p) => p > 0).reduce((s, p) => s + p * Math.log(p), 0);
    res.innerHTML = `<div class="kv"><span>Shannon diversity</span><b>${shannon.toFixed(2)}</b></div>
      <div class="kv"><span>C. difficile share</span><b>${final[4].toFixed(2)}%</b></div>
      <div class="kv"><span>Butyrate producers</span><b>${final[1].toFixed(1)}%</b></div>
      <p class="muted">${final[4] > 5 ? 'C. difficile has bloomed into the space the antibiotic cleared — exactly how post-antibiotic colitis starts.' : fibre < 0.3 ? 'A low-fibre diet starves the butyrate producers that feed the colonocytes themselves.' : 'A diverse, fibre-fed community keeps opportunists down by competing for the same niche.'}</p>`;
    addTable('Microbiome composition (day 60)', ['taxon', '% of community'], taxa.map((t, i) => [t.n, final[i].toFixed(2)]));
  };
  const body = h('div', {},
    h('div', { class: 'card' }, h('p', {}, 'Five functional groups competing in a colon. Fibre feeds the fermenters, antibiotics clear space for opportunists, and a faecal transplant restores the community wholesale.')),
    slider('Dietary fibre', 0, 1, 0.05, 0.5, (v) => { fibre = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    slider('Antibiotic course (days from day 10)', 0, 1, 0.1, 0, (v) => { abx = +v; run(); }, (v) => Math.round(v * 10) + ' days'),
    h('button', { class: 'btn sm', onclick: (e) => { fmt = !fmt; e.target.classList.toggle('on'); run(); } }, 'Faecal transplant on day 25'),
    c, res);
  openModal('🦑 Gut microbiome', body, { wide: true });
  run();
}
