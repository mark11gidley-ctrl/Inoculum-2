// Live graphs: populations, live vs dead, membrane potential, ATP, environment, drug levels, growth (log).
import { app } from '../app.js';
import { h, download, fmtNum, fmtTime } from './dom.js';

const MAX = 720;
const PALETTE = ['#4fd1c5', '#f6ad55', '#7aa2ff', '#fc6d7c', '#68d391', '#d6bcfa', '#f6e05e', '#90cdf4', '#feb2b2', '#9ae6b4'];
const CB_PALETTE = ['#0072B2', '#E69F00', '#56B4E9', '#D55E00', '#009E73', '#CC79A7', '#F0E442', '#999999', '#000000', '#44AA99'];
const VIEWS = {
  pop: { name: 'Populations (live)', unit: 'cells' },
  livedead: { name: 'Live vs dead', unit: 'cells' },
  vm: { name: 'Membrane potential (selected)', unit: 'mV' },
  atp: { name: 'ATP & health (selected)', unit: 'mM / %' },
  env: { name: 'pH, glucose, O₂, osmolarity', unit: 'mixed' },
  ions: { name: 'Intracellular ions (selected)', unit: 'mM' },
  drugs: { name: 'Drug / chemical levels', unit: 'µM (mean)' },
  growth: { name: 'Growth curve (log₁₀ cells)', unit: 'log₁₀', log: true },
};
let view = 'pop', logScale = false, cv, samples = [], lastSample = 0, selectEl;

export function initGraphs() {
  const root = document.getElementById('graphs');
  selectEl = h('select', { 'aria-label': 'Graph', onchange: (e) => { view = e.target.value; draw(); } }, ...Object.entries(VIEWS).map(([k, v]) => h('option', { value: k }, v.name)));
  cv = h('canvas', { width: 600, height: 300, 'aria-label': 'Live graph' });
  root.append(h('div', { class: 'row', style: { marginBottom: '6px' } }, selectEl,
    h('button', { class: 'btn sm', title: 'Toggle log scale', onclick: (e) => { logScale = !logScale; e.currentTarget.classList.toggle('on', logScale); draw(); } }, 'log'),
    h('button', { class: 'btn sm', title: 'Export CSV', onclick: exportCSV }, 'CSV'),
    h('button', { class: 'btn sm', title: 'Export PNG', onclick: () => cv.toBlob((b) => download(`graph-${view}.png`, b)) }, 'PNG'),
    h('button', { class: 'btn sm', title: 'Clear history', onclick: () => { samples = []; draw(); } }, '⟲')), cv);
  new ResizeObserver(() => { cv.width = cv.clientWidth * devicePixelRatio; cv.height = cv.clientHeight * devicePixelRatio; draw(); }).observe(cv);
}
export function setGraphView(v) { view = v; if (selectEl) selectEl.value = v; draw(); }

export function sampleGraphs(realNow) {
  if (realNow - lastSample < 250) return;
  lastSample = realNow;
  const w = app.world, e = w.env, { live, dead } = w.counts();
  const c = app.selected();
  const chems = {};
  for (const id of e.grids.keys()) chems[id] = e.mean(id) * 1e6;
  samples.push({
    t: w.time, live, dead, nLive: Object.values(live).reduce((a, b) => a + b, 0), nDead: Object.values(dead).reduce((a, b) => a + b, 0),
    vm: c && c.alive ? c.vm : null, atp: c ? c.atp * (w.typeOf(c).phys.atp?.value || 3) : null, health: c ? Math.max(0, c.health) * 100 : null,
    pH: e.pH, glucose: e.glucose, o2: e.o2, osm: e.osm, chems,
    nai: c && c.alive ? c.nai : null, ki: c && c.alive ? c.ki : null, cli: c && c.alive ? c.cli : null, cai: c && c.alive ? (c.cai ?? null) : null, vol: c ? c.vol * 100 : null,
  });
  if (samples.length > MAX) samples.shift();
  draw();
}

