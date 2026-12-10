// LAB TOOLS — expansion benches. Metadata in src/data/tools2.js.
import { h, esc, openModal, slider, toast, fmtNum } from './dom.js';
import { drawChart } from './graphs.js';
import { log, addTable } from './notebook.js';
import { srcText } from '../data/sources.js';
import { GENES, CODONS } from '../data/genetics.js';
import * as M from '../sim/models.js';

// monoisotopic residue masses (Da) — standard values used in proteomics
const RES = { G: 57.02146, A: 71.03711, S: 87.03203, P: 97.05276, V: 99.06841, T: 101.04768, C: 103.00919, L: 113.08406, I: 113.08406, N: 114.04293, D: 115.02694, Q: 128.05858, K: 128.09496, E: 129.04259, M: 131.04049, H: 137.05891, F: 147.06841, R: 156.10111, Y: 163.06333, W: 186.07931 };
const WATER = 18.01056, PROTON = 1.00728;

export function installLabTools2(app) {
  const reg = app.reg;
  const BENCH = {
    confocal: confocalBench, superres: superresBench, frap: frapBench, microinjection: injectBench,
    electroporator: eporBench, cryostore: cryoBench, qpcr: qpcrBench, sequencer: seqBench,
    chromatography: chromBench, massspec: msBench, mic: micBench, smear: smearBench,
    ames: amesBench, ecgrig: meaBench,
  };
  for (const t of reg.tools) {
    if (!BENCH[t.id]) continue;
    app.tools.push({
      id: t.id, name: t.name, sub: t.sub, cat: t.cat, glyph: t.glyph, color: '#9f7aea',
      tip: () => `<b>${esc(t.name)}</b><div>${esc(t.desc)}</div>`,
      activate: () => { app.visited?.add(t.id); open(app, t, BENCH[t.id]); },
      info: () => { app.visited?.add(t.id); open(app, t, BENCH[t.id]); },
    });
  }
  const prev = app.openBench;
  app.openBench = (id) => {
    const t = reg.tools.find((x) => x.id === id);
    if (t && BENCH[id]) return open(app, t, BENCH[id]);
    return prev ? prev(id) : null;
  };
}

function open(app, t, builder) {
  const body = h('div', { class: 'cols' });
  const info = h('div', { class: 'card' },
    h('h4', {}, 'What it is'), h('p', {}, t.desc),
    h('h4', {}, 'How it is used'), h('p', {}, t.detail),
    h('div', { class: 'kv' }, h('span', {}, 'Source'), h('b', {}, srcText(t.src))));
  const bench = h('div', { class: 'card' });
  body.append(bench, info);
  const close = openModal(t.glyph + ' ' + t.name, body, { wide: true });
  builder(app, bench, close);
  return close;
}

const cv = (w = 460, hh = 220, cls = 'bench') => { const c = h('canvas', { class: cls }); const d = devicePixelRatio || 1; c.width = w * d; c.height = hh * d; c.style.width = w + 'px'; c.style.height = hh + 'px'; return c; };
const out = () => h('div', { class: 'card' });

// ---------------- confocal ----------------
function confocalBench(app, bench) {
  const c = cv(460, 240, 'struct'), res = out();
  let au = 1, zi = 0;
  const draw = () => {
    const g = c.getContext('2d'), W = c.width, H = c.height, d = devicePixelRatio || 1;
    g.clearRect(0, 0, W, H); g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H);
    // a simulated cell: nucleus + mitochondrial network, blurred by the out-of-focus light the pinhole lets through
    const blur = 1 + 14 * Math.max(0, au - 0.6); // large pinhole -> more out-of-focus haze
    const z = (zi - 2) * 1.2; // µm from the equator
    const scale = Math.max(0.15, Math.sqrt(Math.max(0, 1 - (z / 6) ** 2)));
    g.save(); g.translate(W / 2, H / 2); g.filter = `blur(${blur * d * 0.6}px)`;
    g.fillStyle = 'rgba(40,200,255,0.5)'; g.beginPath(); g.ellipse(0, 0, 150 * d * scale, 110 * d * scale, 0, 0, 7); g.fill();
    g.fillStyle = 'rgba(120,255,180,0.85)';
    for (let i = 0; i < 90; i++) {
      const a = i * 2.39, r = (30 + (i % 7) * 14) * d * scale;
      g.beginPath(); g.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.7, 9 * d * scale, 3 * d * scale, a, 0, 7); g.fill();
    }
    g.filter = 'none'; g.fillStyle = 'rgba(90,110,255,0.75)'; g.beginPath(); g.ellipse(10 * d, -8 * d, 46 * d * scale, 38 * d * scale, 0, 0, 7); g.fill();
    g.restore();
    const lateral = 0.61 * 0.52 / 1.4 * 1000; // nm, NA 1.4
    const axial = 2 * 0.52 * 1.33 / (1.4 ** 2) * 1000 * (0.5 + 0.5 * au);
    const photons = Math.round(100 * Math.min(1, au * au));
    res.innerHTML = `<div class="kv"><span>Pinhole</span><b>${au.toFixed(2)} Airy units</b></div>
      <div class="kv"><span>Lateral resolution</span><b>${Math.round(lateral)} nm</b></div>
      <div class="kv"><span>Optical section</span><b>${(axial / 1000).toFixed(2)} µm</b></div>
      <div class="kv"><span>Light collected</span><b>${photons}% of 1 AU</b></div>
      <p class="muted">${au > 1.6 ? 'Wide pinhole: bright but the section is thick and out-of-focus haze is back — this is close to widefield.' : au < 0.6 ? 'Sub-Airy pinhole: the thinnest section, but most photons are thrown away, so the image is noisy.' : 'About 1 Airy unit — the usual compromise between section thickness and signal.'}</p>`;
  };
  bench.append(h('h4', {}, 'Pinhole and focal plane'), c,
    slider('Pinhole (Airy units)', 0.3, 2.5, 0.05, 1, (v) => { au = +v; draw(); }, (v) => (+v).toFixed(2)),
    slider('Z position (slice)', 0, 4, 1, 0, (v) => { zi = +v; draw(); }, (v) => `slice ${+v + 1} of 5`),
    res);
  draw();
}

