// SANDBOX TOOLS — things you do TO the cells in the dish, not benches you open.
// Each is a click/drag tool: grab and move a cell, poke or slice it, pull on its junctions,
// wire two cells together or cut them apart, inject a tracer dye, drop a heating/cryo probe,
// a stimulating electrode, a micro-pump, a feeder or an oxygen line, draw a barrier wall,
// or wound the tissue. The physics and biology all live in the sim; this is the hand.
import { app } from '../app.js';
import { h, esc, toast, slider, openModal } from './dom.js';
import { log } from './notebook.js';
import { JUNCTIONS, tryLink, cutBondsOf, pullCell, bondsOf, kitOf, addBond } from '../sim/junctions.js';
import { DEVICE_TYPES, addDevice, removeDeviceNear, addWall } from '../sim/devices.js';
import { kill } from '../sim/cellsim.js';

// Default options per tool, editable in the little panel that appears when a tool is picked.
const OPTS = {
  heater: { temp: 55 }, cryo: { temp: -30 }, electrode: { hz: 1, r: 90 },
  pump: { chem: 'fmlp', rate: 2e-10 }, feeder: { rate: 2e-5 }, oxygen: { rate: 40 },
  pull: { force: 200000 }, dye: {}, wall: { w: 14 },
};

// The catalogue. kind is the tool-handler key; some are one-click, some drag.
const TOOLS = [
  { id: 'grab', kind: 'grab', name: 'Grab & move', glyph: '✋', cat: 'Sandbox — handling', drag: true,
    hint: 'Drag a cell to reposition it. Its junctions stretch and, if pulled too far, tear.',
    desc: 'Pick a cell up and move it. Anything it is joined to comes along until the bonds give way.' },
  { id: 'pin', kind: 'pin', name: 'Pin / unpin', glyph: '📌', cat: 'Sandbox — handling',
    hint: 'Click a cell to fix it in place (or release it). Pinned cells ignore flow and gravity.',
    desc: 'Fixes a cell to the dish floor, like an adherent cell gripping the substrate. Click again to free it.' },
  { id: 'poke', kind: 'poke', name: 'Microneedle', glyph: '📍', cat: 'Sandbox — handling',
    hint: 'Click a cell to puncture its membrane — it leaks and dies by necrosis, spilling damage signals.',
    desc: 'A sharp glass needle. Puncturing a cell lyses it mechanically; neutrophils will follow the damage signals it spills.' },
  { id: 'scalpel', kind: 'scalpel', name: 'Cut junctions', glyph: '✂️', cat: 'Sandbox — handling',
    hint: 'Click a cell to sever every junction holding it to its neighbours.',
    desc: 'Micro-dissection: cleanly cuts all the cell–cell junctions on one cell without killing it, so you can watch it drift free (and, if anchorage-dependent, die of anoikis).' },
  { id: 'pull', kind: 'pull', name: 'Tension tweezers', glyph: '🎯', cat: 'Sandbox — handling',
    hint: 'Click a cell to pull on it with a set force — junctions weaker than the pull snap first.',
    desc: 'Applies a known force (as in an AFM or optical-trap experiment) and reports which junctions hold and which break. A single cadherin bond is ≈40 pN; a mature adherens junction ≈200 nN.' },
  { id: 'link', kind: 'link', name: 'Build junction', glyph: '🔗', cat: 'Sandbox — junctions',
    hint: 'Click one cell, then another. If they are compatible they build a junction; if not, you are told why.',
    desc: 'Force two cells into contact and let them try to connect. Cadherins are homophilic (E–E, N–N), tight junctions need adherens first, a synapse needs an excitable sender, and conjugation needs a plasmid donor.' },
  { id: 'dye', kind: 'dye', name: 'Inject tracer dye', glyph: '💛', cat: 'Sandbox — junctions',
    hint: 'Click a cell to fill it with Lucifer-yellow dye — it spreads to every cell coupled by gap junctions.',
    desc: 'The classic test for gap-junction coupling: a dye small enough to cross connexons fills the injected cell and all its coupled neighbours, but stops at a tight-junction or an uncoupled border.' },
  { id: 'heater', kind: 'device', deviceKind: 'heater', name: 'Heating probe', glyph: '🔥', cat: 'Sandbox — probes',
    hint: 'Click to place a warm probe. Set its temperature below.',
    desc: DEVICE_TYPES.heater.about },
  { id: 'cryo', kind: 'device', deviceKind: 'cryo', name: 'Cryo-probe', glyph: '❄️', cat: 'Sandbox — probes',
    hint: 'Click to place a cold probe. Cells near the tip freeze and lyse.',
    desc: DEVICE_TYPES.cryo.about },
  { id: 'electrode', kind: 'device', deviceKind: 'electrode', name: 'Stimulating electrode', glyph: '⚡', cat: 'Sandbox — probes',
    hint: 'Click to place a pacing electrode. Set its frequency below — neurons fire, muscle contracts, the heart is paced.',
    desc: DEVICE_TYPES.electrode.about },
  { id: 'pump', kind: 'device', deviceKind: 'pump', name: 'Micro-pump', glyph: '💉', cat: 'Sandbox — probes',
    hint: 'Click to place a source that releases the chosen substance continuously.',
    desc: DEVICE_TYPES.pump.about },
  { id: 'feeder', kind: 'device', deviceKind: 'feeder', name: 'Nutrient feeder', glyph: '🍬', cat: 'Sandbox — probes',
    hint: 'Click to place a slow glucose source. Hungry cells grow towards it.',
    desc: DEVICE_TYPES.feeder.about },
  { id: 'oxygen', kind: 'device', deviceKind: 'oxygen', name: 'Oxygen line', glyph: '🫧', cat: 'Sandbox — probes',
    hint: 'Click to place an oxygen source (needs the oxygen field on, in the physics panel).',
    desc: DEVICE_TYPES.oxygen.about },
  { id: 'wall', kind: 'wall', name: 'Barrier wall', glyph: '🧱', cat: 'Sandbox — environment', drag: true,
    hint: 'Drag to draw a wall. Cells cannot cross it — build chambers, mazes and wound edges.',
    desc: 'A culture-insert / PDMS barrier. Cells are pushed back off it, so you can divide the dish into compartments or make a scratch-wound edge.' },
  { id: 'wound', kind: 'wound', name: 'Wound / scratch', glyph: '🩹', cat: 'Sandbox — environment',
    hint: 'Click to injure the tissue there — damage signals draw in immune cells and start repair.',
    desc: 'Creates a zone of injury that releases damage signals (DAMPs). Neutrophils and macrophages home to it, and a scratch in a monolayer closes as cells migrate in.' },
  { id: 'eraser', kind: 'eraser', name: 'Remove probe / wall', glyph: '🧽', cat: 'Sandbox — environment',
    hint: 'Click a probe or wall to remove it.',
    desc: 'Takes out the nearest device or wall segment.' },
];

