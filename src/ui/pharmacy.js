// Medicines: palette tab, drug cards with a live pharmacokinetic curve, dosing into the dish,
// vaccination and resistance tracking.
import { h, esc, fmtNum, fmtConc, openModal, slider, toast, download } from './dom.js';
import { drawMolecule } from '../render/molecule.js';
import { drawChart } from './graphs.js';
import { pkConc, regimen } from '../sim/models.js';
import { srcText } from '../data/sources.js';
import { log } from './notebook.js';

// mg/L -> mol/L
const mgLtoM = (mgL, mw) => (mw > 0 ? mgL / mw / 1000 : mgL * 1e-6);

export function installPharmacy(app, api) {
  const world = app.world, env = world.env, reg = app.reg;
  const active = new Map(); // medId -> { med, doses: [{t (h), mg, route, inf}] }
  app.pharmacy = { active, give, stop: (id) => { active.delete(id); env.clearChem(id); app.refreshDrugPanel && app.refreshDrugPanel(); }, concOf };

  function concOf(medId, timeH) {
    const a = active.get(medId); if (!a) return 0;
    return pkConc(timeH, a.med.pk, a.doses); // mg/L
  }

  function give(med, { mg, every = 0, n = 1, route } = {}) {
    const t0 = world.time / 3600;
    const a = active.get(med.id) || { med, doses: [] };
    const route2 = route || med.pk.route;
    a.doses.push(...regimen({ mg, every: every || 24, n, start: t0, route: route2, inf: route2 === 'iv' && med.pk.ka === 0 ? 1 : undefined }));
    active.set(med.id, a);
    log(`Gave ${med.name}: ${mg} mg ${route2.toUpperCase()}${n > 1 ? ` × ${n} doses every ${every} h` : ''}`, 'act');
    app.emit('drugGiven', { id: med.id, mg, n });
    app.refreshDrugPanel && app.refreshDrugPanel();
  }

  // every simulation step: set the dish concentration from the PK model
  world.worldHooks.push(() => {
    const tH = world.time / 3600;
    for (const [id, a] of active) {
      const mgL = pkConc(tH, a.med.pk, a.doses);
      const M = mgLtoM(mgL, a.med.mw);
      const g = env.grid(id);
      g.fill(M);
      if (M < 1e-12 && tH - a.doses[a.doses.length - 1].t > 10 * a.med.pk.thalf) { active.delete(id); env.clearChem(id); }
    }
  });

  // ---------------- vaccination ----------------
  app.vaccinate = (agentId) => {
    world.immune.memory[agentId] = true;
    world.immune.antibody = Math.max(world.immune.antibody, 2);
    const t = reg.cell(agentId);
    log(`Vaccinated against ${t ? t.name : agentId}: memory B and T cells are now present, so a second exposure is met within days instead of weeks`, 'good');
    toast('Immune memory established');
    app.emit('vaccinated', { agent: agentId });
  };

  // ---------------- palette tab ----------------
  api.registerTab('meds', () => reg.meds.map((med) => ({
    id: med.id, name: med.name, sub: `${med.cat} · ${med.target}`, cat: med.cat,
    glyph: med.cat.includes('Cancer') ? '🎗' : med.cat.includes('Vaccine') ? '💉' : '💊',
    color: '#9f7aea', isOn: () => active.has(med.id),
    tip: () => `<b>${esc(med.name)}</b><div>${esc(med.mechanism.slice(0, 200))}…</div><div class="muted">Click to open the dosing card</div>`,
    activate: () => drugCard(app, med),
    info: () => drugCard(app, med),
    locked: !app.isUnlocked('med', med.id),
  })));

  // ---------------- active drugs panel ----------------
  const panel = h('div', { class: 'card envpanel' });
  const refresh = () => {
    panel.innerHTML = '';
    if (!active.size) { panel.append(h('div', { class: 'muted' }, 'No drug given. Open the Medicines tab to prescribe one.')); }
    else {
      const tH = world.time / 3600;
      for (const [id, a] of active) {
        const mgL = pkConc(tH, a.med.pk, a.doses);
        panel.append(h('div', { class: 'kv' },
          h('span', {}, '💊 ' + a.med.name),
          h('b', {}, `${mgL.toFixed(2)} mg/L · ${fmtConc(mgLtoM(mgL, a.med.mw))}`),
          h('button', { class: 'btn sm', title: 'Stop and wash out', onclick: () => app.pharmacy.stop(id) }, '✕')));
      }
    }
    const mem = Object.keys(world.immune.memory);
    if (mem.length) panel.append(h('div', { class: 'kv' }, h('span', {}, '💉 Immune memory'), h('b', {}, mem.map((k) => reg.cell(k)?.name || k).join(', '))));
    panel.append(h('div', { class: 'row' }, h('button', { class: 'btn sm', onclick: () => showResistance(app) }, '🧬 Resistance report')));
  };
  app.refreshDrugPanel = refresh;
  refresh();
  setInterval(() => { if (!document.hidden) refresh(); }, 2000);
  document.getElementById('right').insertBefore(h('details', { class: 'glass envwrap' }, h('summary', {}, '💊 Active medicines'), panel), document.getElementById('inspector'));
}