// ---------------- super-resolution ----------------
function superresBench(app, bench) {
  const c = cv(460, 230, 'struct'), res = out();
  const MODES = [
    { id: 'wf', name: 'Widefield', r: 250, note: 'Diffraction-limited: d = 0.61λ/NA.' },
    { id: 'confocal', name: 'Confocal', r: 180, note: 'A modest lateral gain, with real optical sectioning.' },
    { id: 'sim', name: 'SIM', r: 110, note: 'Patterned illumination doubles resolution; gentle enough for live cells.' },
    { id: 'sted', name: 'STED', r: 50, note: 'A depletion donut shrinks the emitting spot; needs high laser power.' },
    { id: 'storm', name: 'STORM / PALM', r: 20, note: 'Single molecules blink one at a time and are localised to ~20 nm — but acquisition takes minutes.' },
  ];
  let mode = MODES[0];
  const draw = () => {
    const g = c.getContext('2d'), W = c.width, H = c.height, d = devicePixelRatio || 1;
    g.clearRect(0, 0, W, H); g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H);
    const blurPx = (mode.r / 25) * d; // 25 nm per screen pixel at this zoom
    g.save(); g.filter = `blur(${blurPx * 0.5}px)`; g.strokeStyle = 'rgba(120,255,200,0.9)'; g.lineWidth = 2 * d;
    // test target: a ring of pores 120 nm apart (like a nuclear pore complex) plus two filaments 80 nm apart
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.beginPath(); g.arc(W * 0.3 + Math.cos(a) * 60 * d, H / 2 + Math.sin(a) * 60 * d, 4 * d, 0, 7); g.stroke(); }
    g.beginPath(); g.moveTo(W * 0.62, 30 * d); g.lineTo(W * 0.62, H - 30 * d); g.stroke();
    g.beginPath(); g.moveTo(W * 0.62 + 3.2 * d, 30 * d); g.lineTo(W * 0.62 + 3.2 * d, H - 30 * d); g.stroke();
    g.restore();
    g.fillStyle = '#9fb3c8'; g.font = `${11 * d}px Consolas, monospace`;
    g.fillText('8 pores, 120 nm apart', W * 0.12, H - 10 * d);
    g.fillText('2 filaments, 80 nm apart', W * 0.56, H - 10 * d);
    res.innerHTML = `<div class="kv"><span>Resolution</span><b>≈ ${mode.r} nm</b></div>
      <div class="kv"><span>Pores resolved?</span><b>${mode.r < 120 ? 'yes' : 'no — they merge into a ring'}</b></div>
      <div class="kv"><span>Filaments resolved?</span><b>${mode.r < 80 ? 'yes' : 'no'}</b></div><p class="muted">${esc(mode.note)}</p>`;
  };
  const btns = h('div', { class: 'row' }, ...MODES.map((m) => h('button', { class: 'btn sm', onclick: (e) => { mode = m; [...btns.children].forEach((b) => b.classList.remove('on')); e.target.classList.add('on'); draw(); } }, m.name)));
  bench.append(h('h4', {}, 'Same specimen, five methods'), c, btns, res);
  btns.children[0].classList.add('on'); draw();
}

// ---------------- FRAP ----------------
function frapBench(app, bench) {
  const c = cv(460, 220), res = out();
  let D = 0.4, immob = 0.2, w = 2; // µm²/s, fraction, bleach radius µm
  const run = () => {
    const thalf = 0.224 * w * w / D;
    const pts = [], pre = [];
    for (let t = -5; t < 0; t += 0.5) pre.push([t, 1]);
    for (let t = 0; t <= 60; t += 0.5) pts.push([t, t === 0 ? 0.05 : 0.05 + (1 - immob - 0.05) * (1 - Math.pow(2, -t / thalf))]);
    drawChart(c, [{ name: 'pre-bleach', pts: pre }, { name: 'recovery', pts }], { xLabel: 's', yLabel: 'relative fluorescence', xFmt: (x) => x.toFixed(0) + 's', title: 'FRAP recovery' });
    res.innerHTML = `<div class="kv"><span>Half-time of recovery</span><b>${thalf.toFixed(1)} s</b></div>
      <div class="kv"><span>Diffusion coefficient</span><b>${D.toFixed(2)} µm²/s</b></div>
      <div class="kv"><span>Mobile fraction</span><b>${Math.round((1 - immob) * 100)}%</b></div>
      <p class="muted">A lipid probe gives D ≈ 0.5–1 µm²/s; an integral protein 0.01–0.1. The plateau below 100% is the fraction anchored to the cytoskeleton or trapped in a complex.</p>`;
    addTable('FRAP recovery', ['time (s)', 'F/F0'], pts.filter((_, i) => i % 10 === 0).map(([t, f]) => [t.toFixed(0), f.toFixed(3)]));
  };
  bench.append(h('h4', {}, 'Bleach a spot and watch it refill'), c,
    slider('Diffusion coefficient (µm²/s)', 0.01, 1.5, 0.01, 0.4, (v) => { D = +v; }, (v) => (+v).toFixed(2)),
    slider('Immobile fraction', 0, 0.8, 0.05, 0.2, (v) => { immob = +v; }, (v) => Math.round(v * 100) + '%'),
    slider('Bleach radius (µm)', 0.5, 5, 0.5, 2, (v) => { w = +v; }, (v) => v + ' µm'),
    h('button', { class: 'btn', onclick: run }, 'Bleach and record'), res);
  run();
}

