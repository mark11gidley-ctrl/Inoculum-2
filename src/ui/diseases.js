// Disease palette tab, disease cards, active-disease panel and the laboratory results viewer.
import { h, esc, openModal, toast, download } from './dom.js';
import { srcText } from '../data/sources.js';
import { DiseaseEngine } from '../sim/disease.js';
import { log, addTable } from './notebook.js';

const CAT_GLYPH = { Genetic: '🧬', Infectious: '🦠', Cancer: '🎗', 'Metabolic & immune': '🛡', Neurological: '🧠', 'Blood & heart': '❤', 'Plant & fish': '🌿' };

export function diseaseCard(app, dis) {
  const sec = (t, v) => (v ? [h('h4', {}, t), h('p', {}, v)] : []);
  const left = h('div', { class: 'card' },
    ...sec('Cause', dis.cause), ...sec('Agent', dis.agent), ...sec('Gene / inheritance', dis.gene ? `${dis.gene}${dis.inherit ? ' — ' + dis.inherit : ''}` : null),
    ...sec('Mechanism', dis.mechanism), ...sec('What you see in the dish', dis.visible));
  const right = h('div', { class: 'card' },
    ...sec('Timeline', dis.timeline), ...sec('Symptoms', dis.symptoms),
    h('h4', {}, 'Typical laboratory results'),
    labTable(app, dis),
    h('div', { class: 'muted' }, 'Source: ' + srcText(dis.src || 'sim')));
  const on = app.disease.has(dis.id);
  const actions = [
    h('button', { class: 'btn sm ' + (on ? 'danger' : 'primary'), onclick: () => { toggle(app, dis); close(); } }, on ? 'Remove from dish' : 'Apply to the dish'),
  ];
  const close = openModal(`${CAT_GLYPH[dis.cat] || '🩺'} ${dis.name}`, h('div', { class: 'cols' }, left, right), { wide: true, actions });
  return close;
}

function labTable(app, dis) {
  let rows = [];
  try { rows = dis.labs ? dis.labs(app.disease.ctx(), app.disease.active.get(dis.id)?.state || {}, 0) : []; } catch { rows = []; }
  if (!rows.length) return h('p', { class: 'muted' }, 'No specific laboratory panel for this entry.');
  return h('table', { class: 't' },
    h('thead', {}, h('tr', {}, h('th', {}, 'Test'), h('th', {}, 'Result'), h('th', {}, 'Reference range'))),
    h('tbody', {}, ...rows.map((r) => h('tr', {},
      h('td', {}, r.name, r.note ? h('div', { class: 'muted' }, r.note) : ''),
      h('td', {}, h('b', {}, `${r.value}${r.unit ? ' ' + r.unit : ''}`)),
      h('td', { class: 'muted' }, r.normal || '—')))));
}

function toggle(app, dis) {
  if (app.disease.has(dis.id)) {
    app.disease.remove(dis.id);
    log(`Removed ${dis.name} from the dish`, 'act');
  } else {
    app.disease.apply(dis.id);
    log(`Applied ${dis.name}: ${dis.cause}`, 'bad');
    toast(`${dis.name} applied — watch the dish`, 'bad');
  }
  app.emit('paletteRefresh');
  app.refreshDiseasePanel && app.refreshDiseasePanel();
}

