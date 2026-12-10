// LAB TOOLS — working benches. Each one operates on the live dish where that makes sense,
// and uses the quantitative models in src/sim/models.js.
import { h, esc, openModal, slider, toast, download, fmtNum } from './dom.js';
import { drawChart } from './graphs.js';
import { log, addTable } from './notebook.js';
import { srcText } from '../data/sources.js';
import * as M from '../sim/models.js';

const OBJ = [
  { x: 4, na: 0.1, name: '4× scanning', fov: 4500 },
  { x: 10, na: 0.25, name: '10× low power', fov: 1800 },
  { x: 40, na: 0.65, name: '40× high dry', fov: 450 },
  { x: 100, na: 1.25, name: '100× oil immersion', fov: 180 },
];

export function installLabTools(app, api) {
  const reg = app.reg, world = app.world;
  const BENCH = {
    microscope: microscopeBench, fluormicro: fluorBench, em: emBench, pipette: pipetteBench,
    centrifuge: centrifugeBench, incubator: incubatorBench, bsc: bscBench, hemocytometer: hemoBench,
    spectro: spectroBench, flow: flowBench, patch: patchBench, gel: gelBench, pcr: pcrBench,
    elisa: elisaBench, western: westernBench, agar: agarBench, disk: diskBench, gram: gramBench, autoclave: autoclaveBench,
  };
  for (const t of reg.tools) {
    if (!BENCH[t.id]) continue; // benches added by other modules register themselves
    app.tools.push({
      id: t.id, name: t.name, sub: t.sub, cat: t.cat, glyph: t.glyph, color: '#4fd1c5',
      tip: () => `<b>${esc(t.name)}</b><div>${esc(t.desc)}</div>`,
      activate: () => { app.visited?.add(t.id); openBench(app, t, BENCH[t.id]); },
      info: () => { app.visited?.add(t.id); openBench(app, t, BENCH[t.id]); },
    });
  }
  app.openBench = (id) => { const t = reg.tools.find((x) => x.id === id); if (t && BENCH[id]) openBench(app, t, BENCH[id]); };
}

function openBench(app, t, builder) {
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

// ---------------- microscopy ----------------
function microscopeBench(app, el) {
  const st = { obj: 1, mode: 1, focus: 0, iris: 0.5 };
  const read = h('div', { class: 'muted' });
  const apply = () => {
    const o = OBJ[st.obj];
    app.mode = st.mode;
    app.dof = 0.15 + Math.abs(st.focus) * 1.6 + (st.obj >= 2 ? 0.5 : 0);
    app.focus = st.focus;
    app.contrast = 0.6 + (1 - st.iris) * 0.8;
    const sel = app.selected();
    app.zoomTo(sel ? sel.x : app.world.size / 2, sel ? sel.y : app.world.size / 2, (app.viewW || 900) / o.fov);
    const res = (0.61 * 0.55) / o.na; // µm, Abbe/Rayleigh
    read.innerHTML = `<b>${o.name}</b> — total ${o.x * 10}× with the 10× eyepiece · NA ${o.na}<br>Resolution limit ≈ ${res.toFixed(2)} µm · field of view ≈ ${o.fov} µm${st.obj === 3 ? '<br>Immersion oil (n = 1.515) is needed above NA 1.0.' : ''}<br>Iris ${Math.round(st.iris * 100)}% open: ${st.iris < 0.35 ? 'high contrast, resolution lost' : st.iris > 0.8 ? 'full resolution, low contrast' : 'balanced (Köhler-like)'}`;
  };
  el.append(h('h4', {}, 'Objective'),
    h('div', { class: 'row' }, ...OBJ.map((o, i) => h('button', { class: 'btn sm', onclick: () => { st.obj = i; apply(); } }, o.x + '×'))),
    h('h4', {}, 'Contrast method'),
    h('div', { class: 'row' }, ...[['Brightfield', 1], ['Phase contrast', 2], ['Darkfield', 3], ['DIC', 4]].map(([n, m]) => h('button', { class: 'btn sm', onclick: () => { st.mode = m; apply(); } }, n))),
    slider('Fine focus', -1, 1, 0.05, 0, (v) => { st.focus = v; apply(); }, (v) => (v === 0 ? 'in focus' : (v > 0 ? '+' : '') + (v * 10).toFixed(1) + ' µm')),
    slider('Iris diaphragm', 0.1, 1, 0.05, 0.5, (v) => { st.iris = v; apply(); }, (v) => Math.round(v * 100) + '% open'),
    read);
  apply();
}

function fluorBench(app, el) {
  const ch = { dapi: true, gfp: true, mito: false, pi: true };
  const apply = () => { app.mode = 5; app.channels = { ...ch }; app.emit('channels', ch); };
  el.append(h('h4', {}, 'Filter cubes'),
    ...[['dapi', 'DAPI 358/461 — nuclei'], ['gfp', 'GFP/FITC 488/509 — reporter'], ['mito', 'MitoTracker 579/599 — mitochondria'], ['pi', 'Propidium iodide 535/617 — dead cells']]
      .map(([k, label]) => { const cb = h('input', { type: 'checkbox', checked: ch[k] ? 'checked' : undefined }); cb.addEventListener('change', () => { ch[k] = cb.checked; apply(); }); return h('label', { class: 'kv' }, cb, h('span', {}, label)); }),
    h('p', { class: 'muted' }, 'Each dye is excited at its own wavelength and imaged through a matching emission filter, so the channels can be merged without bleed-through. Propidium iodide only enters cells whose membrane has failed, so it marks dead cells.'));
  apply();
}

function emBench(app, el) {
  app.mode = 8;
  el.append(h('p', {}, 'The view is now in electron-microscope mode: greyscale, high contrast, membranes and organelles resolved.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn sm', onclick: () => { app.mode = 8; app.emScale = 'tem'; toast('TEM: thin section, internal structure'); } }, 'TEM (thin section)'),
      h('button', { class: 'btn sm', onclick: () => { app.mode = 8; app.emScale = 'sem'; toast('SEM: surface topography'); } }, 'SEM (surface)'),
      h('button', { class: 'btn sm', onclick: () => { app.mode = 0; } }, 'Back to light view')),
    h('p', { class: 'muted' }, 'Fixation, dehydration and heavy-metal staining kill the specimen: an electron micrograph is always of dead material, and preparation artefacts must be ruled out before a structure is believed.'));
}

