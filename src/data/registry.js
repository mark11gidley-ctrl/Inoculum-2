// REGISTRY: aggregates every data entry and validates it. Engines only read from here.
import { HUMAN_CELLS } from './cells_human.js';
import { SOURCES } from './sources.js';
import { enrichCell } from './enrich.js';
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
  const rawCells = [...HUMAN_CELLS, ...(extra.OTHER_CELLS || []), ...(extra.MORE_CELLS || []), ...(extra.MORE_CELLS2 || []), ...(extra.VERTEBRATE_CELLS || []), ...(extra.MORE_CELLS3 || []), ...(extra.HUMAN_CELLS2 || []), ...(extra.MAMMAL_BIRD_CELLS || []), ...(extra.HERP_FISH_CELLS || []), ...(extra.INVERT_CELLS || []), ...(extra.PLANT_CELLS2 || []), ...(extra.FUNGUS_PROTIST_CELLS || []), ...(extra.MICROBE_CELLS2 || []), ...(extra.EXTRA_CELLS2 || []), ...(extra.EXTRA_CELLS3 || []), ...(extra.MORE_CELLS4 || []), ...(extra.MORE_CELLS5 || []), ...(extra.MORE_CELLS6 || []), ...(extra.MORE_CELLS7 || []), ...(extra.MORE_CELLS8 || []), ...(extra.MORE_CELLS9 || [])].map(normalizeCell);
  // Two development lines were merged here. Both independently built some of the same cells,
  // diseases and medicines, under different ids. Drop exact id duplicates, then collapse
  // same-name duplicates (keeping the first — the canonical/older entry), so each real thing
  // appears once. `remap` records dropped-id → kept-id so references can be fixed up.
  const nameKey = (x) => (x.name || '').trim().toLowerCase();
  const dedupe = (arr, remap) => {
    const seenId = new Set(), seenName = new Map(), out = [];
    for (const x of arr) {
      if (x.id != null) { if (seenId.has(x.id)) continue; seenId.add(x.id); }
      const k = nameKey(x);
      if (k && seenName.has(k)) { if (remap && x.id != null) remap.set(x.id, seenName.get(k)); continue; }
      if (k) seenName.set(k, x.id);
      out.push(x);
    }
    return out;
  };
  const cellRemap = new Map();
  const cells = dedupe(rawCells, cellRemap);
  // Complete firing behaviour on neurons and meiotic/ploidy status on germ cells, in one
  // audited place (see enrich.js). Applied after de-duplication so each surviving cell is
  // enriched exactly once; the id aliases below share these same objects.
  for (const c of cells) enrichCell(c);
  // Fix any infection host list that pointed at a dropped duplicate cell.
  for (const c of cells) { const host = c.phys && c.phys.infect && c.phys.infect.host; if (Array.isArray(host)) c.phys.infect.host = host.map((h) => cellRemap.get(h) || h); }
  const cellMap = new Map(cells.map((c) => [c.id, c]));
  // Alias every dropped duplicate id to the cell that replaced it, so scenarios, presets and
  // any other code that still spawns by the old id keep working after de-duplication.
  for (const [dropped, kept] of cellRemap) { const c = cellMap.get(kept); if (c && !cellMap.has(dropped)) cellMap.set(dropped, c); }
  const chems = dedupe(extra.CHEMICALS || []);
  const chemMap = new Map(chems.map((c) => [c.id, c]));
  const meds = dedupe(extra.MEDICINES || []);
  for (const m of meds) if (!chemMap.has(m.id)) chemMap.set(m.id, m); // medicines act through the same engine
  const diseases = dedupe(extra.DISEASES || []);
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
