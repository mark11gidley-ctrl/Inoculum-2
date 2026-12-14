// Bootstrap: registry → world → renderer → UI → main loop.
import { app, QUALITY, SPEEDS } from './app.js';
import { buildRegistry } from './data/registry.js';
import { World } from './sim/world.js';
import { Renderer, VIEW_MODES } from './render/glcell.js';
import { Explorer3D } from './render/explorer3d.js';
import { initPalette, registerTab } from './ui/palette.js';
import { initInspector, refreshInspector } from './ui/inspector.js';
import { initGraphs, sampleGraphs } from './ui/graphs.js';
import { initNotebook, log } from './ui/notebook.js';
import { h, $, toast, openModal, closeTopModal, anyModal, fmtTime, fmtNum, slider, download, attachTip } from './ui/dom.js';
import { setAudio, click, heartbeat, crackle } from './audio.js';
import { runAccuracyChecks } from './sim/accuracy.js';
import { installModules } from './modules.js';

const reg = buildRegistry();
app.reg = reg;
if (reg.validation.length) console.warn('Registry validation:', reg.validation);
const world = new World(reg);
app.world = world;
const canvas = $('#gl'), overlay = $('#overlay');
let renderer;
try { renderer = new Renderer(canvas); } catch (e) { document.body.innerHTML = `<div style="padding:40px;font:16px sans-serif;color:#fff;background:#111;height:100%">This app needs WebGL2. ${e.message}</div>`; throw e; }
renderer.setTypes(reg.cells);
app.renderer = renderer;

// ---------------- tool handlers (modules can register more) ----------------
app.toolHandlers = {
  select: (x, y) => { const c = world.cellAt(x, y); app.selectedId = c ? c.id : null; if (c) click(1600); refreshInspector(true); app.emit('select', c); },
  cell: (x, y, e) => {
    const n = e.shiftKey ? 10 : 1;
    for (let i = 0; i < n; i++) {
      const t = reg.cell(app.tool.id), spread = n > 1 ? t.size.value * 3 + 20 : 0;
      const c = world.spawn(app.tool.id, x + (world.rng() - 0.5) * spread, y + (world.rng() - 0.5) * spread, app.tool.opts || {});
      if (!c) { toast(`Render cap reached (${world.maxCells} cells).`, 'bad'); break; }
      if (i === 0) { app.selectedId = c.id; }
    }
    click(900); log(`Added ${n} × ${reg.cell(app.tool.id).name}`, 'act'); app.emit('placed', { type: app.tool.id, n });
    refreshInspector(true);
  },
};
app.on('tool', (t) => { app.tool = t; updateToolHint(); app.emit('paletteRefresh'); });
app.setTool = (t) => app.emit('tool', t);