// ---------------- microinjection ----------------
function injectBench(app, bench) {
  const res = out();
  let vol = 10, what = 'dye';
  const go = () => {
    const c = app.selected();
    if (!c) { toast('Select a cell in the dish first', 'bad'); return; }
    const type = app.reg.cell(c.type);
    const cellVol = (4 / 3) * Math.PI * Math.pow(type.size.value / 2, 3); // fL (µm³)
    const frac = (vol / 1000) / cellVol * 100; // vol is in fL/1000 -> pL
    let msg;
    if (frac > 10) { c.alive = false; msg = `Injected ${vol} fL into a ${fmtNum(cellVol)} fL cell — ${frac.toFixed(0)}% of its volume. The cell lysed.`; }
    else {
      if (what === 'dye') { c.gfp = Math.max(c.gfp || 0, 0.9); msg = 'Dye injected: the cytoplasm fluoresces and, if gap junctions are open, so do the neighbours.'; }
      else if (what === 'mrna') { c.gfp = 0.6; c.flags.injectedMRNA = true; msg = 'mRNA injected: expression appears over the next 1–4 hours, then fades as the message is degraded.'; }
      else { c.flags.injectedNucleus = true; msg = 'Nuclear transfer performed: the recipient now carries the donor genome — the Dolly experiment in one step.'; }
      msg += ` Injected volume was ${frac.toFixed(1)}% of the cell.`;
    }
    res.innerHTML = `<p>${esc(msg)}</p><div class="kv"><span>Cell</span><b>${esc(type.name)}</b></div><div class="kv"><span>Cell volume</span><b>${fmtNum(cellVol)} fL</b></div>`;
    log('Microinjection: ' + msg, c.alive ? 'act' : 'bad');
  };
  bench.append(h('h4', {}, 'Inject the selected cell'),
    h('p', { class: 'muted' }, 'Click a cell in the dish, then choose what to deliver. Keep the volume under about 10% of the cell or the membrane fails.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn sm on', onclick: (e) => { what = 'dye'; mark(e); } }, 'Fluorescent dye'),
      h('button', { class: 'btn sm', onclick: (e) => { what = 'mrna'; mark(e); } }, 'mRNA'),
      h('button', { class: 'btn sm', onclick: (e) => { what = 'nucleus'; mark(e); } }, 'Donor nucleus')),
    slider('Volume (fL)', 1, 400, 1, 10, (v) => { vol = +v; }, (v) => v + ' fL'),
    h('button', { class: 'btn', onclick: go }, 'Inject'), res);
  function mark(e) { [...e.target.parentElement.children].forEach((b) => b.classList.remove('on')); e.target.classList.add('on'); }
}

// ---------------- electroporation ----------------
function eporBench(app, bench) {
  const c = cv(460, 220), res = out();
  let field = 12, ms = 5, kind = 'bacteria';
  const run = () => {
    const opt = kind === 'bacteria' ? 15 : 1.5; // kV/cm
    const pts = [], sur = [];
    for (let E = 0.2; E <= 25; E += 0.2) {
      const pore = 1 / (1 + Math.exp(-(E - opt * 0.7) * (kind === 'bacteria' ? 0.5 : 4)));
      const survival = Math.exp(-Math.pow(Math.max(0, E - opt * 0.8) / (opt * 0.6), 2) * (ms / 5));
      pts.push([E, pore * survival * (kind === 'bacteria' ? 1e9 : 2e5)]);
      sur.push([E, survival * 100]);
    }
    drawChart(c, [{ name: 'transformants', pts }], { xLabel: 'kV/cm', yLabel: 'per µg DNA', xFmt: (x) => x.toFixed(0), title: 'Efficiency vs field strength', log: true });
    const pore = 1 / (1 + Math.exp(-(field - opt * 0.7) * (kind === 'bacteria' ? 0.5 : 4)));
    const survival = Math.exp(-Math.pow(Math.max(0, field - opt * 0.8) / (opt * 0.6), 2) * (ms / 5));
    res.innerHTML = `<div class="kv"><span>Field</span><b>${field} kV/cm for ${ms} ms</b></div>
      <div class="kv"><span>Membrane potential reached</span><b>≈ ${(1.5 * field * (kind === 'bacteria' ? 0.0005 : 0.008)).toFixed(2)} V</b></div>
      <div class="kv"><span>Cells permeabilised</span><b>${Math.round(pore * 100)}%</b></div>
      <div class="kv"><span>Survival</span><b>${Math.round(survival * 100)}%</b></div>
      <div class="kv"><span>Transformants</span><b>${fmtNum(pore * survival * (kind === 'bacteria' ? 1e9 : 2e5))} per µg</b></div>
      <p class="muted">Pores open once the induced membrane potential passes about 1 V. Because that depends on cell radius, a 1 µm bacterium needs roughly ten times the field a mammalian cell does.</p>`;
  };
  bench.append(h('h4', {}, 'Pulse settings'),
    h('div', { class: 'row' },
      h('button', { class: 'btn sm on', onclick: (e) => { kind = 'bacteria'; sel(e); run(); } }, 'E. coli'),
      h('button', { class: 'btn sm', onclick: (e) => { kind = 'mammalian'; sel(e); run(); } }, 'Mammalian cells')),
    c,
    slider('Field strength (kV/cm)', 0.2, 25, 0.2, 12, (v) => { field = +v; run(); }, (v) => (+v).toFixed(1)),
    slider('Pulse length (ms)', 0.1, 20, 0.1, 5, (v) => { ms = +v; run(); }, (v) => (+v).toFixed(1) + ' ms'), res);
  run();
  function sel(e) { [...e.target.parentElement.children].forEach((b) => b.classList.remove('on')); e.target.classList.add('on'); }
}

