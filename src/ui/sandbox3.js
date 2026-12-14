// SANDBOX TOOLS, PACK 3 — a third hand of instruments that act on single cells: revive a
// cell's vitality, mutate its DNA, force it to divide now, and tag a cell to follow it through
// the crowd. The biology all lives in the sim; this module is just the interface.
import { app } from '../app.js';
import { h, esc, toast, openModal } from './dom.js';
import { log } from './notebook.js';

const MUTATIONS = ['point mutation', 'missense mutation', 'frameshift', 'copy-number gain', 'splice-site variant', 'nonsense mutation'];

const TOOLS = [
  { id: 'heal', kind: 'heal', name: 'Revive / heal', glyph: '💚', cat: 'Sandbox — probes',
    hint: 'Click a cell to restore its health, refill its ATP and repair its DNA damage.',
    desc: 'A restorative probe: it tops the clicked cell\'s health and ATP back up and clears accumulated DNA damage, pulling a stressed or dying cell back from the brink so you can see whether it recovers.' },
  { id: 'mutate', kind: 'mutate', name: 'Mutagen (point hit)', glyph: '🧪', cat: 'Sandbox — probes',
    hint: 'Click a cell to add a random mutation to its genome.',
    desc: 'Introduces a single random mutation into the clicked cell — a point change, frameshift or copy-number gain — which is logged on the cell. Stack several and watch the mutation burden build, the first step toward transformation.' },
  { id: 'divide', kind: 'divide', name: 'Force division', glyph: '🔂', cat: 'Sandbox — handling',
    hint: 'Click a cell to make it divide immediately, by its own division mode.',
    desc: 'Triggers mitosis (or fission, budding or meiosis, whichever the cell uses) on demand, so you do not have to wait for the cycle. Useful for seeding a colony or watching a particular cell\'s division geometry.' },
  { id: 'tag', kind: 'tag', name: 'Tag / track', glyph: '🔖', cat: 'Sandbox — handling',
    hint: 'Click a cell to tag it with a number so you can follow it; click a tagged cell to clear it.',
    desc: 'Pins a numbered label to a cell and its descendants so you can keep track of one lineage as the dish fills. Click a tagged cell again to remove the label.' },
];

export function installSandbox3(app) {
  const reg = app.reg;
  app._tagN = 0;
  const used = (id) => app.visited?.add('sb3-' + id + '-used');

  for (const t of TOOLS) {
    app.tools.push({
      id: 'sb3-' + t.id, name: t.name, sub: t.hint.slice(0, 60), cat: t.cat, glyph: t.glyph, color: '#68d391',
      tip: () => `<b>${esc(t.name)}</b><div>${esc(t.desc)}</div>`,
      activate: () => app.setTool({ kind: t.kind, sb3Id: t.id }),
      info: () => openModal(t.glyph + ' ' + t.name, h('div', {}, h('p', {}, t.desc), h('p', { class: 'insp-sub' }, t.hint))),
      isOn: () => app.tool.sb3Id === t.id,
    });
  }

  app.toolHint = chainHint(app.toolHint, (tool) => {
    if (!tool.sb3Id) return null;
    const t = TOOLS.find((x) => x.id === tool.sb3Id); if (!t) return null;
    return `${t.glyph} <b>${esc(t.name)}</b> — ${esc(t.hint)} <span class="kbd">Esc</span> to stop.`;
  });

  const H = app.toolHandlers;
  const cellAt = (x, y) => app.world.cellAt(x, y);

  H.heal = (x, y) => {
    const c = cellAt(x, y); if (!c) return;
    c.alive = true; c.health = 1; c.atp = Math.max(c.atp || 0, 0.95); c.dna = 0;
    if (c.flags) { c.flags.quiescent = false; }
    c.stim = 0;
    used('heal');
    app.world.burst(c.x, c.y, [0.3, 0.95, 0.5], 16, 26, 1.6);
    log(`Revived ${reg.cell(c.type).name} #${c.id} — health and ATP restored, DNA repaired`, 'act');
    toast('Cell revived');
    app.refreshInspector?.(true);
  };

  H.mutate = (x, y) => {
    const c = cellAt(x, y); if (!c || !c.alive) return;
    const mut = MUTATIONS[(Math.random() * MUTATIONS.length) | 0];
    c.mutations = c.mutations || [];
    c.mutations.push(mut);
    c.dna = Math.min(1, (c.dna || 0) + 0.08);
    used('mutate');
    app.world.burst(c.x, c.y, [0.8, 0.5, 0.95], 14, 24, 1.5);
    log(`Mutagen hit ${reg.cell(c.type).name} #${c.id}: ${mut} (${c.mutations.length} total)`, 'warn');
    toast(`Mutation: ${mut}`);
    app.refreshInspector?.(true);
  };

  H.divide = (x, y) => {
    const c = cellAt(x, y); if (!c || !c.alive) return;
    const t = reg.cell(c.type);
    const d = app.world.divide ? app.world.divide(c, t) : null;
    used('divide');
    if (d) { app.world.burst(d.x, d.y, [0.5, 0.9, 0.7], 14, 24, 1.5); log(`Forced division of ${t.name} #${c.id} → #${d.id}`, 'act'); toast(`${t.name} divided`); }
    else toast('Could not divide (dish full or non-dividing cell)', 'warn');
  };

  H.tag = (x, y) => {
    const c = cellAt(x, y); if (!c) return;
    if (c.userTag) { log(`Removed tag #${c.userTag} from ${reg.cell(c.type).name} #${c.id}`, 'act'); c.userTag = 0; toast('Tag removed'); }
    else { c.userTag = ++app._tagN; used('tag'); app.world.burst(c.x, c.y, [1, 0.85, 0.3], 10, 18, 1.2); log(`Tagged ${reg.cell(c.type).name} #${c.id} as 🔖${c.userTag}`, 'act'); toast(`Tagged as #${c.userTag}`); }
    app.refreshInspector?.(true);
  };

  app.overlayHooks = app.overlayHooks || [];
  app.overlayHooks.push((g, toScreen, cam) => drawTags(app, g, toScreen, cam));
}

function chainHint(prev, mine) { return (tool) => mine(tool) ?? (prev ? prev(tool) : null); }

// Draw the numbered tags above any tagged cell, so a tracked lineage stands out in the crowd.
function drawTags(app, g, toScreen, cam) {
  const cells = app.world?.cells; if (!cells) return;
  g.save();
  g.font = 'bold 11px Consolas, monospace'; g.textAlign = 'center';
  for (const c of cells) {
    if (!c.userTag || !c.alive) continue;
    const s = toScreen(c.x, c.y);
    const r = Math.max(6, (c.r || 5) * cam.zoom);
    const label = '🔖' + c.userTag;
    const w = g.measureText(label).width;
    g.fillStyle = 'rgba(10,16,24,0.82)';
    g.fillRect(s.x - w / 2 - 3, s.y - r - 17, w + 6, 14);
    g.fillStyle = '#ffd89b';
    g.fillText(label, s.x, s.y - r - 6);
  }
  g.restore();
}