export function drugCard(app, med) {
  const body = h('div', { class: 'cols' });
  const left = h('div', { class: 'card' });
  if (med.smiles) { const cv = h('canvas', { class: 'struct', width: 340, height: 180 }); try { drawMolecule(cv, med.smiles, { fg: '#dfe8f3' }); left.append(cv); } catch { /* sketch unavailable */ } }
  const kv = (k, v) => h('div', { class: 'kv' }, h('span', {}, k), h('b', {}, v));
  left.append(
    h('h4', {}, 'Target'), h('p', {}, med.target),
    h('h4', {}, 'Mechanism'), h('p', {}, med.mechanism),
    h('h4', {}, 'Side effects'), h('p', {}, med.side),
    h('h4', {}, 'Resistance'), h('p', {}, med.resistance),
    kv('Typical dose', med.dose), kv('Half-life', med.pk.thalf + ' h'), kv('Volume of distribution', med.pk.Vd + ' L'),
    kv('Bioavailability', Math.round((med.pk.F ?? 1) * 100) + '%'), kv('Route', (med.pk.route || 'oral').toUpperCase()),
    kv('Source', srcText(med.src || 'gg')));

  // ---- dosing + PK/PD plot ----
  const right = h('div', { class: 'card' });
  const state = { mg: defaultDose(med), every: 12, n: 3 };
  const cv = h('canvas', { class: 'bench', width: 460, height: 230 });
  const summary = h('div', { class: 'muted' });
  const redraw = () => {
    const doses = regimen({ mg: state.mg, every: state.every, n: state.n, start: 0, route: med.pk.route, inf: med.pk.route === 'iv' && med.pk.ka === 0 ? 1 : undefined });
    const span = Math.max(state.every * state.n + 6 * med.pk.thalf, 24);
    const pts = [], eff = [];
    const ec50 = med.effects.length ? med.effects[0].ec50 : null;
    for (let i = 0; i <= 200; i++) {
      const t = (i / 200) * span, mgL = pkConc(t, med.pk, doses);
      pts.push([t, mgL]);
      if (ec50 && med.mw) { const M = mgLtoM(mgL, med.mw); eff.push([t, (100 * M) / (M + ec50)]); }
    }
    const peak = Math.max(...pts.map((p) => p[1]));
    drawChart(cv, [{ name: 'Plasma concentration (mg/L)', pts }], { yLabel: 'mg/L', xFmt: (v) => v.toFixed(1) + ' h' });
    let s = `Peak ${peak.toFixed(2)} mg/L · half-life ${med.pk.thalf} h · steady state after ≈${(med.pk.thalf * 4).toFixed(0)} h.`;
    if (eff.length) s += ` Peak receptor/target occupancy ≈${Math.max(...eff.map((p) => p[1])).toFixed(0)}%.`;
    summary.textContent = s;
  };
  right.append(h('h4', {}, 'Dose and pharmacokinetics'),
    slider('Dose (mg)', Math.max(1, Math.round(defaultDose(med) / 20)), Math.round(defaultDose(med) * 4), Math.max(1, Math.round(defaultDose(med) / 20)), state.mg, (v) => { state.mg = v; redraw(); }, (v) => v + ' mg'),
    slider('Interval (h)', 4, 48, 2, state.every, (v) => { state.every = v; redraw(); }, (v) => 'every ' + v + ' h'),
    slider('Number of doses', 1, 14, 1, state.n, (v) => { state.n = v; redraw(); }, (v) => v + ' dose' + (v > 1 ? 's' : '')),
    cv, summary,
    h('p', { class: 'muted' }, 'The dish concentration follows this curve, and the drug only acts on cells that carry its target.'));

  body.append(left, right);
  const actions = [
    h('button', { class: 'btn sm primary', onclick: () => { app.pharmacy.give(med, { mg: state.mg, every: state.every, n: state.n }); close(); } }, 'Give this course'),
  ];
  if (med.id === 'vaccine') actions.unshift(h('button', { class: 'btn sm', onclick: () => { vaccineChooser(app); close(); } }, 'Choose a vaccine target'));
  const close = openModal('💊 ' + med.name, body, { wide: true, actions });
  redraw();
  return close;
}

