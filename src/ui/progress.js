// Progression: skill trees and XP, unlocks, challenges, achievements, quizzes, encyclopedia, tutorial.
import { h, esc, openModal, toast, download, fmtDur } from './dom.js';
import { log, addTable, notebookEntries } from './notebook.js';
import { srcText } from '../data/sources.js';
import { SKILLS, ACHIEVEMENTS } from '../data/skills.js';
import { CHALLENGES, QUIZZES } from '../data/challenges.js';
import { TISSUES } from '../data/tissues.js';
import { GENES } from '../data/genetics.js';

const KEY = 'cellsandbox.progress.v1';

export function installProgress(app, api) {
  const state = load();
  app.progress = {
    state,
    xp: () => state.xp,
    isUnlocked(kind, id) {
      if (app.unlockAll) return true;
      for (const s of SKILLS) for (const n of s.nodes) {
        if (!state.nodes.includes(n.id)) continue;
        if ((n.unlocks[kind] || []).includes(id)) return true;
      }
      // anything not mentioned anywhere in a tree is always available
      return !ALL_LOCKED(kind).has(id);
    },
    addXP, unlockNode, award,
  };
  app.addXP = addXP;
  app.visited = new Set(state.visited || []);
  app.flags = state.flags || {};
  app.chemsAddedCount = 0;
  app.notebookHas = (s) => notebookEntries().some((e) => String(e.msg).toLowerCase().includes(String(s).toLowerCase()));

  let lockedCache = null;
  function ALL_LOCKED(kind) {
    if (!lockedCache) {
      lockedCache = {};
      for (const s of SKILLS) for (const n of s.nodes) for (const k in n.unlocks) {
        (lockedCache[k] ||= new Set());
        for (const id of n.unlocks[k]) lockedCache[k].add(id);
      }
    }
    return lockedCache[kind] || new Set();
  }

  function save() { try { localStorage.setItem(KEY, JSON.stringify({ ...state, visited: [...app.visited], flags: app.flags })); } catch { /* storage unavailable: progress stays in memory */ } }
  function load() {
    try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s.xp === 'number') return { nodes: [], done: [], achieved: [], quizRight: 0, ...s }; } catch { /* no saved progress */ }
    return { xp: 0, nodes: [], done: [], achieved: [], quizRight: 0, visited: [], flags: {} };
  }
  function addXP(skill, n, why) {
    state.xp += n;
    toast(`+${n} XP — ${why}`, 'good');
    log(`+${n} XP (${skill}): ${why}`, 'good');
    save(); app.emit('xp', state.xp);
    refreshPanel();
  }
  function unlockNode(node) {
    if (state.nodes.includes(node.id)) return;
    if (state.xp < node.cost) { toast(`Needs ${node.cost} XP`, 'bad'); return; }
    state.xp -= node.cost; state.nodes.push(node.id);
    log(`Skill unlocked: ${node.name} — ${node.desc}`, 'good');
    toast('Unlocked: ' + node.name, 'good');
    save(); app.emit('unlock', node); app.emit('paletteRefresh');
    refreshPanel();
  }
  function award(id) {
    if (state.achieved.includes(id)) return;
    const a = ACHIEVEMENTS.find((x) => x.id === id); if (!a) return;
    state.achieved.push(id);
    addXP('achievement', a.xp, 'Achievement: ' + a.name);
  }

  // free nodes are granted at the start
  for (const s of SKILLS) for (const n of s.nodes) if (n.cost === 0 && !state.nodes.includes(n.id)) state.nodes.push(n.id);

  // ---------------- challenge and achievement watcher ----------------
  setInterval(() => {
    if (document.hidden) return;
    for (const ch of CHALLENGES) {
      if (state.done.includes(ch.id)) continue;
      let ok = false;
      try { ok = !!ch.test(app); } catch { ok = false; }
      if (ok) { state.done.push(ch.id); addXP(ch.skill, ch.xp, 'Challenge: ' + ch.name); }
    }
    const w = app.world;
    if (w.cells.length) award('firstcell');
    if (w.spikes > 0) award('spike');
    if (w.engulfs > 0) award('phago');
    if (w.births > 0) award('mitosis');
    if (Object.keys(w.immune.memory).length) award('vaccinate');
    if (w.cells.some((c) => c.alive && w.typeOf(c).kingdomName === 'plant' && w.env.light > 200)) award('photosynth');
    if (SKILLS.every((s) => s.nodes.some((n) => state.nodes.includes(n.id) && n.cost > 0))) award('master');
    if (state.quizRight >= 10) award('scholar');
    if (app.visited.size >= 20) award('explorer');
    save();
  }, 1200);

  // ---------------- skills tab ----------------
  api.registerTab('skills', () => {
    const items = [];
    for (const s of SKILLS) {
      for (const n of s.nodes) {
        const have = state.nodes.includes(n.id);
        items.push({
          id: n.id, name: n.name, sub: `${s.name} · ${have ? 'unlocked' : n.cost + ' XP'}`, cat: s.glyph + ' ' + s.name,
          glyph: have ? '✔' : '🔒', color: have ? '#68d391' : '#a0aec0',
          tip: () => `<b>${esc(n.name)}</b><div>${esc(n.desc)}</div><div class="muted">${have ? 'Unlocked' : 'Costs ' + n.cost + ' XP'}</div>`,
          activate: () => { if (!have) unlockNode(n); else toast('Already unlocked'); },
          info: () => skillCard(s, n, have),
        });
      }
    }
    return items;
  });

  function skillCard(s, n, have) {
    const u = Object.entries(n.unlocks).flatMap(([k, ids]) => ids.map((id) => `${k}: ${id}`));
    openModal(s.glyph + ' ' + n.name, h('div', {},
      h('p', {}, n.desc),
      h('div', { class: 'kv' }, h('span', {}, 'Skill tree'), h('b', {}, s.name)),
      h('div', { class: 'kv' }, h('span', {}, 'Cost'), h('b', {}, n.cost + ' XP')),
      h('div', { class: 'kv' }, h('span', {}, 'Status'), h('b', {}, have ? 'Unlocked' : 'Locked')),
      u.length ? h('div', {}, h('h4', {}, 'Unlocks'), h('ul', {}, ...u.map((x) => h('li', {}, x)))) : h('p', { class: 'muted' }, 'A concept node: it opens the next tier.'),
      h('div', { class: 'row' },
        h('button', { class: 'btn sm primary', onclick: () => unlockNode(n) }, 'Unlock for ' + n.cost + ' XP'),
        h('button', { class: 'btn sm', onclick: () => challengesFor(s.id) }, 'Challenges in ' + s.name))));
  }

  // ---------------- progress panel ----------------
  const panel = h('div', { class: 'card envpanel' });
  function refreshPanel() {
    panel.innerHTML = '';
    const doneN = state.done.length, totalN = CHALLENGES.length;
    panel.append(
      h('div', { class: 'kv' }, h('span', {}, '⭐ XP'), h('b', {}, String(state.xp))),
      h('div', { class: 'kv' }, h('span', {}, '🎯 Challenges'), h('b', {}, `${doneN} / ${totalN}`)),
      h('div', { class: 'kv' }, h('span', {}, '🏅 Achievements'), h('b', {}, `${state.achieved.length} / ${ACHIEVEMENTS.length}`)),
      h('div', { class: 'row' },
        h('button', { class: 'btn sm', onclick: () => challengesFor(null) }, 'Challenges'),
        h('button', { class: 'btn sm', onclick: () => achievementsModal() }, 'Achievements'),
        h('button', { class: 'btn sm', onclick: () => quizModal() }, 'Quiz'),
        h('button', { class: 'btn sm', onclick: () => encyclopedia(app) }, 'Encyclopedia'),
        h('button', { class: 'btn sm', onclick: () => tutorial(app) }, 'Tutorial')),
      sandboxToggle());
  }
  function sandboxToggle() {
    const cb = h('input', { type: 'checkbox', checked: app.unlockAll ? 'checked' : undefined });
    cb.addEventListener('change', () => { app.unlockAll = cb.checked; app.emit('paletteRefresh'); toast(cb.checked ? 'Sandbox: everything unlocked' : 'Campaign: unlock with XP'); });
    return h('label', { class: 'kv' }, cb, h('span', {}, 'Sandbox: unlock everything'));
  }
  document.getElementById('right').insertBefore(h('details', { class: 'glass envwrap', open: '' }, h('summary', {}, '🏆 Progress'), panel), document.getElementById('right').firstChild);
  refreshPanel();

  // ---------------- challenges ----------------
  function challengesFor(skillId) {
    const list = CHALLENGES.filter((c) => !skillId || c.skill === skillId);
    const body = h('div', {},
      h('p', { class: 'muted' }, 'Challenges complete themselves as soon as the dish satisfies them — do the experiment, and the box ticks.'),
      h('table', { class: 't' },
        h('thead', {}, h('tr', {}, h('th', {}, ''), h('th', {}, 'Challenge'), h('th', {}, 'What to do'), h('th', {}, 'XP'))),
        h('tbody', {}, ...list.map((c) => h('tr', { class: state.done.includes(c.id) ? 'diff' : '' },
          h('td', {}, state.done.includes(c.id) ? '✔' : '○'), h('td', {}, c.name), h('td', {}, c.task), h('td', {}, String(c.xp)))))));
    openModal(`🎯 Challenges (${state.done.length}/${CHALLENGES.length})`, body, { wide: true, actions: [h('button', { class: 'btn sm', onclick: () => download('challenges.csv', 'done,name,task,xp\n' + CHALLENGES.map((c) => [state.done.includes(c.id), c.name, '"' + c.task + '"', c.xp].join(',')).join('\n'), 'text/csv') }, 'CSV')] });
  }

  function achievementsModal() {
    const body = h('div', { class: 'grid2' }, ...ACHIEVEMENTS.map((a) => h('div', { class: 'card' + (state.achieved.includes(a.id) ? ' pass' : '') },
      h('b', {}, (state.achieved.includes(a.id) ? '🏅 ' : '🔒 ') + a.name), h('div', { class: 'muted' }, a.desc), h('div', { class: 'muted' }, a.xp + ' XP'))));
    openModal('🏅 Achievements', body, { wide: true });
  }

  // ---------------- quiz ----------------
  function quizModal() {
    let i = Math.floor(Math.random() * QUIZZES.length);
    const body = h('div', {});
    const render = () => {
      const q = QUIZZES[i];
      body.innerHTML = '';
      const explain = h('div', {});
      body.append(h('h3', {}, q.q),
        h('div', {}, ...q.opts.map((o, j) => h('div', { class: 'row' }, h('button', {
          class: 'btn sm', onclick: () => {
            const right = j === q.a;
            if (right) { state.quizRight++; addXP(q.skill, 15, 'Quiz answered correctly'); }
            explain.innerHTML = `<div class="card ${right ? 'pass' : 'fail'}"><b>${right ? '✔ Correct' : '✘ Not quite — the answer is: ' + esc(q.opts[q.a])}</b><p>${esc(q.why)}</p></div>`;
          },
        }, o)))),
        explain,
        h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => { i = (i + 1) % QUIZZES.length; render(); } }, 'Next question')));
    };
    render();
    openModal('❓ Quiz', body, { wide: true });
  }
}

