// SANDBOX TOOLS, PACK 2 — more things you do TO the dish. A second hand of instruments:
// clone a cell, measure a distance with a ruler, probe the local microenvironment, transform
// a cell into a cancer cell, irradiate a region with a DNA-damaging dose, and shock an area to
// fire every excitable cell at once. The biology all lives in the sim; this is just the hand.
import { app } from '../app.js';
import { h, esc, toast, slider, openModal } from './dom.js';
import { log } from './notebook.js';
import { kill } from '../sim/cellsim.js';

const OPTS = {
  uv: { dose: 0.5, r: 120 },
  shock: { r: 140, mv: 20 },
  clone: { n: 1 },
};

const TOOLS = [
  { id: 'clone', kind: 'clone', name: 'Clone cell', glyph: '🧬', cat: 'Sandbox — handling',
    hint: 'Click a cell to drop an identical daughter beside it.',
    desc: 'Micromanipulation cloning: places a fresh copy of the clicked cell next to it, same type and state. Handy for seeding a colony from one chosen cell.' },
  { id: 'ruler', kind: 'ruler', name: 'Ruler / measure', glyph: '📏', cat: 'Sandbox — handling', drag: true,
    hint: 'Drag from one point to another to measure the distance in micrometres.',
    desc: 'A measuring tool. Drag across the dish and read the straight-line distance in µm — useful for sizing a colony, a gap, or how far a cell has crawled.' },
  { id: 'sampler', kind: 'sampler', name: 'Microenvironment probe', glyph: '🔬', cat: 'Sandbox — probes',
    hint: 'Click anywhere to read the local oxygen, glucose, pH and any dissolved chemicals.',
    desc: 'A micro-electrode that reads the chemistry just where you click: dissolved oxygen (mmHg), glucose (mM), pH, osmolarity and the concentration of every substance diffusing through that spot.' },
  { id: 'carcinogen', kind: 'carcinogen', name: 'Oncogenic transform', glyph: '☣️', cat: 'Sandbox — probes',
    hint: 'Click a cell to turn it cancerous — it loses contact inhibition and p53 and divides without restraint.',
    desc: 'Models an oncogenic hit: the clicked cell loses contact inhibition and its p53 checkpoint, so it ignores its neighbours and the DNA-damage brake and proliferates into a tumour.' },
  { id: 'uv', kind: 'uv', name: 'UV / irradiate', glyph: '🔆', cat: 'Sandbox — probes',
    hint: 'Click to irradiate a patch — cells take DNA damage; a high enough dose triggers apoptosis.',
    desc: 'Delivers a dose of DNA-damaging radiation over a circular field. Cells with an intact p53 checkpoint arrest and, if the damage is too great, die by apoptosis; p53-null cells carry the mutations on instead.' },
  { id: 'shock', kind: 'shock', name: 'Shock / defibrillate', glyph: '⚡', cat: 'Sandbox — probes',
    hint: 'Click to deliver one strong depolarising pulse — every excitable cell in reach fires or contracts at once.',
    desc: 'A single area-wide depolarising shock, like a defibrillator paddle. Neurons fire, muscle twitches and the heart beats in unison across the whole field — then they reset.' },
];

