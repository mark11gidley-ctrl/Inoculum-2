// Presets, save/load of scenes, accessibility options and the accuracy-check panel.
import { h, esc, openModal, slider, toast, download } from './dom.js';
import { log } from './notebook.js';
import { setGraphView } from './graphs.js';
import { SCENARIOS } from '../data/extra.js';
import { runAccuracyChecks } from '../sim/accuracy.js';

export function installScenes(app, api) {
  app.tools.push({ id: 'presets', name: 'Presets', sub: '14 ready-made scenes', cat: 'Workbenches', glyph: '🎬', color: '#63b3ed', activate: () => presets(app), info: () => presets(app) });
  app.tools.push({ id: 'accuracy', name: 'Accuracy check', sub: 'Run every comparison with real data', cat: 'Workbenches', glyph: '✅', color: '#68d391', activate: () => accuracyPanel(app), info: () => accuracyPanel(app) });
  app.tools.push({ id: 'access', name: 'Accessibility & quality', sub: 'Colour-blind palette, text size, quality', cat: 'Workbenches', glyph: '♿', color: '#63b3ed', activate: () => accessPanel(app), info: () => accessPanel(app) });
  app.loadScenario = (id) => loadScenario(app, SCENARIOS.find((s) => s.id === id));
  app.saveScene = () => saveScene(app);
  app.loadSceneFile = () => loadSceneFile(app);
  app.keyHandlers = app.keyHandlers || {};
  app.keyHandlers.r = () => presets(app); // p is photo mode
  app.keyHandlers.a = () => accuracyPanel(app);
}

function loadScenario(app, s) {
  if (!s) return;
  const w = app.world;
  app.disease?.clear();
  w.env.clearChem();
  s.setup(w);
  if (s.view.mode !== undefined) app.mode = s.view.mode;
  app.zoomTo(w.size / 2, w.size / 2, s.view.zoom || 0.5);
  if (s.view.graph) setGraphView(s.view.graph);
  log(`Preset: ${s.name} — ${s.watch}`, 'act');
  toast(s.name);
}

function presets(app) {
  const body = h('div', { class: 'cols' });
  const left = h('div', { class: 'card' }), right = h('div', { class: 'card' });
  const show = (s) => {
    right.innerHTML = '';
    right.append(h('h3', {}, s.name), h('p', {}, s.about), h('h4', {}, 'What to look for'), h('p', {}, s.watch),
      h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => loadScenario(app, s) }, 'Load this scene')));
  };
  left.append(h('h4', {}, 'Scenes'), ...SCENARIOS.map((s) => h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => show(s) }, s.name))));
  body.append(left, right);
  const actions = [
    h('button', { class: 'btn sm', onclick: () => saveScene(app) }, '💾 Save scene'),
    h('button', { class: 'btn sm', onclick: () => loadSceneFile(app) }, '📂 Load scene'),
  ];
  show(SCENARIOS[0]);
  openModal('🎬 Presets and scenes', body, { wide: true, actions });
}

// ---------------- save / load ----------------
function saveScene(app) {
  const w = app.world;
  const scene = {
    format: 'cell-sandbox-scene', version: 1, savedAt: new Date().toISOString(),
    cam: { ...app.cam }, mode: app.mode, speed: app.speed,
    world: w.serialize(),
    diseases: app.disease ? app.disease.serialize() : [],
    drugs: app.pharmacy ? [...app.pharmacy.active.entries()].map(([id, a]) => ({ id, doses: a.doses })) : [],
    progress: app.progress ? app.progress.state : null,
  };
  download(`scene-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-')}.json`, JSON.stringify(scene, null, 1), 'application/json');
  log('Scene saved to JSON (cells, environment, diseases, drugs and progress)', 'act');
  toast('Scene saved');
}

function loadSceneFile(app) {
  const inp = h('input', { type: 'file', accept: '.json,application/json' });
  inp.addEventListener('change', async () => {
    const f = inp.files[0]; if (!f) return;
    try {
      const s = JSON.parse(await f.text());
      if (s.format !== 'cell-sandbox-scene') throw new Error('not a Cell Sandbox scene file');
      applyScene(app, s);
      toast('Scene loaded');
    } catch (e) { toast('Could not load: ' + e.message, 'bad'); }
  });
  inp.click();
}