export function installSandbox(app) {
  app.sandboxOpts = {};
  for (const k in OPTS) app.sandboxOpts[k] = { ...OPTS[k] };
  const reg = app.reg;

  for (const t of TOOLS) {
    app.tools.push({
      id: 'sb-' + t.id, name: t.name, sub: t.hint.slice(0, 60), cat: t.cat, glyph: t.glyph, color: '#4fd1c5',
      tip: () => `<b>${esc(t.name)}</b><div>${esc(t.desc)}</div>`,
      activate: () => setSandboxTool(app, t),
      info: () => openModal(t.glyph + ' ' + t.name, h('div', {}, h('p', {}, t.desc), h('p', { class: 'insp-sub' }, t.hint))),
      isOn: () => app.tool.sbId === t.id,
    });
  }

  app.toolHint = chainHint(app.toolHint, (tool) => {
    if (!tool.sbId) return null;
    const t = TOOLS.find((x) => x.id === tool.sbId); if (!t) return null;
    return `${t.glyph} <b>${esc(t.name)}</b> — ${esc(t.hint)} <span class="kbd">Esc</span> to stop.`;
  });

  // ---------------- tool handlers ----------------
  const H = app.toolHandlers;
  const cellAt = (x, y) => app.world.cellAt(x, y);

  H.grab = () => {};
  H.grabDrag = (x, y) => {
    const w = app.world;
    if (!app._grab) { const c = cellAt(x, y); if (!c) return; app._grab = c; }
    const c = app._grab; c.grabbed = true; c.detached = c.detached; c.x = x; c.y = y; c.vx = 0; c.vy = 0;
  };

  H.pin = (x, y) => { const c = cellAt(x, y); if (!c) return; c.fixed = !c.fixed; log(`${reg.cell(c.type).name} #${c.id} ${c.fixed ? 'pinned' : 'released'}`, 'act'); app.refreshInspector?.(true); };

  H.poke = (x, y) => {
    const c = cellAt(x, y); if (!c || !c.alive) return;
    c.membraneLeaky = true;
    kill(c, 'lysis', app.world, 'Membrane punctured by a microneedle — necrotic lysis');
    app.world.burst(c.x, c.y, [1, 0.5, 0.4], 30, 50, 3);
    log(`Punctured ${reg.cell(c.type).name} #${c.id}`, 'bad');
  };

  H.scalpel = (x, y) => {
    const c = cellAt(x, y); if (!c) return;
    const n = cutBondsOf(app.world, c, null, 'cut with a scalpel');
    c.detached = true;
    log(n ? `Cut ${n} junction${n === 1 ? '' : 's'} from ${reg.cell(c.type).name} #${c.id}` : `${reg.cell(c.type).name} #${c.id} had no junctions to cut`, 'act');
    toast(n ? `Severed ${n} junction${n === 1 ? '' : 's'}` : 'No junctions on that cell');
  };

  H.pull = (x, y) => {
    const c = cellAt(x, y); if (!c) return;
    const F = app.sandboxOpts.pull.force;
    const before = bondsOf(app.world, c).length;
    const { broken, holding, left } = pullCell(app.world, c, F);
    const fTxt = F >= 1000 ? (F / 1000).toFixed(F >= 1e6 ? 0 : 1) + ' nN' : F.toFixed(0) + ' pN';
    if (!before) { toast(`${reg.cell(c.type).name} has no junctions to pull on`); return; }
    if (broken.length) { c.detached = true; log(`Pulled ${reg.cell(c.type).name} #${c.id} with ${fTxt}: broke ${broken.length} junction${broken.length === 1 ? '' : 's'} (${[...new Set(broken)].join(', ')}), ${left} held`, 'act'); toast(`${fTxt} broke ${broken.length} junction${broken.length === 1 ? '' : 's'}`); }
    else { log(`Pulled ${reg.cell(c.type).name} #${c.id} with ${fTxt}: all ${before} junctions held (${(holding / 1000).toFixed(0)} nN total)`, 'act'); toast(`${fTxt} was not enough — all held`); }
  };

  H.link = (x, y) => {
    const w = app.world, c = cellAt(x, y);
    if (!c) { app._linkSrc = null; return; }
    if (!app._linkSrc || app._linkSrc === c || !w.byId.has(app._linkSrc.id)) { app._linkSrc = c; toast(`Linking from ${reg.cell(c.type).name} #${c.id} — click a second cell`); return; }
    const a = app._linkSrc; app._linkSrc = null;
    const res = tryLink(w, a, c);
    if (typeof res === 'string') { toast(res, 'bad'); log(`Link failed: ${res}`, 'bad'); }
    else { const J = JUNCTIONS[res.type]; a.x = (a.x + c.x) / 2 + (a.x - c.x) / Math.hypot(a.x - c.x, a.y - c.y || 1) * (a.r + c.r) * 0.5; toast(`Built a ${J.name}`, 'good'); log(`Built a ${J.name} between ${reg.cell(a.type).name} #${a.id} and ${reg.cell(c.type).name} #${c.id}`, 'act'); }
    app.refreshInspector?.(true);
  };

  H.dye = (x, y) => {
    const c = cellAt(x, y); if (!c) return;
    c.dye = 1;
    log(`Injected tracer dye into ${reg.cell(c.type).name} #${c.id} — watch it spread through gap junctions`, 'act');
    toast('Dye injected — coupled cells will fill in');
  };

  H.device = (x, y) => {
    const t = TOOLS.find((z) => z.id === app.tool.sbId); if (!t) return;
    const o = app.sandboxOpts[t.deviceKind] || {};
    const d = addDevice(app.world, t.deviceKind, x, y, { ...o });
    log(`Placed ${DEVICE_TYPES[t.deviceKind].name}${t.deviceKind === 'heater' || t.deviceKind === 'cryo' ? ` (${o.temp} °C)` : t.deviceKind === 'electrode' ? ` (${o.hz} Hz)` : t.deviceKind === 'pump' ? ` (${reg.chem(o.chem)?.name || o.chem})` : ''}`, 'act');
    if (t.deviceKind === 'oxygen' && !app.world.env.o2On) toast('Tip: turn on the oxygen field in the Physics panel to see its effect', 'warn');
  };

  H.wallDrag = (x, y) => {
    if (!app._wall) app._wall = { x1: x, y1: y };
    app._wall.x2 = x; app._wall.y2 = y;
  };

  H.wound = (x, y) => {
    app.world.injuries.push({ x, y, r: 90, t: app.world.time });
    app.world.env.add('damp', 'drop', { x, y, conc: 3e-8, radius: 70 });
    app.world.burst(x, y, [1, 0.3, 0.3], 24, 40, 3);
    // any cell caught in the wound is crushed
    app.world.query(x, y, 50, (c) => { if (c.alive && Math.hypot(c.x - x, c.y - y) < 45) kill(c, 'necrosis', app.world, 'Crushed in a wound'); });
    log('Wounded the tissue — damage signals released', 'bad');
  };

  H.eraser = (x, y) => {
    const d = removeDeviceNear(app.world, x, y, 50);
    if (d) { log(`Removed ${DEVICE_TYPES[d.kind]?.name || d.kind}`, 'act'); return; }
    // nearest wall
    let best = -1, bd = Infinity;
    app.world.walls.forEach((w, i) => { const mx = (w.x1 + w.x2) / 2, my = (w.y1 + w.y2) / 2; const dd = Math.hypot(mx - x, my - y); if (dd < bd) { bd = dd; best = i; } });
    if (best >= 0 && bd < 120) { app.world.walls.splice(best, 1); log('Removed a wall', 'act'); }
    else toast('Nothing to remove there');
  };

  // release handlers (grab / wall) on our own pointerup, since main only fires click/drag
  const canvas = document.getElementById('gl');
  canvas.addEventListener('pointerup', () => {
    if (app._grab) { app._grab.grabbed = false; app._grab = null; }
    if (app._wall) {
      const w = app._wall; app._wall = null;
      if (Math.hypot(w.x2 - w.x1, w.y2 - w.y1) > 15) { addWall(app.world, w.x1, w.y1, w.x2, w.y2, app.sandboxOpts.wall.w); log('Drew a barrier wall', 'act'); }
    }
  });

  // ---------------- overlay: draw bonds, devices, walls, dye, calcium ----------------
  app.overlayHooks = app.overlayHooks || [];
  app.overlayHooks.push((g, toScreen, cam) => drawSandbox(app, g, toScreen, cam));

  // ---------------- options panel (floats when a sandbox tool is active) ----------------
  buildOptionsPanel(app);

  app.keyHandlers = app.keyHandlers || {};
}