// ---------------- liquid handling ----------------
function pipetteBench(app, el) {
  const P = [{ n: 'P2', min: 0.2, max: 2 }, { n: 'P20', min: 2, max: 20 }, { n: 'P200', min: 20, max: 200 }, { n: 'P1000', min: 100, max: 1000 }];
  const st = { i: 2, vol: 100 };
  const out = h('div', { class: 'muted' });
  const check = () => {
    const p = P[st.i];
    const inRange = st.vol >= p.min && st.vol <= p.max;
    const err = inRange ? (st.vol < p.max * 0.1 ? 8 : 1) : 40;
    out.innerHTML = `${p.n} set to ${st.vol} µL — ${inRange ? (st.vol < p.max * 0.1 ? 'below 10% of range: accuracy suffers' : 'correct pipette') : '<b>out of range</b>, do not use'}<br>Expected error ≈ ±${err}% (±${(st.vol * err / 100).toFixed(2)} µL)`;
    app.pipetteVol = st.vol;
  };
  el.append(h('h4', {}, 'Pipette'),
    h('div', { class: 'row' }, ...P.map((p, i) => h('button', { class: 'btn sm', onclick: () => { st.i = i; check(); } }, p.n))),
    slider('Volume (µL)', 0.2, 1000, 0.2, 100, (v) => { st.vol = v; check(); }, (v) => v + ' µL'),
    out,
    h('p', { class: 'muted' }, 'Air-displacement pipettes draw to the first stop and blow out at the second. Change the tip between samples; viscous or volatile liquids need reverse pipetting.'));
  check();
}

// ---------------- separation and culture ----------------
function centrifugeBench(app, el) {
  const st = { rpm: 1500, r: 8, min: 5 };
  const out = h('div', { class: 'muted' });
  const upd = () => {
    const g = M.rcf(st.rpm, st.r);
    let verdict = 'Mammalian cells pellet gently (standard 300 × g, 5 min).';
    if (g > 2000) verdict = 'Too harsh for mammalian cells — membranes shear and the pellet is hard to resuspend. Fine for bacteria.';
    if (g > 20000) verdict = 'Pellets bacteria and large debris; organelles need an ultracentrifuge (100 000 × g).';
    if (g < 100) verdict = 'Too slow: cells stay in suspension.';
    out.innerHTML = `<b>${Math.round(g)} × g</b> for ${st.min} min — ${verdict}`;
  };
  el.append(slider('Rotor speed (rpm)', 200, 15000, 100, 1500, (v) => { st.rpm = v; upd(); }, (v) => v + ' rpm'),
    slider('Rotor radius (cm)', 4, 20, 0.5, 8, (v) => { st.r = v; upd(); }, (v) => v + ' cm'),
    slider('Time (min)', 1, 30, 1, 5, (v) => { st.min = v; upd(); }, (v) => v + ' min'),
    out,
    h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => spin() }, 'Spin the dish')),
    h('p', { class: 'muted' }, 'RCF = 1.118 × 10⁻⁵ × r(cm) × rpm². Always quote × g, never rpm: the same rpm in a different rotor is a different force.'));
  upd();
  function spin() {
    const g = M.rcf(st.rpm, st.r), w = app.world, y = w.size * 0.86;
    let moved = 0, lysed = 0;
    for (const c of [...w.cells]) {
      if (!c.alive || c.fixed) continue;
      const t = w.typeOf(c);
      const frag = t.kingdomName === 'animal' && !t.phys.wall;
      if (frag && g > 4000 && Math.random() < Math.min(0.9, (g - 4000) / 12000)) { M.clamp(0, 0, 1); w.remove(c); lysed++; continue; }
      const big = (t.size?.value || 5) > 4;
      if (g > (big ? 150 : 3000)) { c.y = y - Math.random() * 25; c.x = w.size / 2 + (Math.random() - 0.5) * 350; moved++; }
    }
    log(`Centrifuged at ${Math.round(g)} × g for ${st.min} min: ${moved} cells pelleted${lysed ? `, ${lysed} lysed by shear` : ''}`, lysed ? 'bad' : 'act');
    toast(`${moved} pelleted${lysed ? `, ${lysed} lysed` : ''}`);
  }
}