// ---------------- cryopreservation ----------------
function cryoBench(app, bench) {
  const c = cv(460, 220), res = out();
  let rate = 1, dmso = 10;
  const survival = (r, d) => {
    const slow = Math.exp(-Math.pow(Math.log10(Math.max(0.01, 1 / r)) * 1.3, 2)); // dehydration at very slow rates
    const fast = Math.exp(-Math.pow(Math.max(0, Math.log10(r)) * 1.5, 2)); // intracellular ice at fast rates
    const cryo = 1 - Math.exp(-d / 4) * 0 - Math.max(0, (d - 12) / 20); // toxicity above ~12%
    return Math.max(0.01, Math.min(1, slow * fast * Math.min(1, d / 6) * cryo));
  };
  const run = () => {
    const pts = [];
    for (let r = 0.05; r <= 100; r *= 1.15) pts.push([r, survival(r, dmso) * 100]);
    drawChart(c, [{ name: 'survival', pts }], { xLabel: '°C/min', yLabel: '% viable', xFmt: (x) => x.toFixed(1), title: 'The classic inverted-U curve' });
    const s = survival(rate, dmso);
    res.innerHTML = `<div class="kv"><span>Cooling rate</span><b>${rate.toFixed(2)} °C/min</b></div>
      <div class="kv"><span>DMSO</span><b>${dmso}%</b></div>
      <div class="kv"><span>Predicted viability</span><b>${Math.round(s * 100)}%</b></div>
      <p class="muted">${rate < 0.3 ? 'Too slow: the cell sits in rising extracellular salt and dehydrates.' : rate > 10 ? 'Too fast: water has no time to leave, so ice crystallises inside the cell.' : 'Near −1 °C per minute, the compromise most protocols use.'} ${dmso < 5 ? 'Not enough cryoprotectant.' : dmso > 12 ? 'DMSO itself is now toxic at room temperature.' : ''}</p>`;
  };
  bench.append(h('h4', {}, 'Controlled-rate freezing'), c,
    slider('Cooling rate (°C/min)', 0.05, 50, 0.05, 1, (v) => { rate = +v; run(); }, (v) => (+v).toFixed(2)),
    slider('DMSO (%)', 0, 20, 1, 10, (v) => { dmso = +v; run(); }, (v) => v + '%'),
    res);
  run();
}

// ---------------- qPCR ----------------
function qpcrBench(app, bench) {
  const c = cv(460, 220), res = out();
  let copies = 10000, eff = 1.95;
  const run = () => {
    const series = [], table = [];
    const starts = [copies, copies / 10, copies / 100, copies / 1000];
    const cqs = [];
    starts.forEach((n0, i) => {
      const pts = []; let cq = null;
      for (let cyc = 0; cyc <= 40; cyc++) {
        const n = n0 * Math.pow(eff, cyc) / (1 + n0 * Math.pow(eff, cyc) / 1e11); // plateau
        const f = n / 1e11;
        pts.push([cyc, f]);
        if (cq === null && f > 1e-3) cq = cyc - (Math.log10(f) - (-3)) / Math.log10(eff);
      }
      cqs.push(cq);
      series.push({ name: fmtNum(n0) + ' copies', pts });
      table.push([fmtNum(n0), cq ? cq.toFixed(2) : '>40']);
    });
    drawChart(c, series, { xLabel: 'cycle', yLabel: 'normalised fluorescence', xFmt: (x) => x.toFixed(0), title: 'Amplification curves', log: true });
    const dcq = cqs[1] - cqs[0];
    const efficiency = (Math.pow(10, 1 / (cqs[3] - cqs[0]) * 3) - 1) * 0;
    res.innerHTML = `<div class="kv"><span>Cq (highest standard)</span><b>${cqs[0].toFixed(2)}</b></div>
      <div class="kv"><span>ΔCq per 10-fold dilution</span><b>${dcq.toFixed(2)} cycles</b></div>
      <div class="kv"><span>Amplification efficiency</span><b>${Math.round((eff - 1) * 100)}%</b></div>
      <div class="kv"><span>Valid for quantification?</span><b>${eff >= 1.9 && eff <= 2.1 ? 'yes (90–110%)' : 'no — repeat with better primers'}</b></div>
      <p class="muted">With perfect doubling, ten-fold more template shifts the curve by log₂(10) = 3.32 cycles. A shift far from that means the reaction is not doubling each cycle.</p>`;
    addTable('qPCR standard curve', ['copies', 'Cq'], table);
  };
  bench.append(h('h4', {}, 'Standard curve, four 10-fold dilutions'), c,
    slider('Starting copies (highest standard)', 100, 1000000, 100, 10000, (v) => { copies = +v; run(); }, (v) => fmtNum(+v)),
    slider('Amplification efficiency', 1.6, 2.1, 0.01, 1.95, (v) => { eff = +v; run(); }, (v) => Math.round((v - 1) * 100) + '%'),
    res);
  run();
}