function setSandboxTool(app, t) {
  app.setTool({ kind: t.kind, sbId: t.id, deviceKind: t.deviceKind });
  app._linkSrc = null;
  showOptions(app, t);
}

// chain tool-hint providers so chemistry's and ours both run
function chainHint(prev, mine) {
  return (tool) => mine(tool) ?? (prev ? prev(tool) : null);
}

// ---------------- options panel ----------------
let panel;
function buildOptionsPanel(app) {
  panel = h('div', { id: 'sbOpts', class: 'glass small', style: { display: 'none' } });
  document.getElementById('center').append(panel);
  app.on('tool', (tool) => { if (!tool.sbId) panel.style.display = 'none'; });
}
function showOptions(app, t) {
  const reg = app.reg;
  panel.innerHTML = '';
  const rows = [];
  if (t.deviceKind === 'heater' || t.deviceKind === 'cryo') {
    const o = app.sandboxOpts[t.deviceKind];
    rows.push(slider('Probe temp', t.deviceKind === 'cryo' ? -60 : 38, t.deviceKind === 'cryo' ? 10 : 100, 1, o.temp, (v) => (o.temp = v), (v) => v.toFixed(0) + ' °C'));
  } else if (t.deviceKind === 'electrode') {
    const o = app.sandboxOpts.electrode;
    rows.push(slider('Pacing rate', 0.1, 5, 0.1, o.hz, (v) => (o.hz = v), (v) => v.toFixed(1) + ' Hz'));
    rows.push(slider('Reach', 30, 200, 5, o.r, (v) => (o.r = v), (v) => v.toFixed(0) + ' µm'));
  } else if (t.deviceKind === 'pump') {
    const o = app.sandboxOpts.pump;
    const sel = h('select', { onchange: (e) => (o.chem = e.target.value) }, ...reg.chems.filter((c) => c.D).slice(0, 80).map((c) => h('option', { value: c.id, selected: c.id === o.chem }, c.name)));
    rows.push(h('label', { class: 'field' }, h('span', {}, 'Release'), sel, h('span')));
    rows.push(slider('Rate', -11, -7, 0.1, Math.log10(o.rate), (v) => (o.rate = Math.pow(10, v)), (v) => (Math.pow(10, v) * 1e9).toPrecision(2) + ' nM/s'));
  } else if (t.id === 'pull') {
    const o = app.sandboxOpts.pull;
    rows.push(slider('Pull force', 1, 8.7, 0.1, Math.log10(o.force), (v) => (o.force = Math.pow(10, v)), (v) => { const F = Math.pow(10, v); return F >= 1000 ? (F / 1000).toPrecision(2) + ' nN' : F.toFixed(0) + ' pN'; }));
    rows.push(h('div', { class: 'insp-sub' }, '1 cadherin ≈40 pN · 1 integrin ≈90 pN · mature adherens ≈200 nN'));
  } else if (t.id === 'wall') {
    rows.push(slider('Thickness', 4, 40, 2, app.sandboxOpts.wall.w, (v) => (app.sandboxOpts.wall.w = v), (v) => v.toFixed(0) + ' µm'));
  }
  if (!rows.length) { panel.style.display = 'none'; return; }
  panel.append(h('b', {}, t.glyph + ' ' + t.name), ...rows);
  panel.style.display = 'block';
}