export function installDiseases(app, api) {
  app.disease = new DiseaseEngine(app.world, app.reg);
  app.world.disease = app.disease;

  api.registerTab('diseases', () => app.reg.diseases.map((dis) => ({
    id: dis.id, name: dis.name, sub: dis.agent || dis.gene || dis.cause.slice(0, 48), cat: dis.cat,
    glyph: CAT_GLYPH[dis.cat] || '🩺', color: dis.cat === 'Cancer' ? '#f687b3' : dis.cat === 'Infectious' ? '#68d391' : '#fc8181',
    badges: [], isOn: () => app.disease.has(dis.id),
    tip: () => `<b>${esc(dis.name)}</b><div>${esc(dis.mechanism.slice(0, 200))}…</div><div class="muted">Click to apply · double-click for the full card</div>`,
    activate: () => toggle(app, dis),
    info: () => diseaseCard(app, dis),
    locked: !app.isUnlocked('disease', dis.id),
  })));

  // ---- active diseases + lab results panel ----
  const panel = h('div', { class: 'card envpanel' });
  const refresh = () => {
    panel.innerHTML = '';
    const act = [...app.disease.active.values()];
    if (!act.length) { panel.append(h('div', { class: 'muted' }, 'No disease applied. Pick one from the Diseases tab.')); return; }
    for (const a of act) {
      panel.append(h('div', { class: 'kv' },
        h('span', {}, `${CAT_GLYPH[a.disease.cat] || '🩺'} ${a.disease.name}`),
        h('b', {}, fmtElapsed(a.t)),
        h('button', { class: 'btn sm', title: 'Remove', onclick: () => { app.disease.remove(a.disease.id); refresh(); app.emit('paletteRefresh'); } }, '✕')));
    }
    panel.append(h('div', { class: 'row' },
      h('button', { class: 'btn sm primary', onclick: () => showLabs(app) }, '🧾 Order lab tests'),
      h('button', { class: 'btn sm', onclick: () => { app.disease.clear(); refresh(); app.emit('paletteRefresh'); } }, 'Clear all')));
  };
  app.refreshDiseasePanel = refresh;
  refresh();
  setInterval(() => { if (!document.hidden && app.disease.active.size) refresh(); }, 3000);
  const right = document.getElementById('right');
  right.insertBefore(h('details', { class: 'glass envwrap' }, h('summary', {}, '🩺 Active diseases & labs'), panel), document.getElementById('inspector'));

  app.showLabs = () => showLabs(app);
  app.keyHandlers = app.keyHandlers || {};
  app.keyHandlers.l = () => showLabs(app);
}

function fmtElapsed(t) {
  if (t < 3600) return `${(t / 60).toFixed(1)} min in`;
  if (t < 86400) return `${(t / 3600).toFixed(1)} h in`;
  return `${(t / 86400).toFixed(1)} days in`;
}

export function showLabs(app) {
  app.visited?.add('labs');
  const rows = app.disease.labs();
  const body = h('div', {});
  if (!rows.length) body.append(h('p', {}, 'All results within normal limits — no disease process is active in this dish.'));
  else {
    body.append(h('table', { class: 't' },
      h('thead', {}, h('tr', {}, h('th', {}, 'Test'), h('th', {}, 'Result'), h('th', {}, 'Reference range'), h('th', {}, 'Source'))),
      h('tbody', {}, ...rows.map((r) => h('tr', {},
        h('td', {}, r.name, r.note ? h('div', { class: 'muted' }, r.note) : ''),
        h('td', {}, h('b', {}, `${r.value}${r.unit ? ' ' + r.unit : ''}`)),
        h('td', { class: 'muted' }, r.normal || '—'),
        h('td', { class: 'muted' }, (r.src || '').toUpperCase()))))));
  }
  body.append(h('p', { class: 'muted' }, 'Values are typical textbook findings for the active condition, except rows marked “(dish)”, which are measured live in this simulation. Not medical advice.'));
  const actions = rows.length ? [
    h('button', { class: 'btn sm', onclick: () => { addTable('Laboratory results', ['Test', 'Result', 'Reference'], rows.map((r) => [r.name, `${r.value} ${r.unit || ''}`, r.normal || ''])); toast('Lab results copied to the notebook'); } }, 'To notebook'),
    h('button', { class: 'btn sm', onclick: () => download('lab-results.csv', 'test,result,unit,reference,source\n' + rows.map((r) => `"${r.name}","${r.value}","${r.unit || ''}","${r.normal || ''}","${r.src || ''}"`).join('\n'), 'text/csv') }, 'CSV'),
  ] : [];
  openModal('🧾 Laboratory results', body, { wide: true, actions });
}