function incubatorBench(app, el) {
  const env = app.world.env;
  const out = h('div', { class: 'muted' });
  const upd = () => { out.innerHTML = `Dish now at ${env.temp.toFixed(1)} °C, pH ${env.pH.toFixed(2)}, CO₂ ${env.pco2.toFixed(0)} mmHg.`; };
  el.append(h('h4', {}, 'Presets'),
    h('div', { class: 'row' },
      h('button', { class: 'btn sm', onclick: () => { env.temp = 37; env.pco2 = 38; upd(); } }, 'Mammalian 37 °C, 5% CO₂'),
      h('button', { class: 'btn sm', onclick: () => { env.temp = 37; env.pco2 = 0.3; upd(); } }, 'Bacterial 37 °C'),
      h('button', { class: 'btn sm', onclick: () => { env.temp = 30; env.pco2 = 0.3; upd(); } }, 'Fungal 30 °C'),
      h('button', { class: 'btn sm', onclick: () => { env.temp = 25; env.pco2 = 0.3; upd(); } }, 'Plant 25 °C'),
      h('button', { class: 'btn sm', onclick: () => { env.temp = 4; upd(); } }, 'Fridge 4 °C')),
    h('h4', {}, 'Skip ahead'),
    h('div', { class: 'row' }, ...[1, 4, 12, 24, 48].map((hr) => h('button', { class: 'btn sm', onclick: () => { incubate(hr); upd(); } }, hr + ' h'))),
    out,
    h('p', { class: 'muted' }, '5% CO₂ holds the bicarbonate buffer at pH 7.4: take the plate out and the medium turns pink (alkaline) within minutes as CO₂ escapes.'));
  upd();
  function incubate(hr) {
    const w = app.world, steps = Math.round((hr * 3600) / 30);
    for (let i = 0; i < steps; i++) w.step(30);
    log(`Incubated for ${hr} h at ${env.temp.toFixed(0)} °C — ${w.cells.filter((c) => c.alive).length} cells now in the dish`, 'act');
  }
}

function bscBench(app, el) {
  const out = h('div', { class: 'muted' });
  el.append(h('p', {}, 'Class II cabinet: sterile downflow over the work, an inward curtain at the sash, HEPA exhaust.'),
    h('div', { class: 'row' },
      h('button', { class: 'btn sm primary', onclick: () => { app.world.sterile = true; out.textContent = 'Cabinet running, sash at working height. Additions to the dish are now sterile.'; log('Working in the biosafety cabinet: sterile technique', 'act'); } }, 'Work in the cabinet'),
      h('button', { class: 'btn sm', onclick: () => { app.world.sterile = false; contaminate(); } }, 'Work on the open bench')),
    out,
    h('p', { class: 'muted' }, 'A cabinet protects the culture from you and you from the culture — but it is not a chemical fume hood, and it does nothing if the grilles are blocked or hands sweep in and out.'));
  function contaminate() {
    const w = app.world;
    for (let i = 0; i < 6; i++) w.spawn('ecoli', 200 + Math.random() * 1600, 200 + Math.random() * 1600);
    out.textContent = 'Airborne and skin organisms have landed in the dish: 6 contaminating bacteria.';
    log('Opened the culture on the open bench — contaminated with environmental bacteria', 'bad');
    toast('Culture contaminated', 'bad');
  }
}

// ---------------- counting ----------------
function hemoBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 320, height: 320 });
  const out = h('div', {});
  const run = () => {
    const w = app.world, cells = w.cells.filter((c) => !w.typeOf(c).kingdomName.match(/virus/));
    // sample 5 large squares, each 1 mm × 1 mm × 0.1 mm = 0.1 µL
    const live = cells.filter((c) => c.alive).length, dead = cells.length - live;
    const perSquare = Math.max(0, Math.round(cells.length / 5));
    const perMl = perSquare * 1e4;
    const viab = cells.length ? (100 * live) / cells.length : 0;
    drawGrid(cv, cells, app);
    out.innerHTML = `<table class="t"><tbody>
      <tr><td>Mean count per large square</td><td><b>${perSquare}</b></td></tr>
      <tr><td>Concentration</td><td><b>${perMl.toExponential(2)} cells/mL</b> (count × 10⁴ × dilution)</td></tr>
      <tr><td>Live / dead</td><td><b>${live} / ${dead}</b></td></tr>
      <tr><td>Viability</td><td><b>${viab.toFixed(1)}%</b> ${viab > 90 ? '(healthy culture)' : viab > 70 ? '(stressed)' : '(poor — check the conditions)'}</td></tr></tbody></table>`;
    addTable('Haemocytometer count', ['Measure', 'Value'], [['cells/mL', perMl.toExponential(2)], ['viability %', viab.toFixed(1)]]);
  };
  el.append(cv, h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: run }, 'Load the chamber and count')), out,
    h('p', { class: 'muted' }, 'Chamber depth 0.1 mm; one large square holds 0.1 µL, so cells/mL = mean count × 10⁴ × dilution factor. Trypan blue stains only cells whose membrane has failed.'));
  run();
}

function drawGrid(cv, cells, app) {
  const g = cv.getContext('2d'), W = cv.width;
  g.fillStyle = '#0b1118'; g.fillRect(0, 0, W, W);
  g.strokeStyle = 'rgba(160,200,240,0.35)'; g.lineWidth = 1;
  for (let i = 0; i <= 3; i++) { const p = 20 + (i * (W - 40)) / 3; g.beginPath(); g.moveTo(20, p); g.lineTo(W - 20, p); g.moveTo(p, 20); g.lineTo(p, W - 20); g.stroke(); }
  g.strokeStyle = 'rgba(160,200,240,0.12)';
  for (let i = 0; i <= 12; i++) { const p = 20 + (i * (W - 40)) / 12; g.beginPath(); g.moveTo(20, p); g.lineTo(W - 20, p); g.moveTo(p, 20); g.lineTo(p, W - 20); g.stroke(); }
  cells.slice(0, 400).forEach((c, i) => {
    const x = 24 + ((i * 97) % (W - 48)), y = 24 + ((i * 53 + c.id * 31) % (W - 48));
    g.fillStyle = c.alive ? 'rgba(130,210,255,0.85)' : 'rgba(80,110,230,0.95)';
    g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill();
    if (!c.alive) { g.strokeStyle = '#2b3bd0'; g.lineWidth = 1.5; g.stroke(); }
  });
}

function spectroBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 460, height: 200 });
  const out = h('div', { class: 'muted' });
  const pts = [];
  const read = () => {
    const w = app.world;
    const bact = w.cells.filter((c) => c.alive && w.typeOf(c).kingdomName === 'bacteria').length;
    // dish ≈ 2 mm × 2 mm × 0.1 mm ≈ 0.4 µL; OD600 1.0 ≈ 8e8 cells/mL (E. coli)
    const perMl = (bact / 4e-4) * 1000 * 0 + bact * 2.5e6;
    const od = Math.min(2, perMl / 8e8);
    pts.push([w.time / 3600, od]);
    drawChart(cv, [{ name: 'OD600', pts }], { yLabel: 'OD600', xFmt: (v) => v.toFixed(1) + ' h' });
    out.innerHTML = `OD600 = <b>${od.toFixed(3)}</b> ≈ ${perMl.toExponential(2)} cells/mL. ${od > 0.8 ? 'Above 0.8 the reading bends — dilute 1:10 and multiply back.' : od < 0.05 ? 'Below the reliable range; let the culture grow.' : 'Mid-log phase: the usual point to induce or subculture.'}`;
    addTable('OD600 reading', ['Time (h)', 'OD600'], [[(w.time / 3600).toFixed(2), od.toFixed(3)]]);
  };
  el.append(cv, h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: read }, 'Read the culture'), h('button', { class: 'btn sm', onclick: () => { for (let i = 0; i < 120; i++) app.world.step(60); read(); } }, 'Grow 2 h, read again')), out,
    h('p', { class: 'muted' }, 'OD600 measures scattered light, not absorbance. For E. coli an OD of 1.0 is roughly 8 × 10⁸ cells/mL in a 1 cm path.'));
  read();
}

function flowBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 420, height: 320 });
  const out = h('div', { class: 'muted' });
  const run = () => {
    const w = app.world, g = cv.getContext('2d');
    const list = w.cells.filter((c) => w.typeOf(c).kingdomName !== 'virus').slice(0, 3000);
    g.fillStyle = '#0b1118'; g.fillRect(0, 0, cv.width, cv.height);
    g.strokeStyle = 'rgba(255,255,255,0.12)'; g.strokeRect(30, 10, cv.width - 40, cv.height - 40);
    g.fillStyle = '#9fb3c8'; g.font = '11px Consolas, monospace';
    g.fillText('SSC (granularity) →', 150, cv.height - 8); g.save(); g.translate(14, 190); g.rotate(-Math.PI / 2); g.fillText('FSC (size) →', 0, 0); g.restore();
    const gates = new Map();
    for (const c of list) {
      const t = w.typeOf(c);
      const fsc = Math.log10(Math.max(0.5, t.size?.value || 5));
      const ssc = Math.log10(1 + (t.style?.gran || 0.1) * 60 + (t.organelles?.length || 0));
      const x = 30 + (ssc / 2.2) * (cv.width - 46) + (Math.random() - 0.5) * 12;
      const y = cv.height - 30 - (fsc / 2.2) * (cv.height - 50) + (Math.random() - 0.5) * 12;
      const dead = !c.alive;
      g.fillStyle = dead ? 'rgba(252,129,129,0.8)' : c.gfp ? 'rgba(104,211,145,0.85)' : 'rgba(122,162,255,0.6)';
      g.fillRect(x, y, 2.5, 2.5);
      const key = t.name; gates.set(key, (gates.get(key) || 0) + 1);
    }
    const top = [...gates.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
    out.innerHTML = `${list.length} events acquired.<br>` + top.map(([n, v]) => `${esc(n)}: ${v} (${((100 * v) / list.length).toFixed(1)}%)`).join('<br>') +
      `<br>Dead (PI⁺): ${list.filter((c) => !c.alive).length} · GFP⁺: ${list.filter((c) => c.gfp).length}`;
  };
  el.append(cv, h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: run }, 'Acquire events')), out,
    h('p', { class: 'muted' }, 'Forward scatter tracks cell size, side scatter internal granularity — the pair alone separates lymphocytes, monocytes and granulocytes in blood.'));
  run();
}

// ---------------- electrophysiology ----------------
function patchBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 460, height: 230 });
  const out = h('div', { class: 'muted' });
  const st = { I: 20, naBlock: 0, kBlock: 0, mode: 'current' };
  const run = () => {
    if (st.mode === 'current') {
      const r = M.runHH({ duration: 40, stim: [{ t0: 5, t1: 6, I: st.I }], naBlock: st.naBlock, kBlock: st.kBlock });
      const pts = r.t.map((t, i) => [t, r.V[i]]);
      let spikes = 0; for (let i = 1; i < r.V.length - 1; i++) if (r.V[i] > 0 && r.V[i] >= r.V[i - 1] && r.V[i] > r.V[i + 1]) spikes++;
      const peak = Math.max(...r.V), rest = r.V[0];
      drawChart(cv, [{ name: 'Vm (mV)', pts }], { yLabel: 'mV', xFmt: (v) => v.toFixed(0) + ' ms' });
      out.innerHTML = `Stimulus ${st.I} µA/cm² — ${spikes} action potential${spikes === 1 ? '' : 's'}, peak ${fmtNum(peak, 1)} mV, resting ${fmtNum(rest, 1)} mV.` +
        (st.naBlock > 0.5 ? ' Sodium channels blocked (tetrodotoxin-like): the upstroke cannot occur.' : st.kBlock > 0.5 ? ' Potassium block slows repolarisation and widens the spike.' : spikes ? ' All-or-none: above threshold the spike height does not grow with the stimulus.' : ' Below threshold — only a passive, decaying depolarisation.');
    } else {
      const steps = [-40, -20, 0, 20, 40, 60];
      const r = M.hhVoltageClamp(steps, { naBlock: st.naBlock, kBlock: st.kBlock });
      drawChart(cv, [
        { name: 'peak inward Na+', pts: r.map((p) => [p.V, p.peakNa]) },
        { name: 'steady outward K+', pts: r.map((p) => [p.V, p.ssK]) }], { yLabel: 'µA/cm²', xFmt: (v) => v.toFixed(0) + ' mV' });
      out.innerHTML = 'Voltage clamp: a fast inward sodium current followed by a slower, sustained outward potassium current — the two conductances Hodgkin and Huxley separated in 1952.';
    }
  };
  el.append(h('div', { class: 'row' },
    h('button', { class: 'btn sm', onclick: () => { st.mode = 'current'; run(); } }, 'Current clamp'),
    h('button', { class: 'btn sm', onclick: () => { st.mode = 'voltage'; run(); } }, 'Voltage clamp')),
    cv,
    slider('Stimulus (µA/cm²)', 0, 60, 1, 20, (v) => { st.I = v; run(); }, (v) => v + ' µA/cm²'),
    slider('Na⁺ channel block', 0, 1, 0.05, 0, (v) => { st.naBlock = v; run(); }, (v) => Math.round(v * 100) + '%'),
    slider('K⁺ channel block', 0, 1, 0.05, 0, (v) => { st.kBlock = v; run(); }, (v) => Math.round(v * 100) + '%'),
    out,
    h('p', { class: 'muted' }, 'Hodgkin–Huxley equations at 6.3 °C (squid giant axon). Threshold is about −55 mV; the spike is all-or-none.'));
  run();
}