// ---------------- Sanger sequencing ----------------
function seqBench(app, bench) {
  const c = cv(460, 180, 'struct'), res = out();
  let gene = GENES[0], start = 0, mut = false;
  const COL = { A: '#45c17a', C: '#4aa8ff', G: '#f7b733', T: '#ff5f6d' };
  const draw = () => {
    let dna = gene.dna;
    if (mut && gene.variants && gene.variants[0]) {
      const v = gene.variants[0];
      if (typeof v.pos === 'number' && v.alt) dna = dna.slice(0, v.pos) + v.alt + dna.slice(v.pos + v.alt.length);
    }
    const seq = dna.slice(start, start + 24);
    const g = c.getContext('2d'), W = c.width, H = c.height, d = devicePixelRatio || 1;
    g.clearRect(0, 0, W, H); g.fillStyle = '#05080c'; g.fillRect(0, 0, W, H);
    const step = W / Math.max(1, seq.length);
    g.lineWidth = 2 * d;
    seq.split('').forEach((b, i) => {
      g.strokeStyle = COL[b] || '#888'; g.beginPath();
      const x = i * step + step / 2;
      for (let k = -step / 2; k <= step / 2; k += d) {
        const y = H - 24 * d - Math.exp(-(k * k) / (2 * Math.pow(step / 5, 2))) * (H - 60 * d);
        k === -step / 2 ? g.moveTo(x + k, y) : g.lineTo(x + k, y);
      }
      g.stroke();
      g.fillStyle = COL[b] || '#888'; g.font = `${11 * d}px Consolas, monospace`;
      g.fillText(b, x - 3 * d, H - 8 * d);
    });
    res.innerHTML = `<div class="kv"><span>Gene</span><b>${esc(gene.name)}</b></div>
      <div class="kv"><span>Read window</span><b>bases ${start + 1}–${Math.min(dna.length, start + 24)} of ${dna.length}</b></div>
      <div class="kv"><span>Sequence</span><b class="seq">${esc(seq)}</b></div>
      ${mut ? `<p class="muted">Variant applied: ${esc((gene.variants && gene.variants[0] && gene.variants[0].name) || 'variant')}. A heterozygote would show two overlapping peaks at that position.</p>` : '<p class="muted">Each peak is a fragment terminated by one dideoxynucleotide. Peak order reads the sequence directly — about 500–900 clean bases per run.</p>'}`;
  };
  bench.append(h('h4', {}, 'Sanger trace'),
    h('div', { class: 'row' }, ...GENES.map((gn) => h('button', { class: 'btn sm', onclick: (e) => { gene = gn; start = 0; sel(e); draw(); } }, gn.id.toUpperCase()))),
    c,
    slider('Start base', 0, 60, 3, 0, (v) => { start = +v; draw(); }, (v) => 'base ' + (+v + 1)),
    h('button', { class: 'btn sm', onclick: (e) => { mut = !mut; e.target.classList.toggle('on'); draw(); } }, 'Apply known variant'),
    res);
  bench.querySelector('.row .btn').classList.add('on'); draw();
  function sel(e) { [...e.target.parentElement.children].forEach((b) => b.classList.remove('on')); e.target.classList.add('on'); }
}

