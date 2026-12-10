// COMPARE MODE: up to 4 cell types side by side at true relative scale + a differences table.
import { h, fmtNum, openModal } from './dom.js';
import { drawCellIcon } from '../render/icons.js';
import { toSeconds } from '../sim/cellsim.js';

const KING = { animal: 'Animal (eukaryote)', plant: 'Plant (eukaryote)', bacteria: 'Bacterium (prokaryote)', archaea: 'Archaeon (prokaryote)', fungus: 'Fungus (eukaryote)', protist: 'Protist (eukaryote)', virus: 'Virus (not a cell)' };
const has = (t, re) => (t.organelles || []).some((o) => re.test(o));
const yes = (b) => (b ? '✔' : '—');

export const COMPARE_ROWS = [
  ['Organism', (t) => t.organism || '—'],
  ['Domain / kingdom', (t) => KING[t.kingdomName] || t.kingdomName],
  ['Size', (t) => `${fmtNum(t.size.value)} ${t.size.unit}`],
  ['Volume upper bound (sphere of that diameter)', (t) => { const r = t.size.value / 2; const v = (4 / 3) * Math.PI * r ** 3; return v > 1e5 ? `${(v / 1e6).toPrecision(2)} nL` : `${fmtNum(v)} fL`; }],
  ['Nucleus', (t) => (t.kingdomName === 'virus' ? 'no (not a cell)' : ['bacteria', 'archaea'].includes(t.kingdomName) ? 'no — nucleoid' : t.style?.nuc > 0 ? 'yes' : 'none at maturity')],
  ['Mitochondria', (t) => yes(t.phys.mito && t.kingdomName !== 'virus')],
  ['Chloroplasts', (t) => yes((t.style?.chl || 0) > 0.05 && !['bacteria'].includes(t.kingdomName)) + (t.kingdomName === 'bacteria' && t.style?.chl ? ' (thylakoids, no chloroplast)' : '')],
  ['Cell wall', (t) => (t.kingdomName === 'plant' ? 'cellulose' : t.kingdomName === 'fungus' ? 'chitin + glucan' : t.kingdomName === 'bacteria' ? (t.gram === '+' ? 'thick peptidoglycan' : t.gram === 'acid-fast' ? 'mycolic acid + peptidoglycan' : 'thin peptidoglycan + outer membrane') : t.kingdomName === 'archaea' ? 'S-layer' : t.kingdomName === 'virus' ? 'capsid' + (t.style?.fam === 13 ? ' + envelope' : '') : 'none')],
  ['Large central vacuole', (t) => yes((t.style?.vac || 0) > 0.4)],
  ['Gram stain', (t) => t.gram || '—'],
  ['Resting potential', (t) => (t.phys.vm ? `${t.phys.vm.value} mV` : '—')],
  ['Motility', (t) => (t.phys.speed && t.phys.speed.value > 0 ? `${fmtNum(t.phys.speed.value)} µm/s` : 'non-motile')],
  ['Doubling / cycle', (t) => (t.phys.growth ? `${fmtNum(t.phys.growth.doubling)} min (optimal)` : t.phys.cycle ? `${Object.values(t.phys.cycle).reduce((a, b) => a + b, 0)} h cycle` : '—')],
  ['Lifespan', (t) => (t.phys.lifespan ? `${fmtNum(t.phys.lifespan.value)} ${t.phys.lifespan.unit}` : '—')],
  ['Bursts in distilled water?', (t) => (t.kingdomName === 'virus' ? '—' : t.phys.osmo.wall ? 'no (wall)' : t.behaviors.includes('contractileVacuole') ? 'no (contractile vacuole)' : 'yes')],
  ['Key structures', (t) => (t.organelles || []).slice(0, 4).join('; ')],
  ['Function', (t) => t.func || ''],
];

export function compareTable(types) {
  return h('table', { class: 't' },
    h('thead', {}, h('tr', {}, h('th', {}, ''), ...types.map((t) => h('th', {}, t.name)))),
    h('tbody', {}, ...COMPARE_ROWS.map(([label, fn]) => {
      const vals = types.map((t) => String(fn(t)));
      const differs = new Set(vals).size > 1;
      return h('tr', { class: differs ? 'diff' : '' }, h('td', {}, h('b', {}, label)), ...vals.map((v) => h('td', {}, v)));
    })));
}