// ---------------- molecular ----------------
function gelBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 420, height: 300 });
  const st = { pct: 1, volts: 100, min: 45, lanes: [] };
  const out = h('div', { class: 'muted' });
  const LADDER = [10000, 8000, 6000, 5000, 4000, 3000, 2000, 1500, 1000, 750, 500, 250];
  const samples = [
    { name: 'PCR product (sickle allele, MstII)', bands: [201, 175] },
    { name: 'PCR product (normal allele, MstII)', bands: [376] },
    { name: 'Plasmid digest', bands: [4500, 2100, 900] },
    { name: 'Genomic DNA (undigested)', bands: [20000] },
  ];
  const draw = () => {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    g.fillStyle = '#07101a'; g.fillRect(0, 0, W, H);
    const lanes = [{ name: 'Ladder', bands: LADDER }, ...st.lanes];
    const lw = W / (lanes.length + 1);
    lanes.forEach((L, i) => {
      const x = lw * (i + 0.6);
      g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(x - 18, 20, 36, H - 40);
      g.fillStyle = '#cfe'; g.font = '10px Consolas, monospace'; g.fillText(L.name.slice(0, 12), x - 20, 14);
      for (const bp of L.bands) {
        const d = M.gelMigration(bp, { pct: st.pct, len: 1 }) * (st.volts / 100) * (st.min / 45);
        const y = 24 + Math.min(0.97, d) * (H - 56);
        const bright = Math.min(1, 1200 / bp + 0.25);
        g.fillStyle = `rgba(150,255,190,${bright})`;
        g.fillRect(x - 15, y, 30, 3.5);
        if (i === 0) { g.fillStyle = '#8aa'; g.fillText(bp >= 1000 ? bp / 1000 + 'kb' : bp, x + 18, y + 4); }
      }
    });
    out.innerHTML = `${st.pct}% agarose, ${st.volts} V, ${st.min} min. ${st.pct <= 0.8 ? 'Low percentage: resolves large fragments (1–20 kb).' : st.pct >= 1.8 ? 'High percentage: resolves small fragments (100–2000 bp).' : 'General purpose: 0.5–10 kb.'}`;
  };
  el.append(cv,
    h('div', { class: 'row' }, ...samples.map((s) => h('button', { class: 'btn sm', onclick: () => { st.lanes.push(s); draw(); } }, s.name.split(' (')[0]))),
    h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => { st.lanes = []; draw(); } }, 'Clear lanes')),
    slider('Agarose (%)', 0.5, 2.5, 0.1, 1, (v) => { st.pct = v; draw(); }, (v) => v + '%'),
    slider('Voltage (V)', 40, 160, 10, 100, (v) => { st.volts = v; draw(); }, (v) => v + ' V'),
    slider('Run time (min)', 10, 120, 5, 45, (v) => { st.min = v; draw(); }, (v) => v + ' min'),
    out, h('p', { class: 'muted' }, 'Migration varies with the log of fragment size. The sickle mutation destroys an MstII site, so the normal allele cuts into 201 + 175 bp while HbS stays at 376 bp — the classic diagnostic gel.'));
  draw();
}

function pcrBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 460, height: 220 });
  const out = h('div', { class: 'muted' });
  const st = { cycles: 30, anneal: 58, eff: 0.95, primer: 'GTGCACCTGACTCCTGAGGAG' };
  const run = () => {
    const tm = M.primerTm(st.primer);
    const mismatch = Math.abs(st.anneal - (tm - 5));
    const eff = M.clamp(st.eff * (1 - mismatch / 25), 0.05, 1);
    const series = M.pcrCopies(1e3, st.cycles, eff);
    const pts = series.map((v, c) => [c, v]);
    drawChart(cv, [{ name: 'copies', pts }], { log: true, yLabel: 'copies', xFmt: (v) => 'cycle ' + v.toFixed(0) });
    const final = series[series.length - 1];
    out.innerHTML = `Primer Tm ≈ <b>${tm.toFixed(1)} °C</b> (Wallace rule for short primers). Annealing at ${st.anneal} °C gives an efficiency of ${(eff * 100).toFixed(0)}%.<br>
      After ${st.cycles} cycles: ${final.toExponential(2)} copies from 1000 starting molecules.<br>
      ${st.anneal < tm - 12 ? 'Too low: primers bind non-specifically and you get extra bands.' : st.anneal > tm + 2 ? 'Too high: primers barely bind — little or no product.' : 'Good specificity.'}`;
  };
  el.append(h('p', {}, '95 °C denature 30 s → anneal 30 s → 72 °C extend 1 min per kb, repeated.'), cv,
    slider('Cycles', 10, 45, 1, 30, (v) => { st.cycles = v; run(); }, (v) => v + ' cycles'),
    slider('Annealing temperature (°C)', 45, 72, 1, 58, (v) => { st.anneal = v; run(); }, (v) => v + ' °C'),
    out, h('p', { class: 'muted' }, 'Set the annealing temperature about 5 °C below the primer Tm. Taq polymerase survives the 95 °C steps because it comes from Thermus aquaticus, a hot-spring bacterium.'));
  run();
}

function elisaBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 460, height: 220 });
  const out = h('div', { class: 'muted' });
  const st = { conc: 120 };
  const run = () => {
    const std = [1000, 300, 100, 30, 10, 3, 1].map((x) => [x, M.fourPL(x)]);
    drawChart(cv, [{ name: 'standard curve (OD450)', pts: std.slice().reverse() }], { yLabel: 'OD450', xFmt: (v) => v.toFixed(0) + ' pg/mL' });
    const od = M.fourPL(st.conc) + (Math.random() - 0.5) * 0.02;
    const back = M.inverse4PL(od);
    out.innerHTML = `Sample OD450 = <b>${od.toFixed(3)}</b> → ${back.toFixed(1)} pg/mL read off the four-parameter logistic fit (true value ${st.conc} pg/mL).<br>
      ${st.conc > 900 ? 'Near the top of the curve: the signal saturates — dilute and repeat.' : st.conc < 3 ? 'Below the lowest standard: report as less than the limit of quantification.' : 'Within the quantifiable range.'}`;
    addTable('ELISA', ['Sample', 'OD450', 'Concentration (pg/mL)'], [['unknown', od.toFixed(3), back.toFixed(1)]]);
  };
  el.append(cv, slider('Sample concentration (pg/mL)', 1, 1000, 1, 120, (v) => { st.conc = v; run(); }, (v) => v + ' pg/mL'), out,
    h('p', { class: 'muted' }, 'Sandwich ELISA: capture antibody → sample → detection antibody → enzyme → substrate. Colour is read at 450 nm and converted through the standard curve.'));
  run();
}

function westernBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 420, height: 280 });
  const st = { sample: 0 };
  const SAMPLES = [
    { name: 'Normal fibroblast', bands: [{ kda: 37, n: 'GAPDH (loading control)', i: 1 }, { kda: 250, n: 'CFTR', i: 0.8 }] },
    { name: 'CF (F508del) cells', bands: [{ kda: 37, n: 'GAPDH', i: 1 }, { kda: 250, n: 'CFTR band C (mature)', i: 0.05 }, { kda: 150, n: 'CFTR band B (immature, ER)', i: 0.7 }] },
    { name: 'CML cells', bands: [{ kda: 37, n: 'GAPDH', i: 1 }, { kda: 210, n: 'BCR-ABL p210', i: 0.9 }, { kda: 145, n: 'ABL1', i: 0.4 }] },
  ];
  const out = h('div', { class: 'muted' });
  const draw = () => {
    const g = cv.getContext('2d'), W = cv.width, H = cv.height;
    g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, W, H);
    const s = SAMPLES[st.sample];
    const Y = (kda) => 30 + (1 - (Math.log10(kda) - 1) / 1.5) * (H - 60);
    g.fillStyle = '#333'; g.font = '11px Consolas, monospace';
    for (const mk of [250, 150, 100, 75, 50, 37, 25]) { g.fillStyle = '#889'; g.fillText(mk + ' kDa', 6, Y(mk) + 4); g.fillRect(58, Y(mk), 10, 2); }
    for (const b of s.bands) {
      const y = Y(b.kda);
      g.fillStyle = `rgba(20,20,25,${0.25 + b.i * 0.7})`;
      g.fillRect(100, y - 4, 90, 8);
      g.fillStyle = '#334'; g.fillText(b.n, 200, y + 4);
    }
    out.textContent = s.name + ' — lane probed with the matching primary antibody and an HRP-conjugated secondary.';
  };
  el.append(h('div', { class: 'row' }, ...SAMPLES.map((s, i) => h('button', { class: 'btn sm', onclick: () => { st.sample = i; draw(); } }, s.name))), cv, out,
    h('p', { class: 'muted' }, 'SDS coats every protein with negative charge in proportion to its mass, so migration reports size alone. In cystic fibrosis the F508del protein never matures past the ER form — band C is missing.'));
  draw();
}