// ---------------- overlay drawing ----------------
function drawSandbox(app, g, toScreen, cam) {
  const w = app.world;
  const zoom = cam.zoom;
  // walls
  if (w.walls) for (const wa of w.walls) {
    const a = toScreen(wa.x1, wa.y1), b = toScreen(wa.x2, wa.y2);
    g.save(); g.strokeStyle = 'rgba(150,170,200,0.75)'; g.lineWidth = Math.max(2, wa.w * zoom); g.lineCap = 'round';
    g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    g.strokeStyle = 'rgba(90,110,140,0.9)'; g.lineWidth = Math.max(1, wa.w * zoom * 0.4); g.stroke(); g.restore();
  }
  // bonds
  if (w.bonds && w.bonds.size && (app.showJunctions ?? true)) {
    g.save(); g.lineCap = 'round';
    for (const arr of w.bonds.values()) for (const bond of arr) {
      const a = w.byId.get(bond.a), b = w.byId.get(bond.b); if (!a || !b) continue;
      const J = JUNCTIONS[bond.type]; const sa = toScreen(a.x, a.y), sb = toScreen(b.x, b.y);
      const col = J.color.map((v) => (v * 255) | 0);
      const open = bond.type === 'gap' || bond.type === 'plasmodesma' ? bond.open : 1;
      g.globalAlpha = 0.35 + 0.5 * (bond.maturity ?? 1) * (0.3 + 0.7 * open);
      g.strokeStyle = `rgb(${col[0]},${col[1]},${col[2]})`;
      g.lineWidth = Math.max(0.6, Math.min(5, (bond.type === 'desmosome' ? 2.4 : bond.type === 'rouleaux' ? 1 : 1.6) * (0.5 + (bond.maturity ?? 1)) * Math.min(2, zoom)));
      if (bond.type === 'gap' || bond.type === 'synapse' || bond.type === 'plasmodesma') g.setLineDash([3, 3]); else g.setLineDash([]);
      g.beginPath(); g.moveTo(sa.x, sa.y); g.lineTo(sb.x, sb.y); g.stroke();
      if (bond.type === 'synapse') { const mx = sb.x, my = sb.y; g.fillStyle = `rgba(${col[0]},${col[1]},${col[2]},0.8)`; g.beginPath(); g.arc(sa.x + (sb.x - sa.x) * 0.8, sa.y + (sb.y - sa.y) * 0.8, 2.2, 0, 7); g.fill(); }
      if (bond.type === 'pilus' && bond.progress > 0) { const mx = (sa.x + sb.x) / 2, my = (sa.y + sb.y) / 2; g.fillStyle = '#ff6fd8'; g.beginPath(); g.arc(sa.x + (sb.x - sa.x) * bond.progress, sa.y + (sb.y - sa.y) * bond.progress, 2.5, 0, 7); g.fill(); }
    }
    g.setLineDash([]); g.globalAlpha = 1; g.restore();
  }
  // dye and calcium markers
  g.save();
  for (const c of w.cells) {
    if (c.dye > 0.02) { const s = toScreen(c.x, c.y); g.fillStyle = `rgba(255,235,60,${0.25 + 0.5 * Math.min(1, c.dye)})`; g.beginPath(); g.arc(s.x, s.y, Math.max(2, c.r * zoom * 0.9), 0, 7); g.fill(); }
    if (c.ca > 0.05) { const s = toScreen(c.x, c.y); g.strokeStyle = `rgba(120,255,180,${0.4 * c.ca})`; g.lineWidth = 2; g.beginPath(); g.arc(s.x, s.y, Math.max(3, c.r * zoom * 1.3), 0, 7); g.stroke(); }
    if (c.lum > 0.05) { const s = toScreen(c.x, c.y); g.fillStyle = `rgba(150,230,255,${0.5 * c.lum})`; g.beginPath(); g.arc(s.x, s.y, Math.max(3, c.r * zoom * 1.6), 0, 7); g.fill(); }
  }
  g.restore();
  // devices
  if (w.devices) for (const d of w.devices) {
    const s = toScreen(d.x, d.y); const D = DEVICE_TYPES[d.kind];
    g.save();
    const rr = (d.kind === 'electrode' ? d.r : d.r * 1.5) * zoom;
    g.strokeStyle = D.color + ''; g.globalAlpha = 0.5; g.lineWidth = 1.5; g.setLineDash([4, 4]);
    g.beginPath(); g.arc(s.x, s.y, Math.max(6, rr), 0, 7); g.stroke(); g.setLineDash([]);
    g.globalAlpha = 1; g.font = '18px system-ui'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (d.kind === 'electrode' && d.flash) { g.globalAlpha = Math.min(1, d.flash); g.fillStyle = D.color; g.beginPath(); g.arc(s.x, s.y, Math.max(6, rr), 0, 7); g.fill(); g.globalAlpha = 1; d.flash = Math.max(0, d.flash - 0.08); }
    g.fillText(D.glyph, s.x, s.y);
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    g.restore();
  }
  // link source marker
  if ((app.tool.sbId === 'link') && app._linkSrc && w.byId.has(app._linkSrc.id)) {
    const s = toScreen(app._linkSrc.x, app._linkSrc.y);
    g.save(); g.strokeStyle = '#4fd1c5'; g.lineWidth = 2; g.setLineDash([5, 4]);
    g.beginPath(); g.arc(s.x, s.y, Math.max(8, app._linkSrc.r * zoom * 1.4), 0, 7); g.stroke();
    if (app.mouse) { const m = toScreen(app.mouse.x, app.mouse.y); g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(m.x, m.y); g.stroke(); }
    g.restore();
  }
}