function seriesFor() {
  const S = [];
  const add = (name, fn) => S.push({ name, pts: samples.map((s) => [s.t, fn(s)]).filter((p) => p[1] !== null && p[1] !== undefined && !Number.isNaN(p[1])) });
  if (view === 'pop' || view === 'growth') {
    const types = new Set(); for (const s of samples) for (const k in s.live) types.add(k);
    const top = [...types].sort((a, b) => (samples.at(-1)?.live[b] || 0) - (samples.at(-1)?.live[a] || 0)).slice(0, 8);
    for (const k of top) add(app.reg.cell(k)?.name || k, (s) => (view === 'growth' ? (s.live[k] ? Math.log10(s.live[k]) : null) : s.live[k] || 0));
  } else if (view === 'livedead') { add('Live', (s) => s.nLive); add('Dead', (s) => s.nDead); }
  else if (view === 'vm') add('Vm (mV)', (s) => s.vm);
  else if (view === 'atp') { add('ATP (mM)', (s) => s.atp); add('Health (%/10)', (s) => (s.health === null ? null : s.health / 10)); }
  else if (view === 'env') { add('pH', (s) => s.pH); add('Glucose (mM)', (s) => s.glucose); add('O₂ (mmHg/10)', (s) => s.o2 / 10); add('Osm (mOsm/100)', (s) => s.osm / 100); }
  else if (view === 'ions') { add('Na⁺ in (mM)', (s) => s.nai); add('K⁺ in (mM)', (s) => s.ki); add('Cl⁻ in (mM)', (s) => s.cli); add('Volume (% of normal)', (s) => s.vol); }
  else if (view === 'drugs') { const ids = new Set(); for (const s of samples) for (const k in s.chems) ids.add(k); for (const k of ids) add(app.reg.chem(k)?.name || k, (s) => s.chems[k] ?? 0); }
  return S;
}

export function drawChart(canvas, series, { log = false, xLabel = 'time', yLabel = '', xFmt = fmtTime, title = '', colors } = {}) {
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height, dpr = devicePixelRatio || 1;
  g.clearRect(0, 0, W, H);
  const light = document.body.classList.contains('theme-light');
  const fg = light ? '#334' : '#9fb3c8', grid = light ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.07)';
  const pal = colors || (app.colorBlind ? CB_PALETTE : PALETTE);
  const padL = 46 * dpr, padB = 22 * dpr, padT = (title ? 18 : 8) * dpr, padR = 8 * dpr;
  let xs = [], ys = [];
  for (const s of series) for (const [x, y] of s.pts) { xs.push(x); ys.push(log ? Math.log10(Math.max(y, 1e-6)) : y); }
  g.font = `${10 * dpr}px Consolas, monospace`; g.fillStyle = fg;
  if (title) g.fillText(title, padL, 12 * dpr);
  if (!xs.length) { g.fillText('No data yet — run the simulation', padL, H / 2); return; }
  let x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  if (x1 - x0 < 1e-9) x1 = x0 + 1;
  if (y1 - y0 < 1e-9) { y0 -= 1; y1 += 1; }
  const pad = (y1 - y0) * 0.08; y0 -= pad; y1 += pad;
  const X = (x) => padL + ((x - x0) / (x1 - x0)) * (W - padL - padR);
  const Y = (y) => H - padB - ((y - y0) / (y1 - y0)) * (H - padB - padT);
  g.strokeStyle = grid; g.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const yy = y0 + ((y1 - y0) * i) / 4; g.beginPath(); g.moveTo(padL, Y(yy)); g.lineTo(W - padR, Y(yy)); g.stroke();
    g.fillText(log ? '1e' + yy.toFixed(1) : fmtNum(yy), 2, Y(yy) + 3 * dpr);
  }
  g.fillText(xFmt(x0), padL, H - 6 * dpr); const lbl = xFmt(x1); g.fillText(lbl, W - padR - g.measureText(lbl).width, H - 6 * dpr);
  if (yLabel) g.fillText(yLabel, padL + 4, padT + 10 * dpr);
  series.forEach((s, i) => {
    g.strokeStyle = pal[i % pal.length]; g.lineWidth = 1.6 * dpr; g.beginPath();
    s.pts.forEach(([x, y], j) => { const yy = Y(log ? Math.log10(Math.max(y, 1e-6)) : y); j ? g.lineTo(X(x), yy) : g.moveTo(X(x), yy); });
    g.stroke();
    g.fillStyle = pal[i % pal.length];
    g.fillText('■ ' + s.name.slice(0, 26), padL + 6 * dpr + (i % 2) * (W - padL) * 0.5, padT + 12 * dpr + Math.floor(i / 2) * 12 * dpr);
  });
}

function draw() { if (cv) drawChart(cv, seriesFor(), { log: logScale && view !== 'growth', yLabel: VIEWS[view].unit }); }

function exportCSV() {
  const S = seriesFor();
  const times = [...new Set(S.flatMap((s) => s.pts.map((p) => p[0])))].sort((a, b) => a - b);
  const rows = [['time_s', ...S.map((s) => s.name)].join(',')];
  for (const t of times) rows.push([t.toFixed(3), ...S.map((s) => { const p = s.pts.find((q) => q[0] === t); return p ? p[1] : ''; })].join(','));
  download(`graph-${view}.csv`, rows.join('\n'), 'text/csv');
}
export function graphSamples() { return samples; }