// ---------------- microbiology ----------------
function agarBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 320, height: 320 });
  const st = { medium: 'blood', organism: 'staph', hours: 18 };
  const out = h('div', { class: 'muted' });
  const draw = () => {
    const g = cv.getContext('2d'), W = cv.width, R = W / 2 - 8;
    const base = { blood: '#8d2b3a', macconkey: '#b14b6a', nutrient: '#c8b57a', choc: '#5a3520' }[st.medium];
    g.fillStyle = '#0b1118'; g.fillRect(0, 0, W, W);
    g.beginPath(); g.arc(W / 2, W / 2, R, 0, 7); g.fillStyle = base; g.fill();
    const t = app.reg.cell(st.organism);
    const doubling = t.phys.growth?.doubling || 30;
    const gens = (st.hours * 60) / doubling;
    const visible = gens > 20;
    const rng = M.makeRng(42);
    // four-quadrant streak: density falls by ~10x per quadrant
    let colonies = 0;
    for (let q = 0; q < 4; q++) {
      const n = visible ? Math.max(1, Math.round(120 / Math.pow(4, q))) : 0;
      for (let i = 0; i < n; i++) {
        const a0 = (q * Math.PI) / 2 + rng() * 1.4, rr = R * (0.25 + rng() * 0.65);
        const x = W / 2 + Math.cos(a0) * rr, y = W / 2 + Math.sin(a0) * rr;
        const size = Math.min(4.5, 0.6 * (gens - 18));
        g.beginPath(); g.arc(x, y, size, 0, 7);
        g.fillStyle = st.organism === 'staph' || st.organism === 'mrsa' ? '#e8d9a0' : st.organism === 'ecoli' ? (st.medium === 'macconkey' ? '#d0506a' : '#e9e6d8') : '#dfe9e0';
        g.fill();
        if (st.medium === 'blood' && st.organism === 'strep') { g.beginPath(); g.arc(x, y, size * 2.6, 0, 7); g.fillStyle = 'rgba(10,10,14,0.45)'; g.fill(); }
        colonies++;
      }
    }
    const notes = [];
    if (!visible) notes.push(`Only ${gens.toFixed(1)} generations — colonies need about 20 doublings (≈10⁸ cells) to be visible. ${t.name} needs longer.`);
    if (st.medium === 'blood' && st.organism === 'strep') notes.push('Clear halos: beta-haemolysis, typical of group A Streptococcus.');
    if (st.medium === 'macconkey' && st.organism === 'ecoli') notes.push('Pink colonies: E. coli ferments lactose, dropping the pH and turning the neutral-red indicator.');
    if (st.medium === 'macconkey' && ['staph', 'mrsa', 'strep'].includes(st.organism)) notes.push('MacConkey contains bile salts and crystal violet, which inhibit Gram-positives — no growth expected.');
    out.innerHTML = `${colonies} isolated colonies after ${st.hours} h at 37 °C (${gens.toFixed(1)} generations).<br>${notes.join('<br>')}`;
  };
  el.append(cv,
    h('h4', {}, 'Medium'), h('div', { class: 'row' }, ...[['blood', 'Blood agar'], ['macconkey', 'MacConkey'], ['nutrient', 'Nutrient agar'], ['choc', 'Chocolate agar']].map(([k, n]) => h('button', { class: 'btn sm', onclick: () => { st.medium = k; draw(); } }, n))),
    h('h4', {}, 'Organism'), h('div', { class: 'row' }, ...['staph', 'mrsa', 'strep', 'ecoli', 'mtb'].map((o) => h('button', { class: 'btn sm', onclick: () => { st.organism = o; draw(); } }, app.reg.cell(o).name.split(' ')[0]))),
    slider('Incubation (h)', 4, 72, 2, 18, (v) => { st.hours = v; draw(); }, (v) => v + ' h'), out,
    h('p', { class: 'muted' }, 'A visible colony is roughly 10⁸ cells descended from one — about 20 doublings. That is why fast organisms show overnight and M. tuberculosis takes weeks.'));
  draw();
}

function diskBench(app, el) {
  const cv = h('canvas', { class: 'bench', width: 320, height: 320 });
  const out = h('div', {});
  const st = { organism: 'staph' };
  const PANEL = [
    { id: 'penicillin', label: 'P 10', ug: 10, cls: 'betaLactam', mic: 0.02, bp: 29 },
    { id: 'vancomycin', label: 'VA 30', ug: 30, cls: 'glycopeptide', mic: 1, bp: 15 },
    { id: 'tetracycline', label: 'TE 30', ug: 30, cls: 'tetracycline', mic: 0.5, bp: 19 },
    { id: 'cipro', label: 'CIP 5', ug: 5, cls: 'fluoroquinolone', mic: 0.25, bp: 21 },
  ];
  const draw = () => {
    const g = cv.getContext('2d'), W = cv.width, R = W / 2 - 8;
    g.fillStyle = '#0b1118'; g.fillRect(0, 0, W, W);
    g.beginPath(); g.arc(W / 2, W / 2, R, 0, 7); g.fillStyle = '#c9b98a'; g.fill(); // Mueller-Hinton
    const t = app.reg.cell(st.organism);
    const rows = [];
    PANEL.forEach((d, i) => {
      const a0 = (i / PANEL.length) * Math.PI * 2 - Math.PI / 4;
      const x = W / 2 + Math.cos(a0) * R * 0.5, y = W / 2 + Math.sin(a0) * R * 0.5;
      const fold = (t.resist?.[d.cls] || 1);
      const mic = d.mic * fold;
      const mm = M.zoneDiameterMM({ diskUg: d.ug, mic });
      const px = (mm / 2) * (R / 45); // plate is 90 mm across
      g.beginPath(); g.arc(x, y, Math.max(3, px), 0, 7); g.fillStyle = '#0d1117'; g.fill();
      g.beginPath(); g.arc(x, y, 7, 0, 7); g.fillStyle = '#f3f3ef'; g.fill();
      g.fillStyle = '#333'; g.font = '9px Consolas, monospace'; g.fillText(d.label, x - 10, y + 3);
      const call = mm >= d.bp ? 'Sensitive' : mm >= d.bp - 4 ? 'Intermediate' : 'Resistant';
      rows.push([d.label, mic < 0.01 ? '<0.01' : mic.toFixed(2), mm.toFixed(0) + ' mm', d.bp + ' mm', call]);
    });
    out.innerHTML = '';
    out.append(h('table', { class: 't' },
      h('thead', {}, h('tr', {}, ...['Disk', 'MIC µg/mL', 'Zone', 'Breakpoint', 'Interpretation'].map((x) => h('th', {}, x)))),
      h('tbody', {}, ...rows.map((r) => h('tr', { class: r[4] === 'Resistant' ? 'diff' : '' }, ...r.map((v) => h('td', {}, v)))))));
    addTable(`Disk diffusion — ${t.name}`, ['Disk', 'MIC', 'Zone', 'Breakpoint', 'Interpretation'], rows);
  };
  el.append(cv, h('div', { class: 'row' }, ...['staph', 'mrsa', 'ecoli', 'strep'].map((o) => h('button', { class: 'btn sm', onclick: () => { st.organism = o; draw(); } }, app.reg.cell(o).name))), out,
    h('p', { class: 'muted' }, 'A lawn of bacteria on Mueller-Hinton agar, disks of fixed content, 18 h at 35 °C. Zone diameter is compared with CLSI breakpoints; a larger zone reflects a lower MIC for that drug only.'));
  draw();
}

