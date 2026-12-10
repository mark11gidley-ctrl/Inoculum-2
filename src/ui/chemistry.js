// PHASE 3 UI: environment controls (medium, sliders), chemical palette tab, chemical cards,
// add tools (eyedropper / pipette / flood / gradient) and the concentration heatmap.
import { h, esc, fmtNum, fmtConc, openModal, slider, toast, attachTip } from './dom.js';
import { drawMolecule } from '../render/molecule.js';
import { MEDIA, NORMAL, mmToMgdl } from '../data/values.js';
import { srcText } from '../data/sources.js';
import { log } from './notebook.js';

const MODES = [
  { id: 'drop', name: 'Eyedropper', glyph: '💧', hint: 'small spot (radius ≈ 40 µm)', radius: 40 },
  { id: 'pipette', name: 'Micropipette', glyph: '🧪', hint: 'precise spot (radius ≈ 120 µm)', radius: 120 },
  { id: 'flood', name: 'Flood the dish', glyph: '🌊', hint: 'uniform concentration everywhere' },
  { id: 'gradient', name: 'Gradient', glyph: '📈', hint: 'linear gradient, 0 on the left to full on the right' },
];
const DECADES = [1e-9, 1e-8, 1e-7, 1e-6, 1e-5, 1e-4, 1e-3, 1e-2, 1e-1, 1];

export function chemCard(app, chem) {
  const body = h('div', { class: 'cols' });
  const left = h('div', { class: 'card' });
  const cv = h('canvas', { class: 'struct', width: 360, height: 220 });
  let drew = false;
  try { drew = drawMolecule(cv, chem.smiles, { fg: getComputedStyle(document.body).getPropertyValue('--fg').trim() || '#dfe8f3' }); } catch { drew = false; }
  left.append(h('h3', {}, chem.name));
  if (drew) left.append(cv, h('div', { class: 'muted' }, 'Skeletal formula drawn from SMILES (2D sketch; no stereochemistry).'));
  else left.append(h('div', { class: 'muted' }, chem.mw > 2000 ? 'Macromolecule — no small-molecule structure shown.' : 'No structure available for this entry.'));
  const kv = (k, v) => h('div', { class: 'kv' }, h('span', {}, k), h('b', {}, v));
  left.append(
    kv('Formula', chem.formula || '—'),
    kv('Molar mass', chem.mw ? `${fmtNum(chem.mw)} g/mol` : '—'),
    kv('Category', chem.cat),
    kv('Diffusion coefficient', `${fmtNum(chem.D)} µm²/s`),
    kv('Half-life in medium', isFinite(chem.halfLife) ? `${fmtNum(chem.halfLife / 60)} min` : 'stable'),
    kv('Source', srcText(chem.src || 'sim')),
  );
  const right = h('div', { class: 'card' });
  const targets = [...new Set(chem.effects.map((e) => e.target).filter(Boolean))];
  const affected = app.reg.cells.filter((t) => chem.effects.some((e) => (!e.kingdoms || e.kingdoms.includes(t.kingdomName)) && t.targets.includes(e.target)));
  right.append(
    h('h4', {}, 'Mechanism'), h('p', {}, chem.mechanism || '—'),
    h('h4', {}, 'Molecular target'), h('p', {}, targets.length ? targets.join(', ') : 'No direct cellular target — acts physically (osmotic, ionic or pH)'),
    h('h4', {}, 'Cells affected'), h('p', {}, affected.length ? `${affected.length} of ${app.reg.cells.length} types — ${affected.slice(0, 8).map((t) => t.name).join(', ')}${affected.length > 8 ? ', …' : ''}` : 'None directly; it changes the medium for every cell.'),
    h('h4', {}, 'Typical use'), h('p', {}, chem.use || '—'),
    h('h4', {}, 'Hazard'), h('p', {}, chem.hazard || '—'),
  );
  if (chem.restricted) right.append(h('p', { class: 'muted' }, 'Listed for its mechanism only. This simulator never gives preparation, sourcing or handling instructions for hazardous substances.'));
  body.append(left, right);
  const actions = [h('button', { class: 'btn sm primary', onclick: () => { app.setTool({ kind: 'chem', id: chem.id, mode: app.chemMode || 'drop', conc: app.chemConc || 1e-5 }); close(); } }, 'Use this chemical')];
  const close = openModal('⚗ ' + chem.name, body, { wide: true, actions });
  return close;
}