// ---------------- top bar ----------------
function buildTopbar() {
  const tc = $('#timeControls');
  const play = h('button', { class: 'btn', title: 'Play / pause (Space)', 'aria-label': 'Play or pause', onclick: () => togglePause() }, '⏸');
  app.ui = { play };
  tc.append(play);
  SPEEDS.forEach((s, i) => tc.append(h('button', { class: 'btn sm speed' + (s === app.speed ? ' on' : ''), 'data-s': s, title: `Speed ${s}× (key ${i + 1})`, onclick: () => setSpeed(s) }, s >= 1000 ? s / 1000 + 'k×' : s + '×')));
  const clock = h('span', { class: 'mono', id: 'clock', style: { minWidth: '92px', marginLeft: '6px', color: 'var(--muted)', fontSize: '12px' } }, '0 s');
  tc.append(clock, h('button', { class: 'btn', title: 'Clear the culture — empty the dish (X)', 'aria-label': 'Clear the culture', onclick: () => clearCulture() }, '🧹 Clear'));
  const vc = $('#viewControls');
  const modeSel = h('select', { 'aria-label': 'View mode', title: 'Microscopy view mode (M)', onchange: (e) => setMode(+e.target.value) }, ...VIEW_MODES.map((m) => h('option', { value: m.id }, m.name)));
  app.ui.modeSel = modeSel;
  attachTip(modeSel, () => VIEW_MODES[app.mode].note);
  vc.append(modeSel, h('button', { class: 'btn', title: '3D Explorer (E)', onclick: () => openExplorer() }, '🧊 3D'));
  const sc = $('#sysControls');
  const q = h('select', { 'aria-label': 'Quality', title: 'Rendering quality', onchange: (e) => setQuality(e.target.value) }, ...Object.entries(QUALITY).map(([k, v]) => h('option', { value: k, selected: k === app.quality }, v.name)));
  sc.append(q,
    h('button', { class: 'btn', title: 'Accuracy Check', onclick: () => showAccuracy() }, '✔ Accuracy'),
    h('button', { class: 'btn', title: 'Audio on/off', id: 'audioBtn', onclick: (e) => { app.audioOn = !app.audioOn; setAudio(app.audioOn); e.currentTarget.textContent = app.audioOn ? '🔊' : '🔈'; } }, '🔈'),
    h('button', { class: 'btn', title: 'Light / dark theme', onclick: () => document.body.classList.toggle('theme-light') || document.body.classList.toggle('theme-dark', !document.body.classList.contains('theme-light')) }, '🌓'),
    h('button', { class: 'btn', title: 'Photo mode (P)', onclick: () => togglePhoto() }, '📷'),
    h('button', { class: 'btn', title: 'Settings', onclick: () => showSettings() }, '⚙'),
    h('button', { class: 'btn', title: 'Help & shortcuts (H)', onclick: () => showHelp() }, '❓'));
}
function togglePause(v) { app.paused = v ?? !app.paused; app.ui.play.textContent = app.paused ? '▶' : '⏸'; }
function setSpeed(s) { app.speed = s; app.paused = false; app.ui.play.textContent = '⏸'; for (const b of document.querySelectorAll('.speed')) b.classList.toggle('on', +b.dataset.s === s); log(`Time speed ${s}×`, 'act'); }
function setMode(m) { app.mode = m; app.ui.modeSel.value = m; log(`View: ${VIEW_MODES[m].name}`, 'act'); app.emit('mode', m); }
function setQuality(q) { app.quality = q; localStorage.setItem('cs-quality', q); }
app.setQuality = setQuality;
app.setMode = setMode; app.setSpeed = setSpeed; app.togglePause = togglePause;