export function applyScene(app, s) {
  const w = app.world;
  app.disease?.clear();
  w.load(s.world);
  if (s.diseases?.length && app.disease) app.disease.load(s.diseases);
  if (s.drugs?.length && app.pharmacy) {
    app.pharmacy.active.clear();
    for (const d of s.drugs) { const med = app.reg.med(d.id); if (med) app.pharmacy.active.set(d.id, { med, doses: d.doses }); }
  }
  if (s.cam) { app.cam.x = s.cam.x; app.cam.y = s.cam.y; app.cam.zoom = s.cam.zoom; }
  if (s.mode !== undefined) app.mode = s.mode;
  log(`Scene loaded: ${w.cells.length} cells, saved ${s.savedAt?.slice(0, 16).replace('T', ' ')}`, 'act');
}

// ---------------- accuracy panel ----------------
export function accuracyPanel(app) {
  const body = h('div', {});
  const out = h('div', {});
  const run = () => {
    out.innerHTML = '<p class="muted">Running every check against the published values…</p>';
    setTimeout(() => {
      const results = runAccuracyChecks(app.reg);
      const passed = results.filter((c) => c.pass).length, total = results.length, failed = total - passed;
      app.progress?.award('accuracy');
      const rows = results.map((c) => [c.pass ? '✔' : '✘', c.name, c.expected, c.got]);
      out.innerHTML = '';
      out.append(h('div', { class: 'card ' + (failed ? 'fail' : 'pass') },
        h('b', {}, `${passed} of ${total} checks passed`),
        h('p', { class: 'muted' }, failed ? 'Failures are listed below with what the simulation produced.' : 'Every model output matches the published value or range it is compared against.')),
        h('table', { class: 't' }, h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'Check'), h('th', {}, 'Expected'), h('th', {}, 'Simulated'))),
          h('tbody', {}, ...rows.map((x) => h('tr', { class: x[0] === '✘' ? 'diff' : '' }, ...x.map((v) => h('td', {}, v)))))));
      log(`Accuracy check: ${passed}/${total} passed`, failed ? 'bad' : 'good');
    }, 30);
  };
  body.append(h('p', {}, 'Each check runs the simulation and compares the result with a measured value from the literature. The sources are listed on every item card.'), out);
  run();
  openModal('✅ Accuracy check', body, { wide: true, actions: [h('button', { class: 'btn sm', onclick: run }, 'Run again')] });
}

// ---------------- accessibility ----------------
function accessPanel(app) {
  const body = h('div', {});
  const cb = (label, get, set) => { const i = h('input', { type: 'checkbox', checked: get() ? 'checked' : undefined }); i.addEventListener('change', () => set(i.checked)); return h('label', { class: 'kv' }, i, h('span', {}, label)); };
  body.append(
    h('h4', {}, 'Vision'),
    cb('Colour-blind safe palette (graphs and fluorescence)', () => app.colorBlind, (v) => { app.colorBlind = v; document.body.classList.toggle('cb', v); app.emit('palette', v); }),
    cb('Light theme', () => document.body.classList.contains('theme-light'), (v) => document.body.classList.toggle('theme-light', v)),
    cb('Reduce motion (slower, steadier animation)', () => app.reduceMotion, (v) => { app.reduceMotion = v; app.world.visualSlow = v; }),
    slider('Text size', -2, 6, 1, app.textScale || 0, (v) => { app.textScale = v; document.documentElement.style.fontSize = (14 + v) + 'px'; }, (v) => (14 + v) + ' px'),
    h('h4', {}, 'Performance'),
    h('div', { class: 'row' }, ...['low', 'medium', 'high', 'ultra'].map((q) => h('button', { class: 'btn sm' + (app.quality === q ? ' on' : ''), onclick: () => { app.setQuality ? app.setQuality(q) : (app.quality = q); toast('Quality: ' + q); } }, q))),
    h('p', { class: 'muted' }, 'Medium holds 60 fps with about a thousand cells on typical hardware. Low turns off bloom and halves the render scale; Ultra supersamples for photo mode.'),
    h('h4', {}, 'Keyboard'),
    h('table', { class: 't' }, h('tbody', {},
      ...[['Space', 'Play / pause'], ['1–5', 'Speed 1× to 10 000×'], ['m / Shift+m', 'Next / previous view mode'], ['c', 'Compare cells'], ['g', 'Environment & chemicals'], ['l', 'Laboratory results'], ['d', 'Doctor mode'], ['r', 'Presets and scenes'], ['a', 'Accuracy check'], ['e', '3D explorer'], ['p', 'Photo mode'], ['f', 'Focus on the selected cell'], ['x', 'Clear the culture'], ['h or ?', 'Help'], ['+ / −', 'Zoom'], ['0 / Home', 'Fit the dish'], ['Delete', 'Remove the selected cell'], ['Esc', 'Close dialog']]
        .map(([k, v]) => h('tr', {}, h('td', {}, h('b', {}, k)), h('td', {}, v))))));
  openModal('♿ Accessibility & quality', body, { wide: true });
}
