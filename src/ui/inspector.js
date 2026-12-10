// Right-hand inspector: live physiology of the selected cell, or a world summary.
import { app } from '../app.js';
import { h, infoV, fmtNum, fmtConc, fmtTime, fmtDur, attachTip, esc } from './dom.js';
import { nernst } from '../sim/models.js';
import { V, mmToMgdl } from '../data/values.js';
import { srcText } from '../data/sources.js';

let root, lastKey = '';
export function initInspector() { root = document.getElementById('inspector'); refreshInspector(true); }

function kv(rows) {
  const g = h('div', { class: 'kv' });
  for (const r of rows) { if (!r) continue; g.append(h('span', { class: 'k' }, r[0]), h('span', { class: 'v' }, r[1]), r[2] || h('span')); }
  return g;
}
const infoText = (html) => { const el = h('span', { class: 'info', tabindex: 0 }, 'i'); attachTip(el, html); return el; };

export function refreshInspector(force = false) {
  if (!root) return;
  const c = app.selected();
  const key = c ? c.id + ':' + Math.round(app.world.time * 4) : 'world:' + Math.round(app.world.time);
  if (!force && key === lastKey) return;
  lastKey = key;
  root.innerHTML = '';
  if (!c) return worldSummary();
  const t = app.world.typeOf(c), P = t.phys, L = c.local || app.world.env.local(c.x, c.y);
  root.append(
    h('div', { class: 'row' }, h('div', { class: 'insp-title' }, t.name),
      t.simplified ? h('span', { class: 'badge simp', title: t.simplified }, 'Simplified') : null,
      t.uncertain ? h('span', { class: 'badge unc', title: 'Uncertain: ' + t.uncertain }, 'Uncertain') : null),
    h('div', { class: 'insp-sub' }, `${t.organism || ''} · ${t.cat} · cell #${c.id}`),
  );
  const hp = Math.max(0, c.health);
  root.append(h('div', { class: 'row', style: { justifyContent: 'space-between' } }, h('span', {}, c.alive ? 'Health' : `Dead — ${c.deathMode}`), h('span', { class: 'mono' }, c.alive ? (hp * 100).toFixed(0) + '%' : '')));
  root.append(h('div', { class: 'bar' }, h('i', { style: { width: (c.alive ? hp * 100 : 0) + '%' } })));
  if (!c.alive && c.deathWhy) root.append(h('div', { class: 'chip bad', style: { margin: '2px 0 6px' } }, c.deathWhy));
  const isVirus = t.kingdomName === 'virus';
  const atpmM = c.atp * (P.atp ? P.atp.value : 3);
  const ek = nernst(1, L.ko, c.ki, L.temp), ena = nernst(1, L.nao, c.nai, L.temp);
  const vmModel = P.vmFixed !== undefined ? 'Fixed by electrogenic pumps (H⁺-ATPase / proton motive force), scaled by ATP' : 'Goldman–Hodgkin–Katz equation using the cell\'s live ion concentrations and permeability ratios (P_K : P_Na : P_Cl = ' + `${P.perm.k} : ${P.perm.na} : ${P.perm.cl}).`;
  root.append(kv([
    ['Real size', `${fmtNum(t.size.value)} ${t.size.unit}`, infoV(t.size)],
    !isVirus && ['Membrane potential', `${c.vm.toFixed(1)} mV`, infoV(P.vm, `Live value from model: ${vmModel}`)],
    !isVirus && ['ATP', `${atpmM.toFixed(2)} mM`, infoV(P.atp, P.mito ? 'Produced by glycolysis + oxidative phosphorylation (mitochondria).' : 'No mitochondria: glycolysis only.')],
    !isVirus && P.vmFixed === undefined && ['[Na⁺] in / out', `${c.nai.toFixed(1)} / ${L.nao.toFixed(0)} mM`, infoText(`E<sub>Na</sub> (Nernst) = <b>${ena.toFixed(1)} mV</b><div class="src">Nernst equation; Alberts Table 11-1 typical values: in 5–15, out 145 mM</div>`)],
    !isVirus && P.vmFixed === undefined && ['[K⁺] in / out', `${c.ki.toFixed(0)} / ${L.ko.toFixed(1)} mM`, infoText(`E<sub>K</sub> (Nernst) = <b>${ek.toFixed(1)} mV</b><div class="src">Nernst equation; Alberts Table 11-1: in 140, out 5 mM</div>`)],
    !isVirus && ['Volume (V/V₀)', c.vol.toFixed(2), infoText(`Boyle–van 't Hoff osmotic volume. Outside: <b>${L.osm.toFixed(0)} mOsm/L</b>, cell adapted to ${P.osmo.in0} mOsm/L.${P.osmo.wall ? ' Cell wall limits swelling (turgor).' : ` Lyses above V/V₀ ≈ ${P.osmo.lyse}.`}<div class="src">Model: Boyle–van 't Hoff; RBC lysis threshold from osmotic fragility (Guyton & Hall)</div>`)],
    ['Cell-cycle phase', c.phase + (c.mitosis > 0 ? ` (mitosis ${(c.mitosis * 100) | 0}%)` : '') + (c.flags.binucleate ? ' · binucleate' : ''), infoText(P.cycle ? `Phase lengths (h): G1 ${P.cycle.G1}, S ${P.cycle.S}, G2 ${P.cycle.G2}, M ${P.cycle.M}<div class="src">${esc(srcText('alberts'))} (24 h mammalian cycle, Fig. 17-4)</div>` : t.phys.growth ? `Binary fission; doubling ≈ ${t.phys.growth.doubling} min under optimal conditions.` : 'G0: does not divide (post-mitotic or quiescent).')],
    c.growthRate !== undefined && ['Growth rate', c.growthRate > 0 ? `doubling ${(Math.LN2 / c.growthRate / 60).toFixed(1)} min` : 'not growing', infoText('Monod kinetics × cardinal temperature model (Rosso CTMI) × pH factor.')],
    ['Age / lifespan', `${fmtTime(c.age)} / ${fmtDur(P.lifespan)}`, P.lifespan ? infoV(P.lifespan) : null],
    P.speed && P.speed.value > 0 && ['Speed (typical)', `${fmtNum(P.speed.value)} µm/s`, infoV(P.speed)],
    ['Local temperature', `${L.temp.toFixed(1)} °C`, null],
    ['Local pH / osmolarity', `${L.pH.toFixed(2)} / ${L.osm.toFixed(0)}`, null],
    ['Local glucose', `${L.glucose.toFixed(2)} mM (${mmToMgdl(L.glucose).toFixed(0)} mg/dL)`, null],
  ]));
  root.append(h('div', { class: 'sec' }, 'Function'), h('div', {}, t.func || ''));
  root.append(h('div', { class: 'sec' }, 'Organelles & structures'), h('div', { class: 'chips' }, ...(t.organelles || []).map((o) => h('span', { class: 'chip' }, o))));
  const inf = c.infections || [];
  root.append(h('div', { class: 'sec' }, 'Infections'), inf.length ? h('div', { class: 'chips' }, ...inf.map((f) => h('span', { class: 'chip bad' }, `${app.reg.cell(f.agent)?.name || f.agent} ${(f.progress * 100) | 0}%`))) : h('div', { class: 'insp-sub' }, 'none'));
  const hits = c.fx ? c.fx.hits : [];
  const byChem = {};
  for (const x of hits) (byChem[x.chem] ||= []).push(x);
  root.append(h('div', { class: 'sec' }, 'Active chemicals / drugs on this cell'),
    Object.keys(byChem).length ? h('div', { class: 'chips' }, ...Object.entries(byChem).map(([id, arr]) => {
      const ch = app.reg.chem(id);
      const el = h('span', { class: 'chip good' }, `${ch?.name || id}: ${arr.map((a) => `${a.kind}${a.target ? ' @' + a.target : ''} ${(a.h * 100) | 0}%`).join(', ')}`);
      attachTip(el, `<b>${esc(ch?.name || id)}</b> local ${fmtConc(L.chems?.[id] || 0)}<div>${esc(ch?.mechanism || '')}</div>`);
      return el;
    })) : h('div', { class: 'insp-sub' }, 'none acting (a chemical only acts if this cell has its target)'));
  const flags = Object.entries(c.flags || {}).filter(([, v]) => v).map(([k]) => k);
  const muts = c.mutations || [];
  if (flags.length || muts.length || Object.keys(c.resist || {}).length) root.append(h('div', { class: 'sec' }, 'Genotype / state'), h('div', { class: 'chips' }, ...flags.map((f) => h('span', { class: 'chip' }, f)), ...muts.map((m) => h('span', { class: 'chip bad' }, m)), ...Object.entries(c.resist || {}).map(([k, v]) => h('span', { class: 'chip bad' }, `${k} resistance ×${v}`))));
  root.append(h('div', { class: 'sec' }, 'Molecular targets present'), h('div', { class: 'chips' }, ...t.targets.slice(0, 40).map((x) => h('span', { class: 'chip' }, x))));
  if (t.fact) root.append(h('div', { class: 'fact' }, '💡 ', t.fact));
  root.append(h('div', { class: 'row', style: { marginTop: '8px' } },
    h('button', { class: 'btn sm', onclick: () => app.emit('explore3d', t.id) }, '🧊 3D Explorer'),
    h('button', { class: 'btn sm', onclick: () => app.emit('encyclopedia', { kind: 'cell', id: t.id }) }, '📖 Encyclopedia'),
    h('button', { class: 'btn sm', onclick: () => app.emit('focusSelected') }, '🎯 Focus'),
    h('button', { class: 'btn sm danger', onclick: () => { app.world.remove(c); app.selectedId = null; refreshInspector(true); } }, '🗑 Remove')));
  app.emit('inspectorRender', { root, cell: c, type: t });
}