// ---------------- camera & input ----------------
const cam = app.cam;
function screenToWorld(sx, sy) { const r = canvas.getBoundingClientRect(); return { x: cam.x + (sx - r.left - r.width / 2) / cam.zoom, y: cam.y + (sy - r.top - r.height / 2) / cam.zoom }; }
app.screenToWorld = screenToWorld;
function zoomAt(f, sx, sy) {
  const before = screenToWorld(sx, sy);
  cam.zoom = Math.max(0.12, Math.min(600, cam.zoom * f));
  const after = screenToWorld(sx, sy);
  cam.x += before.x - after.x; cam.y += before.y - after.y;
}
app.zoomTo = (x, y, zoom) => { cam.x = x; cam.y = y; cam.zoom = zoom; };
canvas.addEventListener('wheel', (e) => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * 0.0015), e.clientX, e.clientY); }, { passive: false });
let drag = null, pointers = new Map(), pinch0 = null;
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinch0 = { d: Math.hypot(a.x - b.x, a.y - b.y), z: cam.zoom }; drag = null; return; }
  drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, button: e.button, moved: false, pan: e.button !== 0 || app.tool.kind === 'select' || e.altKey };
});
canvas.addEventListener('pointermove', (e) => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pinch0 && pointers.size === 2) { const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y); cam.zoom = Math.max(0.12, Math.min(600, pinch0.z * d / pinch0.d)); return; }
  app.mouse = screenToWorld(e.clientX, e.clientY);
  if (!drag) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (Math.abs(e.clientX - drag.sx) + Math.abs(e.clientY - drag.sy) > 4) drag.moved = true;
  if (drag.pan && drag.moved) { cam.x -= dx / cam.zoom; cam.y -= dy / cam.zoom; }
  else if (drag.moved && app.toolHandlers[app.tool.kind + 'Drag']) app.toolHandlers[app.tool.kind + 'Drag'](app.mouse.x, app.mouse.y, e);
  drag.x = e.clientX; drag.y = e.clientY;
});
canvas.addEventListener('pointerup', (e) => {
  pointers.delete(e.pointerId); if (pointers.size < 2) pinch0 = null;
  if (drag && !drag.moved && drag.button === 0) {
    const p = screenToWorld(e.clientX, e.clientY);
    const hnd = app.toolHandlers[app.tool.kind] || app.toolHandlers.select;
    hnd(p.x, p.y, e);
  }
  drag = null;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
const center = $('#center');
center.addEventListener('dragover', (e) => { e.preventDefault(); center.classList.add('drag'); });
center.addEventListener('dragleave', () => center.classList.remove('drag'));
center.addEventListener('drop', (e) => {
  e.preventDefault(); center.classList.remove('drag');
  try {
    const d = JSON.parse(e.dataTransfer.getData('text/plain'));
    const p = screenToWorld(e.clientX, e.clientY);
    const prev = app.tool; app.tool = d;
    (app.toolHandlers[d.kind] || app.toolHandlers.select)(p.x, p.y, e);
    app.tool = prev.kind === 'select' ? d : prev; app.emit('paletteRefresh'); updateToolHint();
  } catch (err) { console.warn('drop ignored', err); }
});
function updateToolHint() {
  const el = $('#toolHint'); const t = app.tool;
  const txt = app.toolHint ? app.toolHint(t) : null;
  if (t.kind === 'select') { el.style.display = 'none'; return; }
  el.style.display = 'block';
  el.innerHTML = txt || (t.kind === 'cell' ? `Placing <b>${reg.cell(t.id).name}</b>: click to add, Shift+click adds 10. <span class="kbd">Esc</span> to stop.` : `Tool: <b>${t.kind}</b>. <span class="kbd">Esc</span> to stop.`);
}
app.updateToolHint = updateToolHint;
app.on('focusSelected', () => { const c = app.selected(); if (c) { cam.x = c.x; cam.y = c.y; cam.zoom = Math.min(400, 600 / (c.r * 2.5)); } });

// ---------------- keyboard ----------------
window.addEventListener('keydown', (e) => {
  if (e.target.matches('input, textarea, select')) return;
  const k = e.key;
  if (k === ' ') { e.preventDefault(); togglePause(); }
  else if (k >= '1' && k <= '5') setSpeed(SPEEDS[+k - 1]);
  else if (k === 'Escape') { if (document.body.classList.contains('photo')) togglePhoto(false); else if (explorer && explorer.active) closeExplorer(); else if (!closeTopModal()) { app.setTool({ kind: 'select' }); app.selectedId = null; refreshInspector(true); } }
  else if (k === 'm' || k === 'M') setMode((app.mode + (e.shiftKey ? VIEW_MODES.length - 1 : 1)) % VIEW_MODES.length);
  else if (k === 'p' || k === 'P') togglePhoto();
  else if (k === 'e' || k === 'E') explorer && explorer.active ? closeExplorer() : openExplorer();
  else if (k === 'h' || k === 'H' || k === '?') showHelp();
  else if (k === 'f' || k === 'F') app.emit('focusSelected');
  else if (k === 'x' || k === 'X') clearCulture();
  else if (k === '+' || k === '=') zoomAt(1.25, innerWidth / 2, innerHeight / 2);
  else if (k === '-' || k === '_') zoomAt(0.8, innerWidth / 2, innerHeight / 2);
  else if (k === 'Delete' || k === 'Backspace') { const c = app.selected(); if (c) { world.remove(c); app.selectedId = null; refreshInspector(true); } }
  else if (k === 'Home' || k === '0') { cam.x = world.size / 2; cam.y = world.size / 2; cam.zoom = Math.min(center.clientWidth, center.clientHeight) / world.size * 0.95; }
  else if (app.keyHandlers && app.keyHandlers[k]) app.keyHandlers[k](e);
});

// ---------------- overlay (scale bar, labels) ----------------
const og = overlay.getContext('2d');
function niceLen(px) { const target = 130 / cam.zoom; const p = Math.pow(10, Math.floor(Math.log10(target))); for (const m of [5, 2, 1]) if (m * p <= target) return m * p; return p; }
function drawOverlay() {
  const dpr = devicePixelRatio || 1, W = overlay.clientWidth, H = overlay.clientHeight;
  if (overlay.width !== W * dpr || overlay.height !== H * dpr) { overlay.width = W * dpr; overlay.height = H * dpr; }
  og.setTransform(dpr, 0, 0, dpr, 0, 0); og.clearRect(0, 0, W, H);
  if (document.body.classList.contains('photo') && !app.photo.showScale) return;
  const light = app.mode !== 0 && app.mode !== 3 && app.mode !== 5;
  const fg = light ? 'rgba(10,20,30,0.9)' : 'rgba(230,240,255,0.92)';
  // scale bar
  const L = niceLen(), px = L * cam.zoom;
  og.fillStyle = fg; og.fillRect(W - px - 20, H - 26, px, 4);
  og.font = '12px Consolas, monospace'; og.textAlign = 'center';
  const lbl = L >= 1000 ? L / 1000 + ' mm' : L >= 1 ? L + ' µm' : L * 1000 + ' nm';
  og.fillText(lbl, W - px / 2 - 20, H - 32);
  og.textAlign = 'left';
  // tool preview
  if (app.overlayHooks) for (const fn of app.overlayHooks) fn(og, (x, y) => ({ x: (x - cam.x) * cam.zoom + W / 2, y: (y - cam.y) * cam.zoom + H / 2 }), cam, fg);
  // selected label
  const c = app.selected();
  if (c) {
    const sx = (c.x - cam.x) * cam.zoom + W / 2, sy = (c.y - cam.y) * cam.zoom + H / 2;
    const t = world.typeOf(c);
    og.fillStyle = fg; og.font = '12px Segoe UI, sans-serif';
    og.fillText(`${t.name}${c.alive ? '' : ' (dead)'}`, sx + c.r * cam.zoom * 1.2 + 6, sy - 4);
    og.fillStyle = light ? 'rgba(10,20,30,0.6)' : 'rgba(180,200,220,0.8)';
    if (c.alive && t.kingdomName !== 'virus') og.fillText(`Vm ${c.vm.toFixed(0)} mV · ATP ${(c.atp * (t.phys.atp?.value || 3)).toFixed(1)} mM`, sx + c.r * cam.zoom * 1.2 + 6, sy + 12);
  }
  // cursor readout
  if (app.mouse) {
    og.fillStyle = light ? 'rgba(10,20,30,0.65)' : 'rgba(200,215,230,0.7)'; og.font = '11px Consolas, monospace';
    let s = `x ${app.mouse.x.toFixed(0)} µm  y ${app.mouse.y.toFixed(0)} µm  zoom ${cam.zoom >= 1 ? cam.zoom.toFixed(1) : cam.zoom.toFixed(2)} px/µm`;
    if (app.heatChem) { const v = world.env.sample(app.heatChem, app.mouse.x, app.mouse.y); s += `  [${reg.chem(app.heatChem)?.name}] ${v > 0 ? fmtNum(v * 1e6) + ' µM' : '0'}`; }
    og.fillText(s, 10, H - 10);
  }
  if (world.capHit) { og.fillStyle = '#fc6d7c'; og.font = '12px Segoe UI'; og.fillText(`Render cap ${world.maxCells} cells reached`, 10, H - 26); }
}

// ---------------- stains → renderer ----------------
function stainFn(c) {
  const st = c.stains; let any = false;
  for (const k in st) { any = true; break; }
  if (!any && !c.gfp) return null;
  const out = { r: 1, g: 1, b: 1, comp: 0, amt: 0, dapi: 0, mito: 0, gfp: c.gfp || 0, pi: 0 };
  for (const id in st) {
    const ch = reg.chem(id); const si = ch && ch.stainInfo; if (!si) continue;
    const a = st[id];
    if (si.channel) out[si.channel] = Math.max(out[si.channel], a);
    if (si.color && a > out.amt) { out.r = si.color[0]; out.g = si.color[1]; out.b = si.color[2]; out.comp = si.comp || 0; out.amt = a; }
  }
  return out;
}

// ---------------- 3D explorer ----------------
let explorer = null;
function openExplorer(typeId) {
  const sel = app.selected();
  const id = typeId || (sel && sel.type) || 'hepatocyte';
  let box = $('#explorer');
  if (!box) {
    box = h('div', { id: 'explorer' }, h('canvas'));
    center.append(box);
    explorer = new Explorer3D(box);
    const legend = h('div', { class: 'legend glass' });
    const cutToggle = h('button', { class: 'btn', onclick: (e) => { explorer.cut = explorer.cut > 1 ? -0.1 : 5; e.currentTarget.classList.toggle('on', explorer.cut < 1); cutSlider.querySelector('input').value = explorer.cut > 1 ? '1.2' : explorer.cut; }, title: 'Toggle cutaway' }, '✂ Cutaway');
    const cutSlider = slider('Cut depth', -1, 1.2, 0.02, 1.2, (v) => { explorer.cut = v >= 1.15 ? 5 : v; cutToggle.classList.toggle('on', explorer.cut < 1); });
    const ui = h('div', { class: 'ui' },
      cutToggle,
      cutSlider,
      h('button', { class: 'btn', onclick: (e) => { explorer.em ^= 1; e.currentTarget.classList.toggle('on', !!explorer.em); }, title: 'Electron microscope style' }, '⚫ EM style'),
      h('button', { class: 'btn', onclick: (e) => { explorer.spin ^= 1; e.currentTarget.classList.toggle('on', !!explorer.spin); }, title: 'Auto-rotate' }, '🔄 Spin'),
      h('select', { onchange: (e) => (explorer.hl = +e.target.value), title: 'Highlight organelle' }, ...[['0', 'Highlight…'], ['2', 'Nucleus'], ['4', 'Mitochondria'], ['5', 'ER'], ['6', 'Golgi'], ['7', 'Vesicles'], ['8', 'Chloroplasts'], ['11', 'Microtubules']].map(([v, n]) => h('option', { value: v }, n))),
      h('select', { title: 'Render quality', onchange: (e) => (explorer.quality = +e.target.value) }, ...[['0', 'Draft (fast)'], ['1', 'High'], ['2', 'Ultra']].map(([v, n]) => h('option', { value: v, selected: v === '1' }, n))),
      h('button', { class: 'btn', onclick: closeExplorer }, '✕ Close 3D'));
    box.append(legend, ui);
    box.legendEl = legend;
  }
  explorer.setType(reg.cell(id));
  box.legendEl.innerHTML = `<b>${reg.cell(id).name}</b> — 3D Explorer<br><span style="color:var(--muted)">Schematic cutaway; organelle counts reduced for clarity (Simplified). Drag to orbit, scroll to zoom.</span><ul style="margin:6px 0 0 16px;padding:0">${explorer.legend().map((x) => `<li>${x}</li>`).join('')}</ul>`;
  explorer.cut = 5; explorer.active = true; box.classList.add('show');
  log(`3D Explorer: ${reg.cell(id).name}`, 'act');
}
function closeExplorer() { if (explorer) { explorer.active = false; $('#explorer').classList.remove('show'); } }
app.on('explore3d', (id) => openExplorer(id));
app.openExplorer = openExplorer;

// ---------------- photo mode ----------------
let photoPanel = null;
function togglePhoto(v) {
  const on = v ?? !document.body.classList.contains('photo');
  document.body.classList.toggle('photo', on);
  if (on && !photoPanel) {
    const P = app.photo;
    photoPanel = h('div', { id: 'photoPanel', class: 'glass' }, h('b', {}, '📷 Photo mode'),
      slider('Exposure', 0.3, 2.5, 0.05, P.exposure, (v) => (P.exposure = v)),
      slider('Focus plane (µm)', -10, 10, 0.5, app.focus, (v) => (app.focus = v)),
      slider('Depth of field', 0, 3, 0.05, app.dof, (v) => (app.dof = v)),
      slider('Vignette', 0, 1.5, 0.05, P.vign, (v) => (P.vign = v)),
      slider('Film grain', 0, 0.12, 0.005, P.grain, (v) => (P.grain = v)),
      slider('Warmth', -0.3, 0.3, 0.01, 0, (v) => (P.tint = [1 + v, 1, 1 - v])),
      h('label', { class: 'row' }, h('input', { type: 'checkbox', onchange: (e) => (P.showScale = e.target.checked) }), 'Show scale bar'),
      h('div', { class: 'row', style: { marginTop: '6px' } },
        h('button', { class: 'btn primary', onclick: () => exportScreenshot(2) }, 'Export 2×'),
        h('button', { class: 'btn', onclick: () => exportScreenshot(3) }, '3×'),
        h('button', { class: 'btn', onclick: () => togglePhoto(false) }, 'Exit')),
      h('div', { class: 'insp-sub' }, 'Drag to frame, scroll to zoom, M to change view mode.'));
    document.body.append(photoPanel);
  }
  setTimeout(() => renderer.resize(QUALITY[app.quality].scale), 30);
}
function exportScreenshot(mult) {
  const q = QUALITY[app.quality];
  const prev = renderer.scale;
  renderer.resize(Math.min(4, q.scale * mult));
  renderFrame(performance.now() / 1000, Math.min(4, q.scale * mult));
  canvas.toBlob((b) => { download(`cell-sandbox-${Date.now()}.png`, b); toast('Screenshot saved', 'good'); }, 'image/png');
  renderer.resize(prev);
}
app.exportScreenshot = exportScreenshot;

// ---------------- settings & help ----------------
function showSettings() {
  const body = h('div', { class: 'cols' },
    h('div', { class: 'card' }, h('h3', {}, 'Display'),
      h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: app.colorBlind, onchange: (e) => { app.colorBlind = e.target.checked; } }), 'Colour-blind-safe palettes (graphs, fluorescence, heatmap uses viridis)'),
      h('div', { class: 'row' }, 'Text size ', ...['Normal', 'Large', 'Extra large'].map((n, i) => h('button', { class: 'btn sm', onclick: () => { document.body.classList.toggle('large-text', i === 1); document.body.classList.toggle('xlarge-text', i === 2); } }, n))),
      h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: app.heatOn, onchange: (e) => (app.heatOn = e.target.checked) }), 'Show concentration heatmap'),
      slider('Cell detail', 0, 1, 0.05, app.detailOverride ?? QUALITY[app.quality].detail, (v) => (app.detailOverride = v))),
    h('div', { class: 'card' }, h('h3', {}, 'Simulation'),
      h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: app.unlockAll, onchange: (e) => { app.unlockAll = e.target.checked; app.emit('paletteRefresh'); } }), 'Sandbox: unlock all'),
      slider('Max cells (render cap)', 500, 8000, 100, world.maxCells, (v) => (world.maxCells = v)),
      slider('Mutation accelerator ×', 1, 1e5, 1, world.mutationBoost, (v) => (world.mutationBoost = v), (v) => (v === 1 ? 'real (×1)' : '×' + v)),
      h('div', { class: 'insp-sub' }, 'Mutation accelerator is a labelled teaching shortcut: real per-division resistance mutation rates are 10⁻¹⁰–10⁻⁷, so resistance is rarely seen in a few thousand cells.'),
      h('label', { class: 'row' }, h('input', { type: 'checkbox', checked: world.visualSlow, onchange: (e) => (world.visualSlow = e.target.checked) }), 'Slow-motion action potentials (glow lasts long enough to see)')));
  openModal('Settings', body);
}
function showHelp() {
  const keys = [['Space', 'Play / pause'], ['1–5', 'Speed 1× … 10,000×'], ['M / Shift+M', 'Next / previous view mode'], ['E', '3D Explorer'], ['P', 'Photo mode'], ['F', 'Focus selected cell'], ['0 / Home', 'Fit dish'], ['+ / −', 'Zoom'], ['Del', 'Remove selected cell'], ['Esc', 'Close / deselect / stop tool'], ['H', 'This help'], ['Shift+click', 'Place 10 cells'], ['Right-drag / Alt-drag', 'Pan while a tool is active']];
  const body = h('div', { class: 'cols' },
    h('div', { class: 'card' }, h('h3', {}, 'Keyboard shortcuts'), h('table', { class: 't' }, ...keys.map(([k, v]) => h('tr', {}, h('td', {}, h('span', { class: 'kbd' }, k)), h('td', {}, v))))),
    h('div', { class: 'card' }, h('h3', {}, 'How to use'),
      h('p', {}, 'Pick an item in the palette (left). Cells: click or drag into the dish. Chemicals and medicines: choose a delivery mode (eyedropper, pipette, flood, gradient) then click. Click a cell to inspect its real physiology on the right; every ℹ shows value, range and source.'),
      h('p', {}, 'Change time speed (top), view modes (brightfield, phase, darkfield, DIC, fluorescence, H&E, Gram, EM, cinematic), and open workbenches from the Tools tab.'),
      h('p', {}, 'Everything is a simulation for learning, not medical advice. Labels “Simplified” and “Uncertain” mark where models or data are approximate.')));
  openModal('Help', body);
}
function showAccuracy() {
  const res = runAccuracyChecks(reg);
  const pass = res.filter((r) => r.pass).length;
  const body = h('div', {}, h('p', {}, `${pass} / ${res.length} checks pass. Each compares simulator output with a known real value.`),
    h('table', { class: 't' }, h('tr', {}, h('th', {}, 'Check'), h('th', {}, 'Expected (real)'), h('th', {}, 'Simulated'), h('th', {}, 'Result')),
      ...res.map((r) => h('tr', {}, h('td', {}, r.name), h('td', {}, r.expected), h('td', { class: 'mono' }, r.got), h('td', { class: r.pass ? 'pass' : 'fail' }, r.pass ? 'PASS' : 'FAIL')))));
  openModal('✔ Accuracy Check', body, { actions: [h('button', { class: 'btn sm', onclick: () => download('accuracy-check.csv', 'check,expected,simulated,result\n' + res.map((r) => `"${r.name}","${r.expected}","${r.got}",${r.pass ? 'PASS' : 'FAIL'}`).join('\n'), 'text/csv') }, 'CSV')] });
  log(`Accuracy Check: ${pass}/${res.length} passed`, pass === res.length ? 'good' : 'bad');
  app.emit('accuracyRun', { pass, total: res.length });
}
app.showAccuracy = showAccuracy;

