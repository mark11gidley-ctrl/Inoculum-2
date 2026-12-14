// SANDBOX TOOLS, PACK 4 — a fourth hand of instruments that act on single cells: pulse a
// cell with electroporation, push it into quiescence, drive it to differentiate, or stress it
// to watch its response. The biology lives in the sim; this module is just the interface.
import { app } from '../app.js';
import { h, esc, toast, openModal } from './dom.js';
import { log } from './notebook.js';

const TOOLS = [
  { id: 'electroporate', kind: 'electroporate', name: 'Electroporate', glyph: '⚡', cat: 'Sandbox — probes',
    hint: 'Click a cell to pulse it: the membrane depolarises and briefly opens to let molecules in.',
    desc: 'Delivers a short electric pulse to the clicked cell, collapsing its membrane potential toward zero and transiently permeabilising it — the trick used in the lab to force DNA or dyes into cells. Watch the voltage spike and recover.' },
  { id: 'quiesce', kind: 'quiesce', name: 'Send to quiescence (G0)', glyph: '⏸️', cat: 'Sandbox — handling',
    hint: 'Click a cell to drop it out of the cycle into a resting G0 state.',
    desc: 'Pushes the clicked cell out of the division cycle into quiescence (G0), the resting state most cells in the body actually sit in. It stops dividing but stays alive and can be woken again.' },
  { id: 'differentiate', kind: 'differentiate', name: 'Differentiate', glyph: '🧬', cat: 'Sandbox — handling',
    hint: 'Click a cell to drive it to its mature, specialised state.',
    desc: 'Commits the clicked cell to its mature, specialised fate. A differentiated cell takes on its final job and usually stops dividing — the one-way step that turns a stem cell into a working tissue cell.' },
  { id: 'stress', kind: 'stress', name: 'Stress probe', glyph: '🌡️', cat: 'Sandbox — probes',
    hint: 'Click a cell to apply a sub-lethal stress and watch its response.',
    desc: 'Applies a sub-lethal jolt of stress to the clicked cell — raising its stress signal and drawing down its ATP — so you can watch it mount a stress response, recover, or (if pushed too far) tip toward death.' },
];

export function installSandbox4(app) {
  const reg = app.reg;
  const used = (id) => app.visited?.add('sb4-' + id + '-used');

  for (const t of TOOLS) {
    app.tools.push({
      id: 'sb4-' + t.id, name: t.name, sub: t.hint.slice(0, 60), cat: t.cat, glyph: t.glyph, color: '#f6ad55',
      tip: () => `<b>${esc(t.name)}</b><div>${esc(t.desc)}</div>`,
      activate: () => app.setTool({ kind: t.kind, sb4Id: t.id }),
      info: () => openModal(t.glyph + ' ' + t.name, h('div', {}, h('p', {}, t.desc), h('p', { class: 'insp-sub' }, t.hint))),
      isOn: () => app.tool.sb4Id === t.id,
    });
  }

  app.toolHint = chainHint(app.toolHint, (tool) => {
    if (!tool.sb4Id) return null;
    const t = TOOLS.find((x) => x.id === tool.sb4Id); if (!t) return null;
    return `${t.glyph} <b>${esc(t.name)}</b> — ${esc(t.hint)} <span class="kbd">Esc</span> to stop.`;
  });

  const H = app.toolHandlers;
  const cellAt = (x, y) => app.world.cellAt(x, y);

  H.electroporate = (x, y) => {
    const c = cellAt(x, y); if (!c || !c.alive) return;
    c.vm = 0; c.stim = Math.max(c.stim || 0, 1);
    used('electroporate');
    app.world.burst(c.x, c.y, [1, 0.9, 0.3], 18, 30, 1.6);
    log(`Electroporated ${reg.cell(c.type).name} #${c.id} — membrane depolarised to 0 mV and permeabilised`, 'act');
    toast('Pulse delivered');
    app.refreshInspector?.(true);
  };

  H.quiesce = (x, y) => {
    const c = cellAt(x, y); if (!c || !c.alive) return;
    c.flags = c.flags || {}; c.flags.quiescent = true;
    used('quiesce');
    app.world.burst(c.x, c.y, [0.6, 0.7, 0.9], 12, 20, 1.3);
    log(`${reg.cell(c.type).name} #${c.id} sent into quiescence (G0)`, 'act');
    toast('Cell resting in G0');
    app.refreshInspector?.(true);
  };

  H.differentiate = (x, y) => {
    const c = cellAt(x, y); if (!c || !c.alive) return;
    c.flags = c.flags || {}; c.flags.differentiated = true; c.flags.quiescent = true;
    used('differentiate');
    app.world.burst(c.x, c.y, [0.5, 0.9, 0.7], 14, 24, 1.5);
    log(`${reg.cell(c.type).name} #${c.id} driven to its differentiated state`, 'act');
    toast('Cell differentiated');
    app.refreshInspector?.(true);
  };

  H.stress = (x, y) => {
    const c = cellAt(x, y); if (!c || !c.alive) return;
    c.stim = Math.max(c.stim || 0, 0.8);
    c.atp = Math.max(0, (c.atp ?? 1) - 0.3);
    used('stress');
    app.world.burst(c.x, c.y, [1, 0.6, 0.3], 14, 24, 1.4);
    log(`Stressed ${reg.cell(c.type).name} #${c.id} — stress signal up, ATP drawn down`, 'warn');
    toast('Sub-lethal stress applied');
    app.refreshInspector?.(true);
  };
}

function chainHint(prev, mine) { return (tool) => mine(tool) ?? (prev ? prev(tool) : null); }
