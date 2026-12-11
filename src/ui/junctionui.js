// JUNCTION UI — reads out the cell–cell junctions in the inspector, a world-level summary,
// an on/off toggle for drawing them, and a reference card explaining each kind.
import { h, esc, attachTip, openModal } from './dom.js';
import { JUNCTIONS, bondsOf, junctionSummary, kitOf } from '../sim/junctions.js';
import { srcText } from '../data/sources.js';

export function installJunctionUI(app) {
  const reg = app.reg;
  app.showJunctions = true;

  // top-bar toggle + reference
  const vc = document.getElementById('viewControls');
  if (vc) {
    const btn = h('button', { class: 'btn on', title: 'Show / hide cell–cell junctions', onclick: (e) => { app.showJunctions = !app.showJunctions; e.currentTarget.classList.toggle('on', app.showJunctions); } }, '🔗');
    vc.append(btn);
  }

  app.tools.push({ id: 'junctions', name: 'Junctions guide', sub: 'Every cell–cell connection, explained', cat: 'Sandbox — junctions', glyph: '🔗', color: '#4fd1c5', activate: () => guide(app), info: () => guide(app) });

  app.keyHandlers = app.keyHandlers || {};
  app.keyHandlers.j = () => { app.showJunctions = !app.showJunctions; const b = document.querySelector('#viewControls .btn[title^="Show / hide"]'); b && b.classList.toggle('on', app.showJunctions); };

  // inspector add-on
  app.on('inspectorRender', ({ root, cell, type }) => {
    if (cell) cellJunctions(app, root, cell, type);
    else worldJunctions(app, root);
  });
}

function strTxt(pn) { return pn >= 1e6 ? (pn / 1e6).toFixed(1) + ' µN' : pn >= 1000 ? (pn / 1000).toFixed(pn >= 1e5 ? 0 : 1) + ' nN' : pn.toFixed(0) + ' pN'; }

function cellJunctions(app, root, c, type) {
  const w = app.world;
  const kit = kitOf(type);
  const bonds = bondsOf(w, c);
  root.append(h('div', { class: 'sec' }, 'Cell–cell junctions'));
  if (!kit.kit.size && !kit.apc && !kit.tcell) { root.append(h('div', { class: 'insp-sub' }, 'This cell type does not build cell–cell junctions.')); return; }
  const canBuild = [...kit.kit];
  if (canBuild.length) root.append(h('div', { class: 'insp-sub' }, 'Can build: ' + canBuild.map((j) => JUNCTIONS[j].name).join(', ') + (kit.cad ? ` · ${kit.cad}-cadherin` : '')));
  if (!bonds.length) { root.append(h('div', { class: 'chip' }, 'not currently connected')); return; }
  const byType = {};
  for (const b of bonds) (byType[b.type] ||= []).push(b);
  const chips = h('div', { class: 'chips' });
  for (const [t, arr] of Object.entries(byType)) {
    const J = JUNCTIONS[t];
    const mat = arr.reduce((s, b) => s + (b.maturity ?? 1), 0) / arr.length;
    const col = J.color.map((v) => (v * 255) | 0);
    const extra = t === 'gap' || t === 'plasmodesma' ? ` · ${(arr.reduce((s, b) => s + (b.open ?? 1), 0) / arr.length * 100) | 0}% open` : '';
    const el = h('span', { class: 'chip', style: { borderColor: `rgb(${col[0]},${col[1]},${col[2]})` } }, `${J.name} ×${arr.length}${extra}`);
    attachTip(el, `<b>${esc(J.name)}</b><div>${esc(J.protein)}</div><div>${esc(J.about)}</div><div class="src">holds ≈${strTxt(J.strengthPn)} when mature · now ${(mat * 100) | 0}% mature · ${esc(srcText(J.src))}</div>`);
    chips.append(el);
  }
  root.append(chips);
  if (c.dye > 0.02) root.append(h('div', { class: 'chip good' }, `tracer dye ${(c.dye * 100) | 0}% — spreads through gap junctions`));
  if (c.flags.plasmid || (c.mutations || []).includes('R-plasmid')) root.append(h('div', { class: 'chip bad' }, 'carries a conjugative R-plasmid'));
}

function worldJunctions(app, root) {
  const s = junctionSummary(app.world);
  if (!s.n && !app.world.jStats.conjugations) return;
  root.append(h('div', { class: 'sec' }, 'Junctions in the dish'));
  if (!s.n) { root.append(h('div', { class: 'insp-sub' }, 'none right now')); }
  else {
    const kv = h('div', { class: 'kv' });
    for (const [t, n] of Object.entries(s.by).sort((a, b) => b[1] - a[1])) { kv.append(h('span', { class: 'k' }, JUNCTIONS[t]?.name || t), h('span', { class: 'v' }, String(n)), h('span')); }
    root.append(kv);
  }
  const st = app.world.jStats;
  const notes = [];
  if (st.coupled) notes.push(`${st.coupled} gap-/plasmodesma-coupled`);
  if (st.transmitted) notes.push(`${st.transmitted} signals crossed last step`);
  if (st.caWaves) notes.push(`${st.caWaves} calcium-wave triggers`);
  if (st.conjugations) notes.push(`${st.conjugations} plasmid transfers (conjugation)`);
  if (notes.length) root.append(h('div', { class: 'insp-sub' }, notes.join(' · ')));
  if (app.world.lastBreak && app.world.time - app.world.lastBreak.t < 10) root.append(h('div', { class: 'chip bad' }, `${JUNCTIONS[app.world.lastBreak.type]?.name}: ${app.world.lastBreak.why}`));
}

function guide(app) {
  const body = h('div', {});
  body.append(h('p', {}, 'Cells that touch do not just jostle — the right pairs build real connections that carry force, current, small molecules and even genes. Each is a bond with a strength in piconewtons that the right insult can break.'));
  const grid = h('div', { class: 'grid2' });
  for (const [id, J] of Object.entries(JUNCTIONS)) {
    const col = J.color.map((v) => (v * 255) | 0);
    grid.append(h('div', { class: 'card' },
      h('h4', { style: { color: `rgb(${col[0]},${col[1]},${col[2]})` } }, J.name),
      h('div', { class: 'insp-sub' }, J.protein),
      h('p', {}, J.about),
      h('div', { class: 'src' }, `holds ≈${strTxt(J.strengthPn)} · ${srcText(J.src)}`)));
  }
  body.append(grid);
  body.append(h('p', { class: 'insp-sub' }, 'Build junctions by hand with the 🔗 Build-junction tool, cut them with ✂️, pull on them with the 🎯 tension tweezers, and trace gap-junction coupling with the 💛 dye injector.'));
  openModal('🔗 Cell–cell junctions', body, { wide: true });
}
