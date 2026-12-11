// REGISTRY: aggregates every data entry and validates it. Engines only read from here.
import { HUMAN_CELLS } from './cells_human.js';
import { SOURCES } from './sources.js';
import * as extra from './extra.js';

const KINGDOM_CODE = { animal: 0, plant: 1, bacteria: 2, virus: 3, fungus: 4, protist: 5, archaea: 6 };

function normalizeCell(t) {
  t.kingdomName = t.kingdomName || 'animal';
  t.kingdom = KINGDOM_CODE[t.kingdomName];
  t.targets = t.targets || []; t.behaviors = t.behaviors || []; t.receptors = t.receptors || [];
  t.phys = t.phys || {};
  t.phys.temp = t.phys.temp || { opt: 37, max: 43 };
  t.phys.osmo = { b: 0.4, lyse: 1.9, wall: false, in0: 290, ...(t.phys.osmo || {}) };
  if (t.phys.mito === undefined) t.phys.mito = true;
  if (!t.size) throw new Error('Cell without size: ' + t.id);
  return t;
}

export function buildRegistry() {
  const cells = [...HUMAN_CELLS, ...(extra.OTHER_CELLS || []), ...(extra.MORE_CELLS || []), ...(extra.MORE_CELLS2 || []), ...(extra.VERTEBRATE_CELLS || []), ...(extra.MORE_CELLS3 || []), ...(extra.HUMAN_CELLS2 || []), ...(extra.MAMMAL_BIRD_CELLS || []), ...(extra.HERP_FISH_CELLS || []), ...(extra.INVERT_CELLS || []), ...(extra.PLANT_CELLS2 || []), ...(extra.FUNGUS_PROTIST_CELLS || []), ...(extra.MICROBE_CELLS2 || []), ...(extra.EXTRA_CELLS2 || []), ...(extra.EXTRA_CELLS3 || [])].map(normalizeCell);
  const cellMap = new Map(cells.map((c) => [c.id, c]));
  const chems = extra.CHEMICALS || [];
  const chemMap = new Map(chems.map((c) => [c.id, c]));
  const meds = extra.MEDICINES || [];
  for (const m of meds) if (!chemMap.has(m.id)) chemMap.set(m.id, m); // medicines act through the same engine
  const diseases = extra.DISEASES || [];
  const reg = {
    sources: SOURCES,
    cells, chems, meds, diseases,
    tools: extra.TOOLS || [], skills: extra.SKILLS || [], challenges: extra.CHALLENGES || [], quizzes: extra.QUIZZES || [],
    scenarios: extra.SCENARIOS || [], cases: extra.CASES || [],
    cell: (id) => cellMap.get(id),
    chem: (id) => chemMap.get(id),
    disease: (id) => diseases.find((d) => d.id === id),
    med: (id) => meds.find((d) => d.id === id),
  };
  // validation: every source key referenced must exist
  const bad = [];
  const checkV = (v, where) => { if (v && typeof v === 'object' && 'value' in v && v.src && !SOURCES[v.src]) bad.push(`${where}: unknown source ${v.src}`); };
  for (const c of cells) { checkV(c.size, c.id); checkV(c.phys.vm, c.id); checkV(c.phys.lifespan, c.id); checkV(c.phys.speed, c.id); }
  for (const c of chems) if (c.src && !SOURCES[c.src]) bad.push(`${c.id}: unknown source ${c.src}`);
  reg.validation = bad;
  return reg;
}