// ---------------- chromatography ----------------
function chromBench(app, bench) {
  const c = cv(460, 220), res = out();
  const SAMPLE = [
    { name: 'Thyroglobulin', mw: 669000, charge: -12, hydro: 0.2 },
    { name: 'Albumin', mw: 66000, charge: -17, hydro: 0.4 },
    { name: 'Ovalbumin', mw: 44000, charge: -9, hydro: 0.35 },
    { name: 'Myoglobin', mw: 17000, charge: 2, hydro: 0.5 },
    { name: 'Cytochrome c', mw: 12400, charge: 9, hydro: 0.3 },
  ];
  let mode = 'size';
  const run = () => {
    const series = SAMPLE.map((p) => {
      let rt;
      if (mode === 'size') rt = 6 + 14 * (1 - Math.min(1, Math.log10(p.mw / 5000) / Math.log10(700000 / 5000)));
      else if (mode === 'ion') rt = 4 + 1.0 * (p.charge + 20);
      else rt = 5 + 28 * p.hydro;
      const pts = [];
      for (let t = 0; t <= 36; t += 0.2) pts.push([t, Math.exp(-Math.pow(t - rt, 2) / 0.6)]);
      return { name: `${p.name} (${fmtNum(p.mw)} Da)`, pts };
    });
    drawChart(c, series, { xLabel: 'min', yLabel: 'A280', xFmt: (x) => x.toFixed(0), title: 'Elution profile' });
    res.innerHTML = `<p class="muted">${mode === 'size' ? 'Size exclusion: the biggest molecules cannot enter the beads and come out first.' : mode === 'ion' ? 'Anion exchange: the most negatively charged protein binds hardest and needs the most salt to elute, so it comes last.' : 'Reverse phase: the most hydrophobic protein is retained longest on the C18 column.'}</p>`;
    addTable('Chromatography run (' + mode + ')', ['protein', 'MW (Da)'], SAMPLE.map((p) => [p.name, fmtNum(p.mw)]));
  };
  bench.append(h('h4', {}, 'Five-protein standard mixture'),
    h('div', { class: 'row' },
      h('button', { class: 'btn sm on', onclick: (e) => { mode = 'size'; sel(e); run(); } }, 'Size exclusion'),
      h('button', { class: 'btn sm', onclick: (e) => { mode = 'ion'; sel(e); run(); } }, 'Ion exchange'),
      h('button', { class: 'btn sm', onclick: (e) => { mode = 'rp'; sel(e); run(); } }, 'Reverse phase')),
    c, res);
  run();
  function sel(e) { [...e.target.parentElement.children].forEach((b) => b.classList.remove('on')); e.target.classList.add('on'); }
}

// ---------------- mass spectrometry ----------------
function msBench(app, bench) {
  const c = cv(460, 220), res = out();
  let gene = GENES[0];
  const digest = (seq) => {
    const peps = []; let cur = '';
    for (let i = 0; i < seq.length; i++) {
      cur += seq[i];
      if ((seq[i] === 'K' || seq[i] === 'R') && seq[i + 1] !== 'P') { peps.push(cur); cur = ''; }
    }
    if (cur) peps.push(cur);
    return peps.filter((p) => p.length >= 4);
  };
  const mass = (p) => p.split('').reduce((s, a) => s + (RES[a] || 0), 0) + WATER;
  const run = () => {
    const peps = digest(gene.protein);
    const series = [{ name: 'peptides', pts: [] }];
    const rows = peps.map((p) => {
      const m = mass(p), mz = (m + PROTON * 2) / 2;
      series[0].pts.push([mz, 0], [mz, 100 * Math.min(1, p.length / 14)], [mz, 0]);
      return [p, p.length, m.toFixed(2), mz.toFixed(2)];
    });
    drawChart(c, series, { xLabel: 'm/z (2+)', yLabel: 'relative intensity', xFmt: (x) => x.toFixed(0), title: 'Tryptic peptide spectrum' });
    const frag = peps[0] ? peps[0].split('').map((a, i, arr) => ({ a, b: arr.slice(0, i + 1).reduce((s, x) => s + RES[x], 0) + PROTON })) : [];
    res.innerHTML = `<div class="kv"><span>Protein</span><b>${esc(gene.name)}</b></div>
      <div class="kv"><span>Tryptic peptides ≥4 residues</span><b>${peps.length}</b></div>
      <div class="kv"><span>First peptide</span><b class="seq">${esc(peps[0] || '—')}</b></div>
      <p class="muted">b-ion ladder: ${frag.map((f) => `${f.a} ${f.b.toFixed(1)}`).join(' · ')}</p>
      <p class="muted">The difference between consecutive b ions is the residue mass, so the sequence can be read straight off the spectrum.</p>`;
    addTable('Tryptic digest of ' + gene.name, ['peptide', 'length', 'monoisotopic mass', 'm/z (2+)'], rows);
  };
  bench.append(h('h4', {}, 'Trypsin digest and spectrum'),
    h('div', { class: 'row' }, ...GENES.map((gn) => h('button', { class: 'btn sm', onclick: (e) => { gene = gn; sel(e); run(); } }, gn.id.toUpperCase()))),
    c, res);
  bench.querySelector('.row .btn').classList.add('on'); run();
  function sel(e) { [...e.target.parentElement.children].forEach((b) => b.classList.remove('on')); e.target.classList.add('on'); }
}