function defaultDose(med) {
  const m = /([\d.]+)\s*(mg|µg|g)/.exec(med.dose || '');
  if (!m) return 100;
  const v = parseFloat(m[1]);
  return m[2] === 'g' ? v * 1000 : m[2] === 'µg' ? Math.max(1, v / 1000) : v;
}

function vaccineChooser(app) {
  const targets = app.reg.cells.filter((c) => ['virus', 'bacteria'].includes(c.kingdomName));
  const body = h('div', {}, h('p', {}, 'Vaccination teaches the immune system an antigen in advance. Pick the organism:'),
    h('div', { class: 'row' }, ...targets.map((t) => h('button', { class: 'btn sm', onclick: () => { app.vaccinate(t.id); close(); } }, t.name))));
  const close = openModal('💉 Vaccinate', body, { wide: true });
}

export function showResistance(app) {
  const rows = [];
  const counts = new Map();
  for (const c of app.world.cells) {
    if (!c.alive) continue;
    for (const cls in c.resist || {}) {
      if (c.resist[cls] <= 1) continue;
      const key = `${c.type}|${cls}`;
      const e = counts.get(key) || { type: c.type, cls, n: 0, fold: 0 };
      e.n++; e.fold = Math.max(e.fold, c.resist[cls]);
      counts.set(key, e);
    }
  }
  for (const e of counts.values()) {
    const t = app.reg.cell(e.type);
    const total = app.world.cells.filter((c) => c.type === e.type && c.alive).length;
    rows.push([t ? t.name : e.type, e.cls, `${e.n} of ${total}`, `${e.fold}× higher MIC`]);
  }
  // built-in (intrinsic) resistance
  for (const t of app.reg.cells) for (const cls in t.resist || {}) if (t.resist[cls] > 1 && app.world.cells.some((c) => c.type === t.id && c.alive)) rows.push([t.name, cls, 'all (intrinsic)', `${t.resist[cls]}× higher MIC`]);
  const body = h('div', {},
    rows.length ? h('table', { class: 't' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Organism'), h('th', {}, 'Drug class'), h('th', {}, 'Resistant cells'), h('th', {}, 'Level'))),
      h('tbody', {}, ...rows.map((r) => h('tr', {}, ...r.map((v) => h('td', {}, v))))))
      : h('p', {}, 'No resistant organisms in the dish.'),
    h('p', { class: 'muted' }, 'Resistant mutants arise during division at the rate measured for each organism and drug class, and are then selected by exposure to that drug — the reason a sub-therapeutic or unfinished course breeds resistance.'));
  openModal('🧬 Resistance report', body, { wide: true, actions: rows.length ? [h('button', { class: 'btn sm', onclick: () => download('resistance.csv', 'organism,class,cells,level\n' + rows.map((r) => r.join(',')).join('\n'), 'text/csv') }, 'CSV')] : [] });
}