// ---------------- encyclopedia ----------------
export function encyclopedia(app) {
  const reg = app.reg;
  const entries = [
    ...reg.cells.map((c) => ({ kind: 'Cell', id: c.id, name: c.name, cat: c.cat, obj: c })),
    ...reg.chems.map((c) => ({ kind: 'Chemical', id: c.id, name: c.name, cat: c.cat, obj: c })),
    ...reg.diseases.map((d) => ({ kind: 'Disease', id: d.id, name: d.name, cat: d.cat, obj: d })),
    ...reg.meds.map((m) => ({ kind: 'Medicine', id: m.id, name: m.name, cat: m.cat, obj: m })),
    ...reg.tools.map((t) => ({ kind: 'Tool', id: t.id, name: t.name, cat: t.cat, obj: t })),
    ...TISSUES.map((t) => ({ kind: 'Tissue', id: t.id, name: t.name, cat: t.cat, obj: t })),
    ...GENES.map((g) => ({ kind: 'Gene', id: g.id, name: g.name, cat: g.chr, obj: g })),
  ];
  const body = h('div', { class: 'cols' });
  const left = h('div', { class: 'card' }), right = h('div', { class: 'card' });
  const listBox = h('div', { class: 'enclist' });
  const search = h('input', { type: 'search', class: 'txt', placeholder: `Search ${entries.length} entries…` });
  const add = (...xs) => right.append(...xs.filter(Boolean)); // native append stringifies null
  const show = (e) => {
    app.visited.add(e.id);
    right.innerHTML = '';
    const o = e.obj;
    const kv = (k, v) => (v ? h('div', { class: 'kv' }, h('span', {}, k), h('b', {}, String(v))) : null);
    add(h('h3', {}, e.name), h('div', { class: 'muted' }, `${e.kind} · ${e.cat || ''}`));
    if (e.kind === 'Cell') {
      add(kv('Size', o.size ? `${o.size.value} ${o.size.unit}` : null), kv('Kingdom', o.kingdomName),
        kv('Membrane potential', o.phys?.vm ? `${o.phys.vm.value} mV` : null),
        kv('Doubling / cycle', o.phys?.growth?.doubling ? o.phys.growth.doubling + ' min' : o.phys?.cycleH ? o.phys.cycleH + ' h' : null),
        h('h4', {}, 'Function'), h('p', {}, o.func || ''),
        o.organelles?.length ? h('div', {}, h('h4', {}, 'Structures'), h('ul', {}, ...o.organelles.map((x) => h('li', {}, x)))) : null,
        o.fact ? h('p', { class: 'muted' }, '💡 ' + o.fact) : null,
        kv('Source', srcText(o.size?.src || 'alberts')),
        h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => { app.world.spawn(o.id, app.world.size / 2, app.world.size / 2); toast('Placed ' + o.name); } }, 'Place one in the dish')));
    } else if (e.kind === 'Chemical') {
      add(kv('Formula', o.formula), kv('Molar mass', o.mw ? o.mw + ' g/mol' : null), kv('Diffusion coefficient', o.D ? o.D + ' µm²/s' : null),
        h('h4', {}, 'Mechanism'), h('p', {}, o.mechanism || ''), o.use ? h('div', {}, h('h4', {}, 'Used for'), h('p', {}, o.use)) : null,
        o.hazard ? h('p', { class: 'muted' }, '⚠ ' + o.hazard) : null, kv('Source', srcText(o.src || 'pubchem')));
    } else if (e.kind === 'Disease') {
      add(kv('Cause', o.cause), h('h4', {}, 'Mechanism'), h('p', {}, o.mechanism || ''),
        o.visible ? h('div', {}, h('h4', {}, 'What you see'), h('p', {}, o.visible)) : null,
        o.timeline ? h('div', {}, h('h4', {}, 'Timeline'), h('p', {}, o.timeline)) : null,
        kv('Source', srcText(o.src || 'robbins')),
        h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => { app.disease.apply(o.id); toast('Applied ' + o.name); } }, 'Apply to the dish')));
    } else if (e.kind === 'Medicine') {
      add(kv('Target', o.target), h('h4', {}, 'Mechanism'), h('p', {}, o.mechanism),
        kv('Typical dose', o.dose), kv('Half-life', o.pk?.thalf + ' h'),
        h('h4', {}, 'Side effects'), h('p', {}, o.side), h('h4', {}, 'Resistance'), h('p', {}, o.resistance), kv('Source', srcText(o.src || 'gg')));
    } else if (e.kind === 'Tool') {
      add(h('p', {}, o.desc), h('h4', {}, 'In practice'), h('p', {}, o.detail), kv('Source', srcText(o.src)),
        h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => app.openBench(o.id) }, 'Open the bench')));
    } else if (e.kind === 'Tissue') {
      add(h('p', {}, o.about), h('ul', {}, ...o.legend.map((x) => h('li', {}, x))),
        h('div', { class: 'row' }, h('button', { class: 'btn sm primary', onclick: () => app.buildTissue(o.id) }, 'Build it')));
    } else {
      add(kv('Locus', o.chr), h('p', {}, o.about), h('div', { class: 'seq dna' }, o.dna), h('div', { class: 'seq prot' }, o.protein),
        o.variants?.length ? h('div', {}, h('h4', {}, 'Variants'), ...o.variants.map((v) => h('p', {}, h('b', {}, v.name + ': '), v.note))) : null,
        kv('Source', srcText(o.src)));
    }
  };
  const renderList = () => {
    const q = search.value.toLowerCase();
    const hits = entries.filter((e) => !q || e.name.toLowerCase().includes(q) || (e.cat || '').toLowerCase().includes(q) || e.kind.toLowerCase().includes(q)).slice(0, 400);
    listBox.innerHTML = '';
    for (const e of hits) listBox.append(h('div', { class: 'encitem', onclick: () => show(e) }, h('b', {}, e.name), h('span', { class: 'muted' }, ' · ' + e.kind)));
    if (!hits.length) listBox.append(h('div', { class: 'muted' }, 'Nothing matches that.'));
  };
  search.addEventListener('input', renderList);
  left.append(search, listBox);
  body.append(left, right);
  renderList(); show(entries[0]);
  openModal(`📚 Encyclopedia — ${entries.length} entries`, body, { wide: true });
}