// ---------------- MIC broth microdilution ----------------
function micBench(app, bench) {
  const plate = h('div', {}), res = out();
  const reg = app.reg;
  const bugs = reg.cells.filter((c) => c.kingdomName === 'bacteria').slice(0, 12);
  const drugs = reg.meds.filter((m) => m.effects.some((e) => (e.kingdoms || []).includes('bacteria') || ['30S', '50S', 'PBP', 'gyrase', 'rpoB', 'LPS', 'membrane-lipid', 'DHPS'].includes(e.target)));
  let bug = bugs.find((b) => b.id === 'staph') || bugs[0], drug = drugs.find((d) => d.id === 'penicillin') || drugs[0];
  const run = () => {
    const eff = drug.effects.find((e) => e.target && e.kind !== 'stain') || { ec50: 1e-6, cls: drug.cls };
    const targeted = bug.targets.includes(eff.target);
    const res0 = (bug.resist && bug.resist[eff.cls]) || 1;
    const micM = targeted ? (eff.ec50 || 1e-6) * res0 * 4 : Infinity;
    const mw = drug.mw || 400;
    const micMg = micM === Infinity ? Infinity : micM * mw * 1000; // mg/L
    const wells = [];
    for (let i = 0; i < 10; i++) {
      const conc = 64 / Math.pow(2, i); // mg/L
      wells.push({ conc, growth: micMg === Infinity ? true : conc < micMg });
    }
    plate.innerHTML = '';
    plate.append(h('div', { class: 'row' }, ...wells.map((w) => h('div', { class: 'card ' + (w.growth ? 'fail' : 'pass'), style: 'min-width:54px;text-align:center;padding:6px' },
      h('b', {}, w.conc >= 1 ? w.conc + '' : w.conc.toFixed(3)), h('div', { class: 'muted' }, w.growth ? 'turbid' : 'clear')))));
    const first = wells.find((w) => !w.growth);
    res.innerHTML = `<div class="kv"><span>Organism</span><b>${esc(bug.name)}</b></div>
      <div class="kv"><span>Antibiotic</span><b>${esc(drug.name)}</b></div>
      <div class="kv"><span>MIC</span><b>${first ? (first.conc >= 1 ? first.conc : first.conc.toFixed(3)) + ' mg/L' : '> 64 mg/L'}</b></div>
      <div class="kv"><span>Target present?</span><b>${targeted ? 'yes — ' + eff.target : 'no: this organism lacks ' + eff.target}</b></div>
      <div class="kv"><span>Resistance factor</span><b>×${res0}</b></div>
      <p class="muted">${!targeted ? 'Intrinsic resistance: the drug has nothing to act on, so no concentration works.' : res0 > 4 ? 'Acquired resistance raises the MIC into the resistant range.' : 'Susceptible by this method; compare with the clinical breakpoint, not with other organisms.'}</p>`;
    addTable('MIC — ' + bug.name + ' vs ' + drug.name, ['mg/L', 'growth'], wells.map((w) => [String(w.conc), w.growth ? 'turbid' : 'clear']));
  };
  const bugSel = h('select', { class: 'sel', onchange: (e) => { bug = bugs[e.target.selectedIndex]; run(); } }, ...bugs.map((b) => h('option', {}, b.name)));
  const drugSel = h('select', { class: 'sel', onchange: (e) => { drug = drugs[e.target.selectedIndex]; run(); } }, ...drugs.map((d) => h('option', {}, d.name)));
  bugSel.selectedIndex = bugs.indexOf(bug); drugSel.selectedIndex = drugs.indexOf(drug);
  bench.append(h('h4', {}, 'Two-fold dilution series, 64 to 0.125 mg/L'), bugSel, drugSel, plate, res);
  run();
}

// ---------------- blood smear ----------------
function smearBench(app, bench) {
  const res = out(), c = cv(460, 200, 'struct');
  const run = () => {
    const w = app.world;
    const groups = { Neutrophils: ['neutrophil'], Lymphocytes: ['cd4', 'cd8', 'bcell', 'nk', 'treg', 'th17'], Monocytes: ['monocyte', 'macrophage'], Eosinophils: ['eosinophil'], Basophils: ['basophil'], Blasts: ['stemCell'] };
    const counts = {}; let total = 0;
    for (const [g, ids] of Object.entries(groups)) { counts[g] = w.cells.filter((x) => x.alive && ids.includes(x.type)).length; total += counts[g]; }
    const rbc = w.cells.filter((x) => x.alive && (x.type === 'rbc' || x.type === 'fishRBC')).length;
    const NORM = { Neutrophils: '40–75', Lymphocytes: '20–45', Monocytes: '2–10', Eosinophils: '1–6', Basophils: '<1', Blasts: '0' };
    const rows = Object.keys(groups).map((g) => [g, counts[g], total ? ((counts[g] / total) * 100).toFixed(1) + '%' : '—', NORM[g]]);
    res.innerHTML = `<div class="kv"><span>White cells counted</span><b>${total}</b></div><div class="kv"><span>Red cells on film</span><b>${rbc}</b></div>` +
      (total ? '' : '<p class="muted">No white cells in the dish — add some from the palette, or load a preset.</p>');
    const table = h('table', { class: 't' }, h('thead', {}, h('tr', {}, ...['Cell', 'Count', 'Percent', 'Normal %'].map((x) => h('th', {}, x)))),
      h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((v) => h('td', {}, String(v)))))));
    res.append(table);
    // draw the film
    const g = c.getContext('2d'), W = c.width, H = c.height, d = devicePixelRatio || 1;
    g.clearRect(0, 0, W, H); g.fillStyle = '#f7eef2'; g.fillRect(0, 0, W, H);
    const rngSeed = M.makeRng(7);
    for (let i = 0; i < Math.min(260, rbc * 3 + 60); i++) {
      const x = rngSeed() * W, y = rngSeed() * H, r = 9 * d;
      g.fillStyle = '#e07b86'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
      g.fillStyle = '#f7eef2'; g.beginPath(); g.arc(x, y, r * 0.45, 0, 7); g.fill();
    }
    const colors = { Neutrophils: '#6b4fa8', Lymphocytes: '#2b3fa8', Monocytes: '#4f6b8f', Eosinophils: '#c0512f', Basophils: '#3b1f4f', Blasts: '#7a2f6b' };
    for (const [gname, n] of Object.entries(counts)) for (let i = 0; i < Math.min(n, 12); i++) {
      const x = rngSeed() * W, y = rngSeed() * H;
      g.fillStyle = colors[gname]; g.beginPath(); g.arc(x, y, 14 * d, 0, 7); g.fill();
    }
    addTable('Differential white cell count', ['Cell', 'Count', 'Percent', 'Normal %'], rows.map((r) => r.map(String)));
  };
  bench.append(h('h4', {}, 'Differential count from the dish'), c, h('button', { class: 'btn', onclick: run }, 'Count 100 cells'), res);
  run();
}

