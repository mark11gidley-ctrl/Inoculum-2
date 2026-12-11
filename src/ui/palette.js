// Left palette: Cells, Chemicals, Diseases, Medicines, Tools, Skills.
import { app } from '../app.js';
import { h, attachTip, esc, fmtNum, vTipHTML } from './dom.js';
import { drawCellIcon, drawGlyph } from '../render/icons.js';

const TABS = [
  { id: 'cells', label: '🧫 Cells' }, { id: 'chems', label: '⚗ Chemicals' }, { id: 'diseases', label: '🦠 Diseases' },
  { id: 'meds', label: '💊 Medicines' }, { id: 'sandbox', label: '🛠 Sandbox' }, { id: 'tools', label: '🔬 Benches' }, { id: 'skills', label: '🏆 Skills' },
];
const GROUP_ORDER = { human: 0, mammal: 1, bird: 2, reptile: 3, amphib: 4, fish: 5, animal: 6, plant: 7, fungus: 8, microbe: 9 };
const GROUP_NAME = { human: 'Human', mammal: 'Other mammals', bird: 'Birds', reptile: 'Reptiles', amphib: 'Amphibians', fish: 'Fish', animal: 'Invertebrates', plant: 'Plants & algae', fungus: 'Fungi', microbe: 'Microbes & viruses' };
// Top-level sections, so the list reads as kinds of life before it reads as organs.
const SECTION_OF = { human: 'You', mammal: 'Animals', bird: 'Animals', reptile: 'Animals', amphib: 'Animals', fish: 'Animals', animal: 'Animals', plant: 'Plants, algae & fungi', fungus: 'Plants, algae & fungi', microbe: 'Microbes & viruses' };
const SECTION_ORDER = { You: 0, Animals: 1, 'Plants, algae & fungi': 2, 'Microbes & viruses': 3, Other: 4 };
// Species tabs for the cell tab — a scrollable strip of taxonomic groups that narrows the
// list fast. Each tab carries an icon and is counted live. Taxonomy comes from the cell's
// `group` (for animals) and `kingdomName` (for microbes), so every cell lands in exactly one.
const SPECIES_TABS = [
  { id: 'all', label: 'All', icon: '✳', test: () => true },
  { id: 'human', label: 'Human', icon: '🧍', test: (c) => c.group === 'human' },
  { id: 'mammal', label: 'Mammals', icon: '🐾', test: (c) => c.group === 'mammal' },
  { id: 'bird', label: 'Birds', icon: '🐦', test: (c) => c.group === 'bird' },
  { id: 'reptile', label: 'Reptiles', icon: '🦎', test: (c) => c.group === 'reptile' },
  { id: 'amphib', label: 'Amphibians', icon: '🐸', test: (c) => c.group === 'amphib' || c.group === 'amphibian' },
  { id: 'fish', label: 'Fish', icon: '🐟', test: (c) => c.group === 'fish' },
  { id: 'invert', label: 'Invertebrates', icon: '🦑', test: (c) => c.group === 'animal' },
  { id: 'plant', label: 'Plants', icon: '🌿', test: (c) => c.kingdomName === 'plant' },
  { id: 'fungus', label: 'Fungi', icon: '🍄', test: (c) => c.kingdomName === 'fungus' },
  { id: 'bacteria', label: 'Bacteria', icon: '🦠', test: (c) => c.kingdomName === 'bacteria' },
  { id: 'protist', label: 'Protists', icon: '🫧', test: (c) => c.kingdomName === 'protist' },
  { id: 'archaea', label: 'Archaea', icon: '🌋', test: (c) => c.kingdomName === 'archaea' },
  { id: 'virus', label: 'Viruses', icon: '🧬', test: (c) => c.kingdomName === 'virus' },
  { id: 'lines', label: 'Cell lines', icon: '🧪', test: (c) => /Cell line/i.test(c.cat) },
  { id: 'immune', label: 'Immune', icon: '🛡', test: (c) => c.cat === 'Immune' },
  { id: 'neuro', label: 'Neural', icon: '⚡', test: (c) => c.cat === 'Nervous' || c.cat === 'Sensory' },
];
let cellFilter = 'all';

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

// Fungi are built with the microbe constructor but belong with plants and algae in the palette.
const grp = (c) => (c.kingdomName === 'fungus' ? 'fungus' : c.group);

function cellItems() {
  const reg = app.reg;
  const items = reg.cells.map((c) => ({
    id: c.id, name: c.name, sub: `${fmtNum(c.size.value)} µm · ${c.cat}`,
    section: SECTION_OF[grp(c)] || 'Other', cat: `${GROUP_NAME[grp(c)] || grp(c)} — ${c.cat}`,
    order: (SECTION_ORDER[SECTION_OF[grp(c)] || 'Other'] ?? 4) * 10000 + (GROUP_ORDER[grp(c)] ?? 9) * 100,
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
  // group-filter chips on the cells tab
  const chipHost = document.getElementById('paletteChips') || (() => { const el = h('div', { id: 'paletteChips' }); document.getElementById('paletteSearch').after(el); return el; })();
  chipHost.innerHTML = '';
  if (current === 'cells') {
    chipHost.style.display = 'flex';
    chipHost.className = 'species-strip';
    for (const f of SPECIES_TABS) {
      const n = f.id === 'all' ? items.length : items.filter((i) => f.test(app.reg.cell(i.id))).length;
      if (f.id !== 'all' && !n) continue;
      const on = cellFilter === f.id;
      chipHost.append(h('button', { class: 'spectab' + (on ? ' on' : ''), title: `${f.label} — ${n} cell${n === 1 ? '' : 's'}`, onclick: () => { cellFilter = f.id; render(); } },
        h('span', { class: 'ico' }, f.icon), h('span', { class: 'lab' }, f.label), h('span', { class: 'cnt' }, String(n))));
    }
    const ff = SPECIES_TABS.find((f) => f.id === cellFilter);
    if (ff && ff.id !== 'all') items = items.filter((i) => ff.test(app.reg.cell(i.id)));
  } else chipHost.style.display = 'none';
  if (q) items = items.filter((i) => (i.name + ' ' + (i.sub || '') + ' ' + i.cat).toLowerCase().includes(q));
  list.innerHTML = '';
  if (!items.length) { list.append(h('div', { class: 'cat-h' }, 'No matching entries')); return; }
  let lastCat = null, lastSection = null;
  const tool = app.tool;
  for (const it of items) {
    if (it.section && it.section !== lastSection) { list.append(h('div', { class: 'sec-h' }, it.section)); lastSection = it.section; lastCat = null; }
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