// ---------------- world events → notebook / audio ----------------
let deathLogN = 0;
world.on('death', ({ cell, mode, why }) => { if (deathLogN++ < 300 || cell.id === app.selectedId) log(`${reg.cell(cell.type).name} #${cell.id} died (${mode}): ${why}`, 'bad'); app.emit('death', { cell, mode, why }); });
world.on('mutation', ({ cell, cls }) => { log(`Mutation! ${reg.cell(cell.type).name} #${cell.id} became resistant (${cls})`, 'bad'); app.emit('mutation', { cell, cls }); });
world.onSpike = () => { world.spikes++; crackle(); };
world.onBeat = () => { world.beats++; heartbeat(); };

// Empties the dish: cells, chemicals, diseases, drugs, flow and injuries all go.
// The medium, temperature and view are left exactly as you set them.
function clearCulture() {
  const n = world.cells.length;
  world.clear();
  world.env.clearChem();
  world.env.resetO2();
  world.flow = null;
  app.disease?.clear?.();
  app.pharmacy?.active?.clear?.();
  app.selectedId = null;
  refreshInspector(true);
  app.emit('paletteRefresh');
  log(n ? `Culture cleared — ${n} cell${n === 1 ? '' : 's'} removed` : 'Culture already empty', 'act');
  toast(n ? `Cleared ${n} cells and every added chemical` : 'The dish was already empty');
}
app.clearCulture = clearCulture;