// ---------------- Ames test ----------------
function amesBench(app, bench) {
  const res = out();
  const reg = app.reg;
  const chems = reg.chems.filter((x) => !x.med).slice(0, 60);
  let chem = chems.find((x) => x.id === 'h2o2') || chems[0], s9 = false;
  const MUTAGENIC = { h2o2: 8, formaldehyde: 25, bleach: 6, ethanol: 1.2, trypanblue: 2, pi: 14, acridine: 30, hoechst: 9, congored: 11, cisplatin: 60, dapi: 7, methyleneblue: 3 };
  const NEEDS_S9 = { congored: true, trypanblue: true };
  const run = () => {
    const base = 28; // spontaneous revertants per plate
    let factor = MUTAGENIC[chem.id] || 1;
    if (NEEDS_S9[chem.id]) factor = s9 ? factor : 1.1;
    else if (s9) factor = 1 + (factor - 1) * 0.7; // S9 also detoxifies some compounds
    const colonies = Math.round(base * factor);
    const positive = colonies > base * 2;
    res.innerHTML = `<div class="kv"><span>Test substance</span><b>${esc(chem.name)}</b></div>
      <div class="kv"><span>Rat liver S9</span><b>${s9 ? 'added' : 'none'}</b></div>
      <div class="kv"><span>Revertant colonies</span><b>${colonies} per plate</b></div>
      <div class="kv"><span>Spontaneous control</span><b>${base} per plate</b></div>
      <div class="card ${positive ? 'fail' : 'pass'}"><b>${positive ? 'Positive — mutagenic in this assay' : 'Negative at this concentration'}</b>
      <p class="muted">${NEEDS_S9[chem.id] && !s9 ? 'This compound is only mutagenic after liver metabolism — run it again with S9.' : 'A doubling over the spontaneous rate is the usual threshold for a positive result.'}</p></div>
      <p class="muted">A positive Ames result means mutagenic potential, not that the substance causes cancer in people — about 90% of known human carcinogens are positive, but so are some harmless compounds.</p>`;
  };
  const sel = h('select', { class: 'sel', onchange: (e) => { chem = chems[e.target.selectedIndex]; run(); } }, ...chems.map((x) => h('option', {}, x.name)));
  sel.selectedIndex = chems.indexOf(chem);
  bench.append(h('h4', {}, 'His⁻ Salmonella reversion assay'), sel,
    h('button', { class: 'btn sm', onclick: (e) => { s9 = !s9; e.target.classList.toggle('on'); run(); } }, 'Add rat liver S9'),
    h('button', { class: 'btn', onclick: run }, 'Incubate 48 h'), res);
  run();
}

// ---------------- microelectrode array ----------------
function meaBench(app, bench) {
  const c = cv(460, 220), res = out();
  let hz = 60, drug = 0;
  const run = () => {
    // field potential: a sharp sodium spike followed by a repolarisation wave whose timing is the FPD
    const fpd = 0.33 * Math.sqrt(60 / hz) * (1 + drug * 0.45); // s, Bazett-like rate correction
    const pts = [];
    for (let t = 0; t <= 2; t += 0.002) {
      const phase = t % (60 / hz);
      const spike = -1.6 * Math.exp(-Math.pow((phase - 0.05) / 0.006, 2));
      const repol = 0.45 * Math.exp(-Math.pow((phase - fpd) / 0.03, 2));
      pts.push([t, spike + repol]);
    }
    drawChart(c, [{ name: 'field potential', pts }], { xLabel: 's', yLabel: 'mV', xFmt: (x) => x.toFixed(1) + 's', title: 'Extracellular field potential' });
    const qtc = fpd / Math.sqrt(60 / hz);
    res.innerHTML = `<div class="kv"><span>Beat rate</span><b>${hz} per minute</b></div>
      <div class="kv"><span>Field potential duration</span><b>${(fpd * 1000).toFixed(0)} ms</b></div>
      <div class="kv"><span>Rate-corrected (cFPD)</span><b>${(qtc * 1000).toFixed(0)} ms</b></div>
      <div class="card ${drug > 0.4 ? 'fail' : 'pass'}"><b>${drug > 0.4 ? 'Prolonged — hERG block signal' : 'Within normal limits'}</b>
      <p class="muted">${drug > 0.4 ? 'Blocking the rapid delayed-rectifier potassium current lengthens repolarisation. In a patient that is QT prolongation, which can trigger torsades de pointes.' : 'Repolarisation is unchanged at this level of block.'}</p></div>`;
  };
  bench.append(h('h4', {}, 'Cardiomyocyte sheet on a 60-electrode grid'), c,
    slider('Beat rate (per min)', 30, 150, 5, 60, (v) => { hz = +v; run(); }, (v) => v + ' bpm'),
    slider('hERG (IKr) block', 0, 1, 0.05, 0, (v) => { drug = +v; run(); }, (v) => Math.round(v * 100) + '%'),
    res);
  run();
}