function gramBench(app, el) {
  const STEPS = [
    { n: 'Heat-fix the smear', d: 'Fixes the cells to the slide so they survive washing.' },
    { n: 'Crystal violet, 1 min', d: 'Every cell takes up the purple dye.' },
    { n: "Gram's iodine, 1 min", d: 'Iodine is the mordant: it forms a large crystal violet–iodine complex inside the cell.' },
    { n: 'Decolourise with alcohol, 5–15 s', d: 'The critical step. Thick peptidoglycan dehydrates and traps the complex; the thin wall and outer membrane of Gram-negatives let it wash out.' },
    { n: 'Safranin counterstain, 1 min', d: 'Stains the now-colourless Gram-negatives pink.' },
  ];
  const st = { i: 0, over: false };
  const cv = h('canvas', { class: 'bench', width: 320, height: 200 });
  const out = h('div', { class: 'muted' });
  const draw = () => {
    const g = cv.getContext('2d'); g.fillStyle = '#f7f4ef'; g.fillRect(0, 0, 320, 200);
    const rng = M.makeRng(5);
    for (let i = 0; i < 90; i++) {
      const pos = i % 2 === 0;
      const x = 20 + rng() * 280, y = 20 + rng() * 160;
      let col = '#9aa0a6';
      if (st.i >= 1) col = '#5b3b8c';
      if (st.i >= 3) col = pos ? '#5b3b8c' : '#f3f1f4';
      if (st.i >= 3 && st.over) col = '#f3f1f4';
      if (st.i >= 4) col = col === '#f3f1f4' ? '#d2546e' : '#5b3b8c';
      g.fillStyle = col;
      g.beginPath();
      if (pos) g.arc(x, y, 4.5, 0, 7); else { g.ellipse(x, y, 7, 3, rng() * 3, 0, 7); }
      g.fill();
    }
    out.innerHTML = `<b>${STEPS[st.i].n}</b><br>${STEPS[st.i].d}` + (st.i >= 4 ? `<br><br>Result: cocci purple (Gram-positive), rods pink (Gram-negative).${st.over ? ' <b>Over-decolourised</b>: the Gram-positives have gone pink too — the commonest error in the whole procedure.' : ''}` : '');
  };
  el.append(cv, h('div', { class: 'row' },
    h('button', { class: 'btn sm primary', onclick: () => { st.i = Math.min(4, st.i + 1); draw(); } }, 'Next step'),
    h('button', { class: 'btn sm', onclick: () => { st.i = 0; st.over = false; draw(); } }, 'Start again'),
    h('button', { class: 'btn sm', onclick: () => { st.over = true; st.i = 4; draw(); } }, 'Decolourise too long')), out,
    h('p', { class: 'muted' }, 'Mycobacteria resist both stains because of their mycolic-acid wall, and need Ziehl–Neelsen instead.'));
  draw();
}

function autoclaveBench(app, el) {
  const st = { T: 121, min: 15 };
  const out = h('div', { class: 'muted' });
  const upd = () => {
    const logs = M.logReduction(st.min, st.T);
    out.innerHTML = `${logs.toFixed(1)} log reductions of bacterial spores (D₁₂₁ = 1.5 min, z = 10 °C).<br>` +
      (logs >= 12 ? 'Sterility assurance achieved — the standard requirement is 12 logs.' : logs >= 6 ? 'Disinfection, not sterilisation: spores may survive.' : 'Insufficient: vegetative cells die but spores remain.');
  };
  el.append(slider('Temperature (°C)', 100, 134, 1, 121, (v) => { st.T = v; upd(); }, (v) => v + ' °C'),
    slider('Hold time (min)', 1, 60, 1, 15, (v) => { st.min = v; upd(); }, (v) => v + ' min'), out,
    h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => sterilize() }, 'Autoclave the dish')),
    h('p', { class: 'muted' }, 'Saturated steam at 121 °C and 15 psi for 15 min is the standard cycle; 134 °C for 3 min is the fast alternative. Dry heat needs 160 °C for 2 h because it transfers heat far less efficiently.'));
  upd();
  function sterilize() {
    const w = app.world, logs = M.logReduction(st.min, st.T);
    const survive = Math.pow(10, -logs);
    let killed = 0, left = 0;
    for (const c of [...w.cells]) {
      const t = w.typeOf(c);
      const spore = t.id === 'bacillusSpore';
      const p = spore ? survive : Math.min(survive * 1e6, 1e-3);
      if (Math.random() > p) { w.remove(c); killed++; } else left++;
    }
    app.lastAutoclaveSurvivors = left;
    log(`Autoclaved at ${st.T} °C for ${st.min} min (${logs.toFixed(1)} log reductions): ${killed} organisms killed, ${left} survived`, left ? 'bad' : 'good');
    toast(`${killed} killed, ${left} survived`);
  }
}