// ---------------- default scene ----------------
function defaultScene() {
  world.clear(); world.env.setMedium('culture');
  const S = world.size, r = world.rng;
  const put = (id, n, cx, cy, spread) => { for (let i = 0; i < n; i++) world.spawn(id, cx + (r() - 0.5) * spread, cy + (r() - 0.5) * spread); };
  put('rbc', 60, S * 0.3, S * 0.35, 260); put('neutrophil', 6, S * 0.3, S * 0.35, 260); put('bcell', 5, S * 0.33, S * 0.4, 200); put('cd4', 5, S * 0.28, S * 0.3, 200); put('platelet', 25, S * 0.3, S * 0.35, 260);
  put('monocyte', 2, S * 0.35, S * 0.3, 150); put('eosinophil', 2, S * 0.25, S * 0.4, 150);
  world.spawn('motorNeuron', S * 0.65, S * 0.35); world.spawn('astrocyte', S * 0.75, S * 0.45); world.spawn('microglia', S * 0.6, S * 0.48);
  put('fibroblast', 6, S * 0.65, S * 0.7, 300); world.spawn('macrophage', S * 0.45, S * 0.65); put('hepatocyte', 5, S * 0.3, S * 0.72, 140); world.spawn('adipocyte', S * 0.47, S * 0.82);
  put('keratinocyte', 6, S * 0.8, S * 0.75, 120); world.spawn('cardiomyocyte', S * 0.85, S * 0.25); world.spawn('sperm', S * 0.5, S * 0.5); world.spawn('egg', S * 0.52, S * 0.47);
  cam.x = S * 0.45; cam.y = S * 0.5; cam.zoom = Math.min(center.clientWidth, center.clientHeight) / S * 1.1;
}
app.defaultScene = defaultScene;
app.refreshInspector = refreshInspector;