// ---------------- guided tutorial ----------------
export function tutorial(app) {
  const STEPS = [
    { t: 'Welcome', d: 'This is a dish about 2 mm across. The scale bar lower right tells you how big things really are; zoom with the wheel and drag to pan. Everything in it obeys measured values — sizes, membrane potentials, growth rates, drug concentrations.', go: () => { app.zoomTo(1000, 1000, 0.45); } },
    { t: 'Place a cell', d: 'Open the Cells tab on the left and click a red blood cell to place one. The inspector on the right then shows its size, membrane potential, ATP, ions and health.', go: () => { app.world.spawn('rbc', 1000, 1000); app.selectedId = app.world.cells[app.world.cells.length - 1]?.id; } },
    { t: 'Change the environment', d: 'Under Environment, switch the medium to distilled water. Water floods into the cell and it bursts — real haemolysis, driven by the osmotic model, not an animation.', go: () => { app.world.env.setMedium('distilled'); } },
    { t: 'Add a chemical', d: 'The Chemicals tab has 62 substances. Pick one, choose a concentration with the slider and click the dish. Each one acts only where its target exists.', go: () => { app.world.env.setMedium('plasma'); } },
    { t: 'Give a disease', d: 'The Diseases tab applies a real condition with its mechanism, timeline and laboratory results. Try sickle cell disease and watch the red cells deform when oxygen falls.', go: () => { app.world.clear(); app.disease.apply('sickle'); } },
    { t: 'Treat it', d: 'The Medicines tab has 39 drugs with real pharmacokinetics. A drug only works if the cells in the dish carry its target — penicillin does nothing to a human cell, and nothing to MRSA.', go: () => {} },
    { t: 'Use the instruments', d: 'The Tools tab holds 19 working benches: microscope, centrifuge, haemocytometer, patch clamp, gels, PCR, disk diffusion and more. They all compute from the same models.', go: () => { app.openBench('microscope'); } },
    { t: 'Check the science', d: 'Every number has a source, shown by the ℹ marks. The accuracy check suite runs 90 comparisons against textbook values — open it from the top bar whenever you want to see them pass.', go: () => {} },
    { t: 'Earn XP', d: 'Challenges tick themselves off as you experiment, and XP unlocks skill-tree nodes. Prefer to explore freely? Leave "Sandbox: unlock everything" ticked.', go: () => {} },
  ];
  let i = 0;
  const body = h('div', {});
  const render = () => {
    const s = STEPS[i];
    body.innerHTML = '';
    body.append(h('h3', {}, `${i + 1}. ${s.t}`), h('p', {}, s.d),
      h('div', { class: 'row' },
        h('button', { class: 'btn sm', onclick: () => { i = Math.max(0, i - 1); render(); } }, 'Back'),
        h('button', { class: 'btn sm primary', onclick: () => { s.go(); if (i < STEPS.length - 1) { i++; render(); } else { close(); toast('Tutorial complete'); } } }, i === STEPS.length - 1 ? 'Finish' : 'Show me'),
        h('button', { class: 'btn sm', onclick: () => { i = Math.min(STEPS.length - 1, i + 1); render(); } }, 'Skip')),
      h('div', { class: 'muted' }, `Step ${i + 1} of ${STEPS.length}`));
  };
  render();
  const close = openModal('🎓 Guided tour', body, { wide: true });
}
