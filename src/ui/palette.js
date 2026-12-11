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

// "Use" axis: fold the many free-text categories into a handful of functional systems so
// the list can be grouped by what a cell DOES as well as by what organism it comes from.
// Each entry gives the display name and its sort order; the cell's own `cat` is the
// second-level header. Anything unmapped falls into "Other".
const USE_SECTION = {
  Nervous: 'Nervous & sensory', Sensory: 'Nervous & sensory', Motor: 'Nervous & sensory',
  Muscle: 'Muscle & skeleton', Skeletal: 'Muscle & skeleton',
  Immune: 'Immune & blood', Blood: 'Immune & blood', Defence: 'Immune & blood',
  Reproductive: 'Reproductive & development', Developmental: 'Reproductive & development', Stem: 'Reproductive & development',
  Endocrine: 'Endocrine & glandular', Glandular: 'Endocrine & glandular', Secretory: 'Endocrine & glandular',
  Digestive: 'Digestive & metabolic', Metabolic: 'Digestive & metabolic', Storage: 'Digestive & metabolic',
  Kidney: 'Kidney & excretory', Excretory: 'Kidney & excretory',
  Respiratory: 'Respiratory', Lung: 'Respiratory',
  Vascular: 'Circulatory & vascular', Circulatory: 'Circulatory & vascular',
  Skin: 'Skin, lining & connective', 'Skin & epithelia': 'Skin, lining & connective', Epithelial: 'Skin, lining & connective',
  Connective: 'Skin, lining & connective', 'Connective & bone': 'Skin, lining & connective',
  Organs: 'Organs & composite tissues',
  Leaf: 'Plant tissues', Root: 'Plant tissues', Flower: 'Plant tissues', Seed: 'Plant tissues',
  'Ground tissue': 'Plant tissues', Meristem: 'Plant tissues', Algae: 'Plant tissues',
  Bacteria: 'Microbes & viruses', Archaea: 'Microbes & viruses', Protist: 'Microbes & viruses', Protists: 'Microbes & viruses',
  Fungi: 'Microbes & viruses', Fungus: 'Microbes & viruses', Virus: 'Microbes & viruses', Viruses: 'Microbes & viruses',
  'Cell line': 'Lab & model systems', 'Cell lines': 'Lab & model systems', 'Model organism': 'Lab & model systems', 'Classic specimens': 'Lab & model systems',
  // A few cells carry an organism name as their category rather than a function.
  Fish: 'Other animal tissues', Amphibian: 'Other animal tissues', Bird: 'Other animal tissues', Invertebrate: 'Other animal tissues',
};
const USE_ORDER = {
  'Nervous & sensory': 0, 'Muscle & skeleton': 1, 'Circulatory & vascular': 2, 'Immune & blood': 3,
  'Respiratory': 4, 'Digestive & metabolic': 5, 'Kidney & excretory': 6, 'Endocrine & glandular': 7,
  'Skin, lining & connective': 8, 'Reproductive & development': 9, 'Organs & composite tissues': 10,
  'Plant tissues': 11, 'Other animal tissues': 12, 'Microbes & viruses': 13, 'Lab & model systems': 14, 'Other': 15,
};
const useSecOf = (c) => USE_SECTION[c.cat] || 'Other';
// The raw `cat` field has a few near-duplicate spellings; fold them so the by-category
// view shows one clean section per real category.
const CAT_CANON = {
  Fungus: 'Fungi', Protist: 'Protists', Virus: 'Viruses', 'Cell line': 'Cell lines',
  'Skin & epithelia': 'Skin', 'Connective & bone': 'Connective',
};
const catOf = (c) => CAT_CANON[c.cat] || c.cat || 'Other';
// Grouping axis for the cell list: by organism ('species', default), by functional system
// ('use'), or by the cell's own fine-grained category ('cat').
let groupMode = 'species';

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
// `amphibian` is normalised to the `amphib` key the group tables use.
const grp = (c) => (c.kingdomName === 'fungus' ? 'fungus' : c.group === 'amphibian' ? 'amphib' : c.group);

function cellItems() {
  const reg = app.reg;
  const byUse = groupMode === 'use', byCat = groupMode === 'cat';
  // For the by-category view, order sections alphabetically by category name.
  const catOrder = byCat ? (() => { const m = {}; [...new Set(reg.cells.map(catOf))].sort((a, b) => a.localeCompare(b)).forEach((c, i) => { m[c] = i; }); return m; })() : null;
  const sectionOf = (c) => byUse ? useSecOf(c) : byCat ? catOf(c) : (SECTION_OF[grp(c)] || 'Other');
  const catHeadOf = (c) => byUse ? `${useSecOf(c)} — ${GROUP_NAME[grp(c)] || grp(c)}`
    : byCat ? `${catOf(c)} — ${GROUP_NAME[grp(c)] || grp(c)}`
    : `${GROUP_NAME[grp(c)] || grp(c)} — ${c.cat}`;
  const orderOf = (c) => byUse ? (USE_ORDER[useSecOf(c)] ?? 14) * 10000 + (GROUP_ORDER[grp(c)] ?? 9) * 100
    : byCat ? (catOrder[catOf(c)] ?? 99) * 10000 + (GROUP_ORDER[grp(c)] ?? 9) * 100
    : (SECTION_ORDER[SECTION_OF[grp(c)] || 'Other'] ?? 4) * 10000 + (GROUP_ORDER[grp(c)] ?? 9) * 100;
  const items = reg.cells.map((c) => ({
    id: c.id, name: c.name, sub: `${fmtNum(c.size.value)} µm · ${c.cat}`,
    // Species: section = kind of life. Use: section = functional system. Category: the cell's own cat.
    section: sectionOf(c), cat: catHeadOf(c), order: orderOf(c),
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
  // Group-by toggle: lets the cell list be organised by organism or by function.
  const groupHost = document.getElementById('paletteGroup') || (() => { const el = h('div', { id: 'paletteGroup' }); chipHost.before(el); return el; })();
  groupHost.innerHTML = '';
  chipHost.innerHTML = '';
  if (current === 'cells') {
    groupHost.style.display = 'flex';
    groupHost.className = 'group-toggle';
    groupHost.append(h('span', { class: 'gt-lab' }, 'Group by'));
    for (const g of [{ id: 'species', label: '🧬 Species' }, { id: 'use', label: '⚙ Use' }, { id: 'cat', label: '🗂 Category' }]) {
      groupHost.append(h('button', { class: 'gt-btn' + (groupMode === g.id ? ' on' : ''), onclick: () => { groupMode = g.id; render(); } }, g.label));
    }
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
  } else { chipHost.style.display = 'none'; groupHost.style.display = 'none'; }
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