// ---------------- main loop ----------------
let last = performance.now(), fpsAcc = 0, fpsN = 0, fpsT = 0;
function renderFrame(time, scaleOverride) {
  const q = QUALITY[app.quality];
  renderer.render({
    cam: { x: cam.x, y: cam.y, zoom: cam.zoom }, mode: app.mode, time, cells: world.cells, selectedId: app.selectedId, stainFn,
    particles: world.particles, heatOn: app.heatOn && !!app.heatChem, dish: world.size, focus: app.focus, dof: app.dof,
    detail: app.detailOverride ?? q.detail, bloom: q.bloom, flow: world.flow, cb: app.colorBlind, scale: scaleOverride || q.scale,
    exposure: app.photo.exposure, vign: app.photo.vign, grain: document.body.classList.contains('photo') ? app.photo.grain : 0.012, tint: app.photo.tint,
  });
}
let heatFrame = 0;
function frame(now) {
  const realDt = Math.min(0.1, (now - last) / 1000); last = now;
  const simDt = app.paused ? 0 : realDt * app.speed;
  try {
    if (simDt > 0) {
      world.env.step(simDt);
      const n = Math.min(6, Math.max(1, Math.ceil(simDt / 0.5)));
      for (let i = 0; i < n; i++) world.step(simDt / n, true);
      app.emit('tick', simDt);
    }
    world.updateParticles(realDt);
    if (app.heatChem && ++heatFrame % 6 === 0) renderer.setHeat(world.env.heatBytes(app.heatChem), world.env.n);
    renderFrame(now / 1000);
    if (explorer && explorer.active) explorer.render(now / 1000);
    drawOverlay();
    sampleGraphs(now);
    refreshInspector();
    $('#clock').textContent = fmtTime(world.time);
  } catch (err) { console.error(err); app.paused = true; app.ui.play.textContent = '▶'; toast('Simulation error: ' + err.message, 'bad'); }
  fpsAcc += realDt; fpsN++;
  if (now - fpsT > 500) { $('#fps').textContent = `${Math.round(fpsN / fpsAcc)} fps · ${renderer.stats.instances}`; fpsT = now; fpsAcc = 0; fpsN = 0; }
  requestAnimationFrame(frame);
}

// ---------------- start ----------------
app.quality = localStorage.getItem('cs-quality') || 'medium';
buildTopbar();
initPalette();
initInspector();
initGraphs();
initNotebook();
installModules(app, { registerTab });
defaultScene();
renderer.resize(QUALITY[app.quality].scale);
window.addEventListener('resize', () => renderer.resize(QUALITY[app.quality].scale));
app.emit('ready');
requestAnimationFrame(frame);
window.__app = app; // for debugging & automated tests