function worldSummary() {
  const w = app.world, e = w.env;
  const { live, dead } = w.counts();
  const nLive = Object.values(live).reduce((a, b) => a + b, 0), nDead = Object.values(dead).reduce((a, b) => a + b, 0);
  root.append(h('div', { class: 'insp-title' }, 'Dish overview'), h('div', { class: 'insp-sub' }, `${e.m.name} · ${(w.size / 1000).toFixed(1)} × ${(w.size / 1000).toFixed(1)} mm field · sim time ${fmtTime(w.time)}`));
  root.append(kv([
    ['Temperature', `${e.temp.toFixed(1)} °C`, infoV(V(37, '°C', [36.1, 37.2], 'guyton', 'normal human body temperature'))],
    ['pH (medium)', e.pH.toFixed(2), infoV(V(7.4, '', [7.35, 7.45], 'guyton', 'normal arterial blood; computed here by Henderson–Hasselbalch (pKa 6.1, CO₂ solubility 0.03 mM/mmHg)'))],
    ['pCO₂', `${e.pco2.toFixed(1)} mmHg (${(e.pco2 / 7.6).toFixed(1)} %)`, null],
    ['Osmolarity', `${e.osm.toFixed(0)} mOsm/L`, infoV(V(290, 'mOsm/kg', [275, 295], 'guyton', 'plasma'))],
    ['Glucose', `${e.glucose.toFixed(2)} mM (${mmToMgdl(e.glucose).toFixed(0)} mg/dL)`, infoV(V(90, 'mg/dL', [70, 100], 'tietz', 'fasting plasma glucose'))],
    ['O₂', `${e.o2.toFixed(0)} mmHg`, null],
    ['Light (PAR)', `${e.light.toFixed(0)} µmol/m²/s`, null],
    ['Living / dead cells', `${nLive} / ${nDead}`, null],
    ['Births / deaths', `${w.births} / ${w.deaths}`, null],
  ]));
  const chems = [...e.grids.keys()];
  if (chems.length) root.append(h('div', { class: 'sec' }, 'Chemicals in dish (mean / max)'), kv(chems.map((id) => [app.reg.chem(id)?.name || id, `${fmtConc(e.mean(id))} / ${fmtConc(e.max(id))}`, null])));
  root.append(h('div', { class: 'sec' }, 'Populations'), kv(Object.entries(live).sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => [app.reg.cell(k)?.name || k, `${v}${dead[k] ? ' (+' + dead[k] + ' dead)' : ''}`, null])));
  if (w.capHit) root.append(h('div', { class: 'chip bad' }, `Render cap of ${w.maxCells} cells reached — further divisions are not shown (real cultures reach ~10⁹ cells/mL).`));
  root.append(h('div', { class: 'fact' }, 'Click a cell to inspect it. Pick a cell type on the left and click (or drag) into the dish to add it. Scroll to zoom, drag to pan.'));
  app.emit('inspectorRender', { root, cell: null });
}