export function installChemistry(app, api) {
  const world = app.world, env = world.env, reg = app.reg;
  app.chemMode = 'drop'; app.chemConc = 1e-5;

  // ---------------- palette tab ----------------
  api.registerTab('chems', () => reg.chems.map((ch) => ({
    id: ch.id, name: ch.name, sub: `${ch.cat}${ch.mw ? ' · ' + fmtNum(ch.mw) + ' g/mol' : ''}`, cat: ch.cat,
    glyph: ch.cat === 'Stains' ? '🎨' : ch.cat === 'Lab reagents' ? '🧴' : ch.cat === 'Metabolic inhibitors' ? '☠' : ch.cat.includes('hormone') || ch.cat === 'Hormones' ? '🧬' : '⚗',
    color: ch.stainInfo ? `rgb(${ch.stainInfo.color.map((v) => (v * 255) | 0).join(',')})` : '#7aa2ff',
    badges: ch.restricted ? ['unc'] : [],
    tip: () => `<b>${esc(ch.name)}</b><div>${esc((ch.mechanism || '').slice(0, 220))}…</div><div class="muted">Click to select · double-click for the full card</div>`,
    drag: { kind: 'chem', id: ch.id, mode: app.chemMode, conc: app.chemConc },
    activate: () => app.setTool({ kind: 'chem', id: ch.id, mode: app.chemMode, conc: app.chemConc }),
    info: () => chemCard(app, ch),
    locked: !app.isUnlocked('chem', ch.id),
  })));

  // ---------------- tool handler ----------------
  app.toolHandlers.chem = (x, y) => {
    const t = app.tool, ch = reg.chem(t.id);
    const mode = app.chemMode, md = MODES.find((m) => m.id === mode);
    env.add(t.id, mode, { x, y, conc: app.chemConc, radius: md.radius || 60 });
    app.lastAddMode = mode; app.chemsAddedCount = (app.chemsAddedCount || 0) + 1;
    app.heatChem = t.id; app.heatOn = true;
    world.burst(x, y, ch.stainInfo ? ch.stainInfo.color : [0.5, 0.7, 1], mode === 'flood' ? 60 : 25, mode === 'flood' ? 400 : 40, 3);
    log(`${md.name}: ${ch.name} at ${fmtConc(app.chemConc)}${mode === 'flood' ? ' (whole dish)' : mode === 'gradient' ? ' (gradient)' : ''}`, 'act');
    app.emit('chemAdded', { id: t.id, mode, conc: app.chemConc });
  };
  app.toolHint = (t) => {
    if (t.kind !== 'chem') return null;
    const ch = reg.chem(t.id), md = MODES.find((m) => m.id === app.chemMode);
    return `${md.glyph} <b>${esc(ch.name)}</b> at <b>${fmtConc(app.chemConc)}</b> — ${md.hint}. Click the dish to apply. <span class="kbd">Esc</span> to stop.`;
  };

  // ---------------- environment panel ----------------
  const envPanel = h('div', { class: 'card envpanel' });
  const rebuildEnv = () => {
    envPanel.innerHTML = '';
    const mediaSel = h('select', { 'aria-label': 'Medium', onchange: (e) => { env.setMedium(e.target.value); log(`Medium changed to ${MEDIA[e.target.value].name || e.target.value}`, 'act'); rebuildEnv(); app.emit('envChanged'); } },
      ...Object.entries(MEDIA).map(([k, m]) => h('option', { value: k, selected: env.mediumId === k }, m.name || k)));
    const note = h('div', { class: 'muted' }, MEDIA[env.mediumId].note || '');
    envPanel.append(h('h4', {}, '🌡 Environment'), h('div', { class: 'row' }, h('span', {}, 'Medium'), mediaSel), note);
    envPanel.append(
      slider('Temperature', -5, 100, 0.5, env.temp, (v) => { env.temp = v; app.emit('envChanged'); }, (v) => v.toFixed(1) + ' °C'),
      slider('pH', 1, 13, 0.05, env.pH, (v) => { env.setPH(v); app.emit('envChanged'); }, (v) => v.toFixed(2)),
      slider('Osmolarity', 0, 1400, 5, env.osm, (v) => { env.setOsm(v); app.emit('envChanged'); }, (v) => v.toFixed(0) + ' mOsm/L'),
      slider('Glucose', 0, 30, 0.1, env.glucose, (v) => { env.glucose = v; app.emit('envChanged'); }, (v) => `${v.toFixed(1)} mM (${mmToMgdl(v).toFixed(0)} mg/dL)`),
      slider('O₂', 0, 200, 1, env.o2, (v) => { env.o2 = v; app.emit('envChanged'); }, (v) => v.toFixed(0) + ' mmHg'),
      slider('CO₂ (pCO₂)', 0, 120, 1, env.pco2, (v) => { env.pco2 = v; app.emit('envChanged'); }, (v) => `${v.toFixed(0)} mmHg (${(v / 7.6).toFixed(1)}%)`),
      slider('Light (PAR)', 0, 2000, 10, env.light, (v) => { env.light = v; app.emit('envChanged'); }, (v) => v.toFixed(0) + ' µmol/m²/s'),
      slider('Perfusion / washout', 0, 0.01, 0.0002, env.perfusion, (v) => { env.perfusion = v; }, (v) => (v <= 0 ? 'off (static dish)' : `t½ ${(Math.LN2 / v / 60).toFixed(1)} min`)),
    );
    const body37 = h('button', { class: 'btn sm', onclick: () => { env.setMedium(env.mediumId); env.temp = NORMAL.bodyTemp.value; env.setPH(7.4); rebuildEnv(); app.emit('envChanged'); } }, 'Reset to normal');
    const washout = h('button', { class: 'btn sm', onclick: () => { env.clearChem(); app.heatOn = false; log('Washed out: all added chemicals removed from the dish', 'act'); app.emit('envChanged'); } }, 'Wash out all chemicals');
    envPanel.append(h('div', { class: 'row' }, body37, washout));
    // active chemicals
    const act = [...env.grids.keys()];
    if (act.length) {
      envPanel.append(h('h4', {}, '⚗ In the dish'), ...act.map((id) => {
        const ch = reg.chem(id); if (!ch) return h('div');
        const mean = env.mean(id), mx = env.max(id);
        return h('div', { class: 'kv chemrow' + (app.heatChem === id ? ' sel' : '') },
          h('span', { onclick: () => { app.heatChem = id; app.heatOn = true; rebuildEnv(); } }, ch.name),
          h('b', {}, `${fmtConc(mean)} avg · ${fmtConc(mx)} peak`),
          h('button', { class: 'btn sm', title: 'Remove this chemical', onclick: () => { env.clearChem(id); if (app.heatChem === id) app.heatOn = false; rebuildEnv(); } }, '✕'));
      }));
    }
  };
  app.rebuildEnvPanel = rebuildEnv;
  rebuildEnv();
  setInterval(() => { if (!document.hidden && env.grids.size) rebuildEnv(); }, 2000);

  // mount: environment panel above the inspector
  const right = document.getElementById('right');
  const insp = document.getElementById('inspector');
  const wrap = h('details', { class: 'glass envwrap', open: true }, h('summary', {}, '🌡 Environment & chemicals'), envPanel);
  right.insertBefore(wrap, insp);

  // ---------------- dose + mode controls in the top bar ----------------
  const mini = document.getElementById('envMini');
  const modeBtns = MODES.map((m) => h('button', { class: 'btn sm' + (m.id === app.chemMode ? ' on' : ''), title: `${m.name}: ${m.hint}`, onclick: () => { app.chemMode = m.id; for (const b of mini.querySelectorAll('.modebtn')) b.classList.toggle('on', b.dataset.m === m.id); if (app.tool.kind === 'chem') app.updateToolHint(); } }, m.glyph));
  modeBtns.forEach((b, i) => { b.classList.add('modebtn'); b.dataset.m = MODES[i].id; });
  const concLabel = h('span', { class: 'conclabel' }, fmtConc(app.chemConc));
  const conc = h('input', { type: 'range', min: 0, max: DECADES.length - 1, step: 0.01, value: DECADES.indexOf(1e-5), 'aria-label': 'Concentration', oninput: (e) => { const t = +e.target.value; const i = Math.floor(t), fr = t - i; app.chemConc = DECADES[i] * Math.pow(10, fr); concLabel.textContent = fmtConc(app.chemConc); if (app.tool.kind === 'chem') app.updateToolHint(); } });
  mini.append(...modeBtns, conc, concLabel,
    h('button', { class: 'btn sm' + (app.heatOn ? ' on' : ''), id: 'heatBtn', title: 'Concentration heatmap (log scale, 1 nM – 1 M)', onclick: (e) => { app.heatOn = !app.heatOn; e.currentTarget.classList.toggle('on', app.heatOn); } }, '🔥 Heat'));

  app.keyHandlers = app.keyHandlers || {};
  app.keyHandlers.g = () => { app.heatOn = !app.heatOn; document.getElementById('heatBtn').classList.toggle('on', app.heatOn); };

  // heatmap legend overlay
  app.overlayHooks = app.overlayHooks || [];
  app.overlayHooks.push((g) => {
    if (!app.heatOn || !app.heatChem) return;
    const ch = reg.chem(app.heatChem); if (!ch) return;
    const W = g.canvas.width / (window.devicePixelRatio || 1);
    const x = W - 190, y = 14;
    g.save();
    g.fillStyle = 'rgba(8,12,20,0.6)'; g.fillRect(x - 8, y - 8, 180, 46);
    const grad = g.createLinearGradient(x, 0, x + 160, 0);
    for (let i = 0; i <= 8; i++) { const t = i / 8; const c = viridis(t); grad.addColorStop(t, `rgb(${c[0]},${c[1]},${c[2]})`); }
    g.fillStyle = grad; g.fillRect(x, y + 14, 160, 10);
    g.fillStyle = '#dfe8f3'; g.font = '11px system-ui'; g.textAlign = 'left';
    g.fillText(ch.name, x, y + 8);
    g.fillText('1 nM', x, y + 36); g.textAlign = 'right'; g.fillText('1 M', x + 160, y + 36);
    g.restore();
  });
}

function viridis(t) {
  const stops = [[68, 1, 84], [59, 82, 139], [33, 145, 140], [94, 201, 98], [253, 231, 37]];
  const u = t * (stops.length - 1), i = Math.min(stops.length - 2, Math.floor(u)), f = u - i;
  return stops[i].map((v, k) => Math.round(v + (stops[i + 1][k] - v) * f));
}
