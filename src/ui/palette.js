// Left palette: Cells, Chemicals, Diseases, Medicines, Tools, Skills.
import { app } from '../app.js';
import { h, attachTip, esc, fmtNum, vTipHTML } from './dom.js';
import { drawCellIcon, drawGlyph } from '../render/icons.js';

const TABS = [
  { id: 'cells', label: '🧫 Cells' }, { id: 'chems', label: '⚗ Chemicals' }, { id: 'diseases', label: '🦠 Diseases' },
  { id: 'meds', label: '💊 Medicines' }, { id: 'tools', label: '🔬 Tools' }, { id: 'skills', label: '🏆 Skills' },
];
const GROUP_ORDER = { human: 0, mammal: 1, bird: 2, reptile: 3, amphib: 4, fish: 5, plant: 6, animal: 7, microbe: 8 };
const GROUP_NAME = { human: 'Human', mammal: 'Other mammals', bird: 'Birds', reptile: 'Reptiles', amphib: 'Amphibians', fish: 'Fish', plant: 'Plant', animal: 'Invertebrates & other animals', microbe: 'Microbes & viruses' };

let current = 'cells';
const providers = {};
export function registerTab(id, fn) { providers[id] = fn; }

export function initPalette() {
  const tabs = document.getElementById('paletteTabs');
  for (const t of TABS) {
    const b = h('button', { class: 'btn' + (t.id === current ? ' on' : ''), role: 'tab', 'data-tab': t.id, onclick: () => { current = t.id; render(); } }, t.label);
    tabs.append(b);
  }
  document.getElementById('paletteSearch').addEventListener('input', render);
  app.on('paletteRefresh', render);
  render();
}
export function setTab(id) { current = id; render(); }

function cellItems() {
  const reg = app.reg;
  const items = reg.cells.map((c) => ({
    id: c.id, name: c.name, sub: `${fmtNum(c.size.value)} µm · ${c.cat}`, cat: `${GROUP_NAME[c.group] || c.group} — ${c.cat}`, order: (GROUP_ORDER[c.group] ?? 9) * 100,
    icon: (cv) => drawCellIcon(cv, c), badges: [c.simplified && 'simp', c.uncertain && 'unc'].filter(Boolean),
    tip: () => `<b>${esc(c.name)}</b><div>${esc(c.func || '')}</div>${vTipHTML(c.size)}`,
    drag: { kind: 'cell', id: c.id }, activate: () => app.emit('tool', { kind: 'cell', id: c.id }), locked: !app.isUnlocked('cell', c.id),
  }));
  items.sort((a, b) => a.order - b.order);
  return items;
}

function render() {
  const list = document.getElementById('paletteList');
  for (const b of document.querySelectorAll('#paletteTabs .btn')) b.classList.toggle('on', b.dataset.tab === current);
  const q = document.getElementById('paletteSearch').value.trim().toLowerCase();
  let items = current === 'cells' ? cellItems() : providers[current] ? providers[current]() : [];
  if (q) items = items.filter((i) => (i.name + ' ' + (i.sub || '') + ' ' + i.cat).toLowerCase().includes(q));
  list.innerHTML = '';
  if (!items.length) { list.append(h('div', { class: 'cat-h' }, 'No matching entries')); return; }
  let lastCat = null;
  const tool = app.tool;
  for (const it of items) {
    if (it.cat !== lastCat) { list.append(h('div', { class: 'cat-h' }, h('span', {}, it.cat))); lastCat = it.cat; }
    const cv = h('canvas', { width: 60, height: 60 });
    if (it.icon) it.icon(cv); else drawGlyph(cv, it.glyph || '•', it.color);
    const sel = (tool.kind === it.drag?.kind && tool.id === it.id) || it.isOn?.();
    const el = h('div', { class: 'item' + (sel ? ' sel' : '') + (it.locked ? ' locked' : ''), role: 'listitem', tabindex: 0, draggable: !it.locked && !!it.drag },
      cv, h('div', { class: 't' }, h('div', { class: 'n' }, it.name, it.locked ? ' 🔒' : ''), h('div', { class: 's' }, it.sub || '')),
      ...(it.badges || []).map((b) => h('span', { class: 'badge ' + b, title: b === 'simp' ? 'Simplified model' : b === 'unc' ? 'Some values uncertain' : 'Hypothetical' }, b === 'simp' ? 'S' : b === 'unc' ? '?' : 'H')));
    if (it.tip) attachTip(el, it.tip);
    const act = () => { if (it.locked) { app.emit('lockedInfo', it); return; } it.activate && it.activate(); render(); };
    el.addEventListener('click', act);
    if (it.info) el.addEventListener('dblclick', (e) => { e.preventDefault(); it.info(); });
    el.addEventListener('keydown', (e) => { if (e.key === 'Enter') act(); });
    if (it.drag) el.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', JSON.stringify(it.drag)); e.dataTransfer.effectAllowed = 'copy'; });
    list.append(el);
  }
}