export function installSandbox2(app) {
  app.sandbox2Opts = {};
  for (const k in OPTS) app.sandbox2Opts[k] = { ...OPTS[k] };
  const reg = app.reg;

  for (const t of TOOLS) {
    app.tools.push({
      id: 'sb2-' + t.id, name: t.name, sub: t.hint.slice(0, 60), cat: t.cat, glyph: t.glyph, color: '#f6ad55',
      tip: () => `<b>${esc(t.name)}</b><div>${esc(t.desc)}</div>`,
      activate: () => setTool2(app, t),
      info: () => openModal(t.glyph + ' ' + t.name, h('div', {}, h('p', {}, t.desc), h('p', { class: 'insp-sub' }, t.hint))),
      isOn: () => app.tool.sb2Id === t.id,
    });
  }

  app.toolHint = chainHint(app.toolHint, (tool) => {
    if (!tool.sb2Id) return null;
    const t = TOOLS.find((x) => x.id === tool.sb2Id); if (!t) return null;
    return `${t.glyph} <b>${esc(t.name)}</b> — ${esc(t.hint)} <span class="kbd">Esc</span> to stop.`;
  });

  const H = app.toolHandlers;
  const cellAt = (x, y) => app.world.cellAt(x, y);
  const used = (id) => app.visited?.add('sb2-' + id + '-used');

  H.clone = (x, y) => {
    const c = cellAt(x, y); if (!c) return;
    const type = reg.cell(c.type), off = (c.r || 5) * 2.2 + 6;
    const d = app.world.spawn(c.type, c.x + off, c.y, { flags: { ...c.flags }, mutations: c.mutations });
    if (d) { d.vm = c.vm; d.atp = c.atp; used('clone'); app.world.burst(d.x, d.y, [0.4, 0.9, 0.8], 12, 24, 1.5); log(`Cloned ${type.name} #${c.id} → #${d.id}`, 'act'); toast(`Cloned ${type.name}`); }
  };

  H.ruler = () => {};
  H.rulerDrag = (x, y) => {
    if (!app._ruler) app._ruler = { x1: x, y1: y };
    app._ruler.x2 = x; app._ruler.y2 = y;
  };

  H.sampler = (x, y) => {
    const e = app.world.env;
    const o2 = (typeof e.localO2 === 'function' ? e.localO2(x, y) : e.o2);
    const glu = (typeof e.localGlucose === 'function' ? e.localGlucose(x, y) : e.glucose);
    const chems = [];
    if (e.grids) for (const id of e.grids.keys()) { const v = e.sample(id, x, y); if (v > 1e-11) chems.push([reg.chem(id)?.name || id, v]); }
    const rows = [
      ['Oxygen (PO₂)', o2.toFixed(1) + ' mmHg'],
      ['Glucose', glu.toFixed(2) + ' mM'],
      ['pH', e.pH.toFixed(2)],
      ['Osmolarity', (e.osm | 0) + ' mOsm/L'],
      ['Temperature', (e.temp ?? e.m?.temp ?? 37).toFixed(0) + ' °C'],
    ];
    app._sample = { x, y, t: app.world.time }; used('sampler');
    toast(`PO₂ ${o2.toFixed(0)} mmHg · glucose ${glu.toFixed(1)} mM · pH ${e.pH.toFixed(2)}`);
    const body = h('div', {},
      h('table', { class: 'kv' }, ...rows.map(([k, v]) => h('tr', {}, h('td', {}, k), h('td', {}, v)))),
      chems.length ? h('div', {}, h('div', { class: 'insp-sub', style: { marginTop: '6px' } }, 'Dissolved substances here:'),
        h('table', { class: 'kv' }, ...chems.slice(0, 12).map(([n, v]) => h('tr', {}, h('td', {}, n), h('td', {}, (v * 1e6).toPrecision(3) + ' µM')))))
        : h('div', { class: 'insp-sub', style: { marginTop: '6px' } }, 'No added chemicals diffusing through this spot.'));
    openModal('🔬 Microenvironment', body);
    log(`Probed microenvironment: PO₂ ${o2.toFixed(0)} mmHg, glucose ${glu.toFixed(1)} mM, pH ${e.pH.toFixed(2)}`, 'act');
  };

  H.carcinogen = (x, y) => {
    const c = cellAt(x, y); if (!c || !c.alive) return;
    c.flags = { ...c.flags, cancer: true, p53lost: true, contactInhibited: false, differentiated: false, quiescent: false };
    c.quiescent = false;
    if (c.mutations && !c.mutations.includes('oncogene')) c.mutations.push('oncogene');
    app.world.burst(c.x, c.y, [0.9, 0.2, 0.5], 18, 30, 2);
    log(`Transformed ${reg.cell(c.type).name} #${c.id} into a cancer cell — contact inhibition and p53 lost`, 'bad');
    toast('Oncogenic transformation', 'warn');
    app.refreshInspector?.(true);
  };

  H.uv = (x, y) => {
    const o = app.sandbox2Opts.uv; let n = 0;
    app.world.query(x, y, o.r + 30, (c) => {
      if (!c.alive) return;
      const d = Math.hypot(c.x - x, c.y - y); if (d > o.r) return;
      const dose = o.dose * (1 - 0.5 * d / o.r);
      c.dna = Math.min(1, (c.dna || 0) + dose);
      if (dose > 0.85) kill(c, 'apoptosis', app.world, 'Lethal radiation dose → DNA-damage apoptosis');
      n++;
    });
    app.world.burst(x, y, [0.7, 0.8, 1], 24, o.r * 0.6, 2); used('uv');
    log(`Irradiated ${n} cell${n === 1 ? '' : 's'} (dose ${o.dose.toFixed(2)}, radius ${o.r | 0} µm)`, 'bad');
    toast(`Irradiated ${n} cell${n === 1 ? '' : 's'}`);
  };

  H.shock = (x, y) => {
    const o = app.sandbox2Opts.shock; let n = 0;
    app.world.query(x, y, o.r + 30, (c) => {
      if (!c.alive) return;
      const d = Math.hypot(c.x - x, c.y - y); if (d > o.r) return;
      const t = reg.cell(c.type), b = t.behaviors || [];
      const excitable = b.includes('fire') || b.includes('excitable') || b.includes('beat') || b.includes('pacemaker') || b.includes('contract') || b.includes('discharge');
      if (excitable) { c.vm = o.mv; c.stim = 1; n++; }
    });
    app.world.burst(x, y, [1, 0.9, 0.3], 20, o.r * 0.6, 1.5); used('shock');
    log(n ? `Shocked ${n} excitable cell${n === 1 ? '' : 's'} — fired at once` : 'Shock delivered, but no excitable cells in reach', n ? 'act' : 'warn');
    toast(n ? `${n} cell${n === 1 ? '' : 's'} fired` : 'No excitable cells in reach');
  };

  // ruler release on our own pointerup (main only fires click/drag)
  const canvas = document.getElementById('gl');
  canvas.addEventListener('pointerup', () => {
    if (app._ruler && app.tool.sb2Id === 'ruler') {
      const r = app._ruler; const dist = Math.hypot(r.x2 - r.x1, r.y2 - r.y1);
      if (dist > 2) { used('ruler'); log(`Measured ${dist.toFixed(1)} µm`, 'act'); toast(`${dist.toFixed(1)} µm`); }
      // keep the last ruler on screen until the tool changes
      app._rulerLast = { ...r, dist };
    }
    app._ruler = null;
  });

  app.on('tool', (tool) => { if (tool.sb2Id !== 'ruler') { app._ruler = null; app._rulerLast = null; } });

  app.overlayHooks = app.overlayHooks || [];
  app.overlayHooks.push((g, toScreen, cam) => drawSandbox2(app, g, toScreen, cam));

  buildPanel2(app);
  app.keyHandlers = app.keyHandlers || {};
}