// true-scale drawing: every cell is drawn with the same µm → px factor
function drawScale(cv, types) {
  const W = cv.width, H = cv.height, g = cv.getContext('2d');
  g.clearRect(0, 0, W, H);
  const maxS = Math.max(...types.map((t) => t.size.value));
  const slot = W / types.length;
  const pxPerUm = Math.min((slot * 0.8) / maxS, (H * 0.7) / maxS);
  types.forEach((t, i) => {
    const d = Math.max(t.size.value * pxPerUm, 0.6);
    const cx = slot * (i + 0.5), cy = H * 0.45;
    if (d >= 6) {
      const ic = document.createElement('canvas'); const sz = Math.ceil(d / 0.72);
      drawCellIcon(ic, t, Math.max(8, Math.min(2048, sz)));
      g.drawImage(ic, cx - sz / 2, cy - sz / 2, sz, sz);
    } else { g.fillStyle = '#9fe'; g.beginPath(); g.arc(cx, cy, Math.max(0.6, d / 2), 0, 7); g.fill(); g.strokeStyle = '#9fe8'; g.beginPath(); g.arc(cx, cy, 8, 0, 7); g.stroke(); }
    g.fillStyle = getComputedStyle(document.body).getPropertyValue('--fg') || '#ddd'; g.font = '12px system-ui'; g.textAlign = 'center';
    g.fillText(t.name.length > 28 ? t.name.slice(0, 27) + '…' : t.name, cx, H - 26);
    g.fillText(`${fmtNum(t.size.value)} µm${d < 6 ? ' (too small to see at this scale)' : ''}`, cx, H - 10);
  });
  // scale bar
  let L = Math.pow(10, Math.floor(Math.log10(maxS / 3))); if (L * pxPerUm < 40) L *= 5;
  g.fillStyle = '#fff'; g.fillRect(12, 14, L * pxPerUm, 4); g.font = '11px system-ui'; g.textAlign = 'left'; g.fillText(`${fmtNum(L)} µm`, 12, 32);
}

export function installCompare(app) {
  const open = (ids) => {
    const reg = app.reg;
    let sel = (ids || [app.selected()?.type || 'rbc', 'fishRBC', 'frogRBC', 'ecoli']).slice(0, 4);
    const body = h('div', {});
    const pickers = h('div', { class: 'row' });
    const cv = h('canvas', { class: 'bench', width: 900, height: 300 });
    const tableBox = h('div', {});
    const groups = {};
    for (const c of reg.cells) (groups[c.group] ||= []).push(c);
    const mkSel = (i) => {
      const s = h('select', { 'aria-label': 'Cell ' + (i + 1), onchange: (e) => { sel[i] = e.target.value; refresh(); } },
        h('option', { value: '' }, '— none —'),
        ...Object.entries(groups).map(([g, list]) => h('optgroup', { label: g }, ...list.map((c) => h('option', { value: c.id, selected: sel[i] === c.id }, c.name)))));
      return s;
    };
    const refresh = () => {
      const types = sel.filter(Boolean).map((id) => reg.cell(id)).filter(Boolean);
      drawScale(cv, types.length ? types : [reg.cell('rbc')]);
      tableBox.innerHTML = ''; tableBox.append(compareTable(types));
    };
    for (let i = 0; i < 4; i++) pickers.append(mkSel(i));
    const place = h('button', { class: 'btn primary', onclick: () => {
      const types = sel.filter(Boolean).map((id) => reg.cell(id));
      const w = app.world, gap = Math.max(...types.map((t) => t.size.value)) * 1.4;
      const x0 = w.size / 2 - (gap * (types.length - 1)) / 2, y = w.size / 2;
      for (const [i, t] of types.entries()) { const c = w.spawn(t.id, x0 + gap * i, y, { angle: 0, z: 0 }); if (c) c.fixed = true; }
      app.zoomTo(w.size / 2, y, Math.min(400, (document.getElementById('center').clientWidth || 900) / (gap * types.length * 1.2)));
      app.log(`Compare: placed ${types.map((t) => t.name).join(', ')} side by side at true scale`, 'act');
      close();
    } }, 'Place side-by-side in the dish');
    body.append(h('p', { class: 'muted' }, 'All cells drawn with the same µm-per-pixel scale. Rows that differ are highlighted.'), pickers, cv, h('div', { class: 'row' }, place), tableBox);
    const close = openModal('⚖ Compare cells (true scale)', body, { wide: true });
    refresh();
  };
  app.openCompare = open;
  app.tools.push({ id: 'compare', name: 'Compare mode', sub: 'Side by side at true scale', cat: 'Workbenches', glyph: '⚖', color: '#f6ad55', activate: () => open() });
  app.keyHandlers = app.keyHandlers || {};
  app.keyHandlers.c = () => open();
}