function setTool2(app, t) {
  app.setTool({ kind: t.kind, sb2Id: t.id });
  showPanel2(app, t);
}

function chainHint(prev, mine) { return (tool) => mine(tool) ?? (prev ? prev(tool) : null); }

// ---------------- options panel ----------------
let panel2;
function buildPanel2(app) {
  panel2 = h('div', { id: 'sbOpts2', class: 'glass small', style: { display: 'none' } });
  document.getElementById('center').append(panel2);
  app.on('tool', (tool) => { if (!tool.sb2Id) panel2.style.display = 'none'; });
}
function showPanel2(app, t) {
  panel2.innerHTML = '';
  const rows = [];
  if (t.id === 'uv') {
    const o = app.sandbox2Opts.uv;
    rows.push(slider('Dose', 0.1, 1, 0.05, o.dose, (v) => (o.dose = v), (v) => v.toFixed(2)));
    rows.push(slider('Radius', 40, 300, 10, o.r, (v) => (o.r = v), (v) => (v | 0) + ' µm'));
  } else if (t.id === 'shock') {
    const o = app.sandbox2Opts.shock;
    rows.push(slider('Radius', 40, 320, 10, o.r, (v) => (o.r = v), (v) => (v | 0) + ' µm'));
    rows.push(slider('Pulse', -10, 40, 1, o.mv, (v) => (o.mv = v), (v) => (v | 0) + ' mV'));
  }
  if (!rows.length) { panel2.style.display = 'none'; return; }
  panel2.append(h('b', {}, t.glyph + ' ' + t.name), ...rows);
  panel2.style.display = 'block';
}

// ---------------- overlay ----------------
function drawSandbox2(app, g, toScreen, cam) {
  const zoom = cam.zoom, tool = app.tool;
  // ruler (live drag or last measured)
  const r = (app.tool.sb2Id === 'ruler') ? (app._ruler || app._rulerLast) : null;
  if (r && r.x2 != null) {
    const a = toScreen(r.x1, r.y1), b = toScreen(r.x2, r.y2);
    const dist = Math.hypot(r.x2 - r.x1, r.y2 - r.y1);
    g.save();
    g.strokeStyle = '#f6ad55'; g.lineWidth = 1.5; g.setLineDash([6, 4]);
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); g.setLineDash([]);
    for (const p of [a, b]) { g.beginPath(); g.arc(p.x, p.y, 3, 0, 7); g.fillStyle = '#f6ad55'; g.fill(); }
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const label = dist.toFixed(1) + ' µm';
    g.font = '12px Consolas, monospace'; const w = g.measureText(label).width;
    g.fillStyle = 'rgba(10,16,24,0.8)'; g.fillRect(mx - w / 2 - 4, my - 18, w + 8, 15);
    g.fillStyle = '#ffd89b'; g.textAlign = 'center'; g.fillText(label, mx, my - 7); g.textAlign = 'left';
    g.restore();
  }
  // area-tool radius preview at the cursor
  if ((tool.sb2Id === 'uv' || tool.sb2Id === 'shock') && app.mouse) {
    const o = app.sandbox2Opts[tool.sb2Id]; const s = toScreen(app.mouse.x, app.mouse.y);
    g.save(); g.setLineDash([5, 4]); g.lineWidth = 1.5;
    g.strokeStyle = tool.sb2Id === 'uv' ? 'rgba(170,190,255,0.8)' : 'rgba(255,220,90,0.85)';
    g.beginPath(); g.arc(s.x, s.y, Math.max(6, o.r * zoom), 0, 7); g.stroke();
    g.setLineDash([]); g.restore();
  }
  // sampler marker (fades over ~2 s)
  if (app._sample) {
    const age = app.world.time - app._sample.t;
    if (age < 2) { const s = toScreen(app._sample.x, app._sample.y);
      g.save(); g.globalAlpha = 1 - age / 2; g.strokeStyle = '#7aa2ff'; g.lineWidth = 2;
      g.beginPath(); g.arc(s.x, s.y, 10, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(s.x - 14, s.y); g.lineTo(s.x + 14, s.y); g.moveTo(s.x, s.y - 14); g.lineTo(s.x, s.y + 14); g.stroke();
      g.restore();
    } else app._sample = null;
  }
}
