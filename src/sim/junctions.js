// CELL–CELL JUNCTIONS
// Cells that touch do not just push on each other: the right pairs build real, persistent
// connections, and those connections carry force, current, small molecules and genes.
// Every junction here is a bond between two cells with a type, an age, a maturity and a
// strength in piconewtons, and every one of them can be broken by the thing that breaks it
// in a real dish: too little calcium, a protease, a pull, flow, acid, a blocker, death.
//
// Sources: Alberts ch. 19 (junctions), Chu et al. J Cell Biol 167:1183 (2004, separation
// force of cadherin doublets), Baumgartner et al. PNAS 97:4005 (single cadherin bond),
// Garrod & Kimura, Curr Opin Cell Biol 20 (2008, desmosome hyperadhesion), Kandel ch. 11–12
// (electrical and chemical synapses), Cornell-Bell et al. Science 247:470 (1990, astrocyte
// calcium waves), Spray et al. Science 211:712 (1981, gap-junction pH gating), Dustin,
// Janeway (immunological synapse), Chien, Biorheology (red-cell rouleaux), Ruggeri (platelet
// αIIbβ3–fibrinogen bridging), Lederberg & Tatum / Willetts (conjugation), Choi et al.
// PNAS 111:6497 (2014, plant calcium waves through plasmodesmata).
import { kill } from './cellsim.js';

// ------------------------------------------------------------------ junction catalogue
// strengthPn: the force needed to pull the two cells apart once the junction is mature.
// formS: how long two compatible cells must stay in contact before the junction exists.
// matureS: time for it to reach full strength. caDep: needs extracellular Ca²⁺ (cadherins).
export const JUNCTIONS = {
  adherens: {
    name: 'Adherens junction', protein: 'Cadherin – catenin – actin belt', color: [1.0, 0.68, 0.33],
    strengthPn: 2e5, formS: 120, matureS: 1800, caDep: true, src: 'alberts',
    about: 'Homophilic cadherins zip neighbouring cells together and tie into the actin belt. A mature doublet takes ≈200 nN to separate (Chu et al. 2004); a single cadherin bond only ≈40 pN.',
  },
  desmosome: {
    name: 'Desmosome', protein: 'Desmoglein / desmocollin – keratin filaments', color: [0.95, 0.42, 0.42],
    strengthPn: 4e5, formS: 600, matureS: 3 * 86400, caDep: 'immature', src: 'alberts',
    about: 'Spot welds anchored to intermediate filaments — the junction that keeps skin and heart from tearing. After days they become “hyperadhesive” and no longer need calcium (Garrod & Kimura 2008).',
  },
  tight: {
    name: 'Tight junction', protein: 'Claudins and occludin', color: [0.55, 0.8, 1.0],
    strengthPn: 2e4, formS: 600, matureS: 3600, caDep: true, src: 'alberts', barrier: true,
    about: 'Seals the gap between epithelial cells so the sheet becomes a barrier. Forms only after cadherins have pulled the cells together, and falls apart in the “calcium switch”.',
  },
  gap: {
    name: 'Gap junction', protein: 'Connexin channels (Cx43, Cx32, Cx36…)', color: [0.4, 0.95, 0.55],
    strengthPn: 1e4, formS: 300, matureS: 3600, caDep: false, src: 'kandel', coupling: true,
    about: 'Pores 1.5 nm wide joining two cytoplasms: ions, ATP, IP₃ and dyes under ≈1 kDa pass straight through. Electrical coupling is what makes heart muscle beat as one; acid (pHᵢ < ≈6.8) or a blocker closes them.',
  },
  plasmodesma: {
    name: 'Plasmodesmata', protein: 'Membrane-lined channels through the cell wall', color: [0.62, 0.9, 0.3],
    strengthPn: 1e6, formS: 60, matureS: 60, caDep: false, src: 'taiz', coupling: true,
    about: 'Plant cells share one continuous cytoplasm (the symplast) through thousands of wall channels. Sugars, signals and calcium waves pass between them; callose plugs them shut around wounded cells.',
  },
  synapse: {
    name: 'Chemical synapse', protein: 'Presynaptic active zone – postsynaptic receptors', color: [0.85, 0.55, 1.0],
    strengthPn: 5e3, formS: 1800, matureS: 4 * 3600, caDep: false, src: 'kandel', directed: true,
    about: 'A one-way connection. An action potential in the presynaptic cell releases transmitter after ≈0.5 ms and excites the next cell. Botulinum toxin stops release; curare-type drugs block the receptor.',
  },
  immune: {
    name: 'Immunological synapse', protein: 'TCR–peptide/MHC ringed by LFA-1–ICAM-1', color: [0.3, 0.9, 0.95],
    strengthPn: 2e4, formS: 30, matureS: 300, caDep: false, src: 'janeway', directed: true, lifeS: 3600,
    about: 'A T or NK cell that recognises its target builds a bull’s-eye contact and holds on: minutes for a killer delivering perforin, hours for a naive T cell being activated.',
  },
  platelet: {
    name: 'Platelet aggregate', protein: 'αIIbβ3 – fibrinogen – αIIbβ3', color: [1.0, 0.85, 0.35],
    strengthPn: 4e3, formS: 5, matureS: 120, caDep: true, src: 'robbins',
    about: 'Activated platelets switch αIIbβ3 on, and fibrinogen bridges them into a plug. Aspirin and clopidogrel stop activation; EDTA and citrate stop the calcium-dependent bridge.',
  },
  rouleaux: {
    name: 'Rouleaux', protein: 'Fibrinogen bridges between red cells', color: [1.0, 0.35, 0.35],
    strengthPn: 150, formS: 20, matureS: 60, caDep: false, src: 'guyton',
    about: 'In still plasma, red cells stack like coins. The bridges are weak: a shear stress of a few tenths of a pascal pulls them apart, which is why rouleaux are seen in slow flow and on slides but not in arteries.',
  },
  chain: {
    name: 'Shared cell wall', protein: 'Unsplit septum (peptidoglycan / chitin)', color: [0.75, 0.75, 0.75],
    strengthPn: 1e5, formS: Infinity, matureS: 1, caDep: false, src: 'murray',
    about: 'Some microbes do not finish separating after division: streptococci form chains, staphylococci grape-like clusters, Bacillus and cyanobacteria filaments, moulds septate hyphae.',
  },
  pilus: {
    name: 'Conjugation pilus', protein: 'F-type sex pilus and mating-pair bridge', color: [1.0, 0.45, 0.85],
    strengthPn: 400, formS: 120, matureS: 60, caDep: false, src: 'murray', directed: true,
    about: 'A donor with a conjugative plasmid reaches out with a pilus, pulls a recipient close and passes a copy of the plasmid across — resistance genes included. ≈100 kb moves in about two minutes.',
  },
};

// Resistance classes that travel on plasmids (bla, KPC/NDM, ESBL, aac/aph, tet, erm, vanA,
// mcr-1, sul). Chromosomal mutations (gyrA, rpoB, katG) do not move by conjugation.
export const PLASMID_CLASSES = ['betaLactam', 'carbapenem', 'cephalosporin', 'penicillinClass', 'aminoglycoside', 'tetracycline', 'macrolide', 'glycopeptide', 'polymyxin', 'folateInhibitor'];
// Conjugative transfer at ≈770 bp/s (Hfr: 4.6 Mb in ≈100 min); a 100 kb R-plasmid.
export const PLASMID_KB = 100;
export const TRANSFER_BP_S = 770;

// Calcium sensitivity of cadherins: adhesion falls apart below ≈0.1 mM free Ca²⁺ (the
// “calcium switch” uses 0.05 mM vs 1.8 mM). Hill, K = 0.3 mM, n = 3.
export function cadherinCaFactor(freeCaMM) {
  const x = Math.pow(Math.max(0, freeCaMM) / 0.3, 3);
  return x / (1 + x);
}
// Gap junction pH gating (Spray et al. 1981): half-closed near pH 6.8, steep (n ≈ 4).
export function gapOpenFraction(pH) {
  return 1 / (1 + Math.pow(10, 4 * (6.8 - pH)));
}
// Free extracellular calcium after chelators: EDTA, EGTA and citrate bind 1:1.
export function freeCalcium(world, x, y) {
  const env = world.env;
  let ca = env.m.ca || 0;
  for (const id of ['cacl2']) ca += env.sample(id, x, y) * 1000;
  for (const id of ['edta', 'egta', 'citrate']) ca -= env.sample(id, x, y) * 1000;
  return Math.max(0, ca);
}
// Gap-junction blockers (fraction blocked). Carbenoxolone IC50 ≈30 µM, heptanol ≈1.5 mM.
function gapBlock(world, x, y) {
  const env = world.env;
  if (!env.grids.size) return 0;
  const cbx = env.sample('carbenoxolone', x, y), hep = env.sample('heptanol', x, y);
  const a = cbx > 0 ? (cbx / 3e-5) ** 2 / (1 + (cbx / 3e-5) ** 2) : 0;
  const b = hep > 0 ? (hep / 1.5e-3) ** 3 / (1 + (hep / 1.5e-3) ** 3) : 0;
  return Math.max(a, b);
}

// ------------------------------------------------------------------ which cell builds what
const ID = (s) => new Set(s.split(' '));
const RBC_STACK = ID('rbc horseRBC sheepRBC');
const T_CELLS = ID('cd4 cd8 treg th17 nk mait gammaDelta jurkat');
const APCS = ID('dendritic macrophage bcell plasmacytoidDC langerhans alveolarMacrophage kupffer monocyte zebrafishMacrophage avianMacrophage');
const CHAINS = ID('strep bacillus anabaena lactobacillus smutans vre streptomyces mold aspergillus staph mrsa');
const CONJ = ID('ecoli klebsiella salmonella shigella pseudomonas acinetobacter serratia proteus vibrio vre enterobacter citrobacter');
const GAP_ONLY = ID('astrocyte osteocyte osteoblast lensFibre granulosa cajal deitersCell mullerGlia sinoatrial purkinjeFibre telocyte');
const ENDO = ID('endothelial bbbEndothelial lymphaticEndothelial cornealEndothelium');
const ISLET = ID('betaCell alphaCell deltaCell ppCell pigIslet');
const NO_JUNCTION = ID('chondrocyte rabbitChondrocyte adipocyte beigeAdipocyte brownAdipocyteMouse sperm egg fishSperm stemCell hsc');
const EPI_CATS = new Set(['Skin & epithelia', 'Epithelial', 'Lung', 'Respiratory', 'Kidney', 'Digestive', 'Excretory', 'Secretory', 'Skin', 'Organs']);

const KIT_CACHE = new Map();
// Returns { kit: Set<junction>, cad: 'E'|'N'|'VE'|null, pre: bool (can send synapses), post: bool }
export function kitOf(type) {
  let k = KIT_CACHE.get(type.id);
  if (k) return k;
  k = { kit: new Set(), cad: null, pre: false, post: false, apc: false, tcell: false, conj: false };
  const B = type.behaviors || [], id = type.id, kd = type.kingdomName, fam = type.style?.fam;
  if (type.junctions) {
    for (const j of type.junctions) k.kit.add(j);
    k.cad = type.cadherin || (k.kit.has('adherens') ? 'E' : null);
    k.pre = k.kit.has('synapse') && (B.includes('fire') || B.includes('excitable') || type.cat === 'Nervous');
    k.post = k.kit.has('synapse');
    k.conj = k.kit.has('pilus');
  } else if (kd === 'plant') {
    if (!type.phys?.dead && !/guard|pollen|synergid/i.test(id)) k.kit.add('plasmodesma');
  } else if (kd === 'bacteria' || kd === 'fungus') {
    if (CHAINS.has(id)) k.kit.add('chain');
    if (CONJ.has(id)) { k.kit.add('pilus'); k.conj = true; }
  } else if (kd === 'animal' && !NO_JUNCTION.has(id)) {
    const excit = B.includes('fire') || B.includes('excitable');
    const muscleFibre = B.includes('contract') && fam === 11;
    if (RBC_STACK.has(id)) k.kit.add('rouleaux');
    else if (id === 'platelet') k.kit.add('platelet');
    else if (T_CELLS.has(id)) { k.kit.add('immune'); k.tcell = true; }
    else if (APCS.has(id)) { k.apc = true; }
    else if (B.includes('beat') && type.cat !== 'Digestive') { k.kit.add('adherens').add('desmosome').add('gap'); k.cad = 'N'; }
    else if (GAP_ONLY.has(id)) k.kit.add('gap');
    else if (ISLET.has(id)) { k.kit.add('adherens').add('gap'); k.cad = 'E'; }
    else if (ENDO.has(id)) { k.kit.add('adherens').add('tight').add('gap'); k.cad = 'VE'; }
    else if (/hepatocyte/i.test(id)) { k.kit.add('adherens').add('tight').add('desmosome').add('gap'); k.cad = 'E'; }
    else if (/keratinocyte/i.test(id)) { k.kit.add('adherens').add('desmosome').add('gap'); k.cad = 'E'; }
    else if (/smooth/i.test(id)) { k.kit.add('adherens').add('gap'); k.cad = 'N'; }
    else if (excit || fam === 6 || id === 'rod' || id === 'cone' || id === 'hairCell') { k.kit.add('synapse'); k.pre = excit || fam === 6 || id === 'rod' || id === 'cone' || id === 'hairCell'; k.post = true; }
    else if (muscleFibre) { k.kit.add('synapse'); k.post = true; }
    else if (/fibroblast|myofibroblast|mesangial|stellate|tenocyte|pericyte|synoviocyte|valveInterstitial|keratocyte/i.test(id) || type.cat === 'Connective' || type.cat === 'Connective & bone') { k.kit.add('adherens').add('gap'); k.cad = 'N'; }
    else if (EPI_CATS.has(type.cat) || /epitheli|hela|mcf7|a549|hek293|cho|mdck|caco/i.test(id) || type.cat === 'Endocrine' || type.cat === 'Cell lines' || type.cat === 'Cell line') {
      k.kit.add('adherens').add('tight').add('desmosome'); k.cad = 'E';
    }
  }
  KIT_CACHE.set(type.id, k);
  return k;
}

// Can a and b build junction j? For directed junctions, a is the sender.
function compatible(world, j, a, ta, ka, b, tb, kb) {
  switch (j) {
    case 'adherens': case 'desmosome': case 'tight':
      // Cadherins are homophilic: E sticks to E, N to N. This is what makes mixed tissues sort
      // themselves out (Steinberg's differential adhesion). They also cannot engage at all
      // without extracellular calcium, so no cadherin junction forms in EDTA/EGTA.
      return ka.kit.has(j) && kb.kit.has(j) && ka.cad === kb.cad && !a.detached && !b.detached
        && cadherinCaFactor(freeCalcium(world, (a.x + b.x) / 2, (a.y + b.y) / 2)) > 0.3;
    case 'gap': return ka.kit.has('gap') && kb.kit.has('gap');
    case 'plasmodesma': return ka.kit.has(j) && kb.kit.has(j);
    case 'synapse': return ka.pre && kb.post && ka.kit.has('synapse');
    case 'immune': {
      if (!ka.tcell) return false;
      if (kb.apc) return !!(b.flags.loaded || b.eaten > 0);
      // killers grip infected or transformed cells
      if (ta.id === 'cd8' || ta.id === 'nk' || ta.id === 'gammaDelta' || ta.id === 'mait')
        return (b.infections && b.infections.some((f) => f.progress > 0.15)) || (b.flags.cancer && !b.flags.immuneEvasion);
      return false;
    }
    case 'platelet': return ka.kit.has(j) && kb.kit.has(j) && (a.phase2 > 0.4 || b.phase2 > 0.4);
    case 'rouleaux': {
      if (!(ka.kit.has(j) && kb.kit.has(j))) return false;
      const m = world.env.mediumId; // fibrinogen is needed: plasma or whole blood, not saline or culture medium
      return m === 'plasma' || m === 'blood';
    }
    case 'pilus': return ka.conj && kb.kit.has('pilus') && isDonor(a, ta) && !isDonor(b, tb);
    default: return false;
  }
}

// Only ACQUIRED resistance rides on a plasmid. Intrinsic resistance (E. coli's outer membrane
// keeping vancomycin out, for instance) is a property of the species and does not transfer.
export function plasmidOf(c, t) {
  const out = {};
  for (const cls of PLASMID_CLASSES) {
    const v = Math.max(c.resist?.[cls] || 1, (t.plasmids && t.resist?.[cls]) || 1);
    if (v >= 8) out[cls] = v;
  }
  return out;
}
function isDonor(c, t) { if (c.flags.plasmid) return true; for (const k in plasmidOf(c, t)) return true; return false; }

const pairKey = (a, b) => (a < b ? a + ':' + b : b + ':' + a);

// ------------------------------------------------------------------ world API
export function initJunctions(world) {
  world.bonds = new Map();      // key -> bond
  world.bondIdx = new Map();    // cell id -> bond[]
  world.contactT = new Map();   // key|type -> { t, seen }
  world.junctionsOn = true;
  world.jStats = { formed: 0, broken: 0, transmitted: 0, conjugations: 0, coupled: 0, caWaves: 0, byType: {} };
  world.bondFor = (a, b, type) => { const k = pairKey(a.id, b.id); const arr = world.bonds.get(k); return arr ? arr.find((x) => x.type === type) : null; };
}

export function addBond(world, a, b, type, opts = {}) {
  if (!world.bonds) initJunctions(world);
  const k = pairKey(a.id, b.id);
  let arr = world.bonds.get(k);
  if (!arr) { arr = []; world.bonds.set(k, arr); }
  if (arr.some((x) => x.type === type)) return null;
  const J = JUNCTIONS[type];
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  const rest = type === 'synapse' ? Math.max(d, (a.r + b.r) * 0.9) : (a.r + b.r) * (type === 'rouleaux' ? 0.55 : type === 'chain' ? 0.95 : 0.88);
  const bond = { a: a.id, b: b.id, type, age: opts.age ?? 0, rest, strength: 0, maturity: opts.age ? 1 : 0, open: 1, tension: 0, from: opts.from ?? a.id, progress: 0, manual: !!opts.manual };
  bond.strength = J.strengthPn * Math.min(1, 0.05 + bond.age / J.matureS);
  arr.push(bond);
  world.jStats.formed++;
  world.jStats.byType[type] = (world.jStats.byType[type] || 0) + 1;
  return bond;
}
export function removeBond(world, bond, why) {
  const k = pairKey(bond.a, bond.b);
  const arr = world.bonds.get(k);
  if (!arr) return;
  const i = arr.indexOf(bond);
  if (i >= 0) arr.splice(i, 1);
  if (!arr.length) world.bonds.delete(k);
  world.jStats.broken++;
  world.jStats.byType[bond.type] = Math.max(0, (world.jStats.byType[bond.type] || 1) - 1);
  if (why) { world.lastBreak = { type: bond.type, why, t: world.time }; world.emit && world.emit('junctionBroken', { bond, why }); }
}
export function bondsOf(world, c) { return (world.bondIdx && world.bondIdx.get(c.id)) || []; }
export function allBonds(world) { const out = []; if (world.bonds) for (const arr of world.bonds.values()) for (const b of arr) out.push(b); return out; }
export function cutBondsOf(world, c, types, why = 'cut') {
  let n = 0;
  for (const b of [...bondsOf(world, c)]) if (!types || types.includes(b.type)) { removeBond(world, b, why); n++; }
  rebuildIndex(world);
  return n;
}
function rebuildIndex(world) {
  for (const id of world.bondIdx.keys()) { const c = world.byId.get(id); if (c) c.bonded = 0; }
  world.bondIdx.clear();
  for (const arr of world.bonds.values()) for (const b of arr) {
    let x = world.bondIdx.get(b.a); if (!x) world.bondIdx.set(b.a, (x = [])); x.push(b);
    let y = world.bondIdx.get(b.b); if (!y) world.bondIdx.set(b.b, (y = [])); y.push(b);
  }
  for (const [id, arr] of world.bondIdx) { const c = world.byId.get(id); if (c) c.bonded = arr.length; }
}
const MAX_PER_CELL = { rouleaux: 2, chain: 4, pilus: 1, immune: 1, platelet: 6, synapse: 6, adherens: 6, desmosome: 6, tight: 6, gap: 6, plasmodesma: 8 };
function countType(world, c, type) { const arr = world.bondIdx.get(c.id); if (!arr) return 0; let n = 0; for (const b of arr) if (b.type === type) n++; return n; }
// Try to build a junction by hand (link tool). Returns the bond or a reason string.
export function tryLink(world, a, b) {
  const ta = world.typeOf(a), tb = world.typeOf(b);
  if (!a.alive || !b.alive) return 'Dead cells build no junctions.';
  const ka = kitOf(ta), kb = kitOf(tb);
  const order = ['synapse', 'immune', 'pilus', 'adherens', 'desmosome', 'tight', 'gap', 'plasmodesma', 'platelet', 'rouleaux'];
  for (const j of order) {
    if (compatible(world, j, a, ta, ka, b, tb, kb)) return addBond(world, a, b, j, { manual: true, age: JUNCTIONS[j].matureS * 0.2 });
    if (JUNCTIONS[j].directed && compatible(world, j, b, tb, kb, a, ta, ka)) return addBond(world, b, a, j, { manual: true, age: JUNCTIONS[j].matureS * 0.2 });
  }
  if (!ka.kit.size && !kb.kit.size && !ka.apc && !kb.apc) return `Neither ${ta.name} nor ${tb.name} builds cell–cell junctions.`;
  if (ka.cad && kb.cad && ka.cad !== kb.cad) return `Cadherins are homophilic: ${ka.cad}-cadherin (${ta.name}) will not bind ${kb.cad}-cadherin (${tb.name}).`;
  if (ta.kingdomName !== tb.kingdomName) return `${ta.name} and ${tb.name} share no junction proteins.`;
  return `${ta.name} and ${tb.name} have no compatible junction under these conditions (check calcium, activation or medium).`;
}

// ------------------------------------------------------------------ main step
export function stepJunctions(world, dt) {
  if (!world.bonds) initJunctions(world);
  if (!world.junctionsOn || dt <= 0) return;
  const S = world.jStats;
  S.transmitted = 0; S.coupled = 0;
  rebuildIndex(world);

  // ---- 1. age, gate and break existing junctions -----------------------------------
  for (const [key, arr] of [...world.bonds]) {
    for (const bond of [...arr]) {
      const a = world.byId.get(bond.a), b = world.byId.get(bond.b);
      if (!a || !b) { removeBond(world, bond); continue; }
      const J = JUNCTIONS[bond.type];
      // Death closes almost everything. Gap junctions shut when a neighbour's Ca²⁺ floods in —
      // the reason one dying cell does not drag its coupled neighbours down with it.
      if ((!a.alive || !b.alive) && bond.type !== 'plasmodesma' && bond.type !== 'chain') { removeBond(world, bond, 'partner died'); continue; }
      if (bond.type === 'plasmodesma' && (!a.alive || !b.alive)) { bond.open = 0; bond.callose = true; }
      bond.age += dt;
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      let f = Math.min(1, 0.05 + bond.age / J.matureS);
      // calcium: cadherin junctions and the αIIbβ3 bridge need it; mature desmosomes do not
      if (J.caDep === true || (J.caDep === 'immature' && bond.age < J.matureS)) {
        const caf = cadherinCaFactor(freeCalcium(world, mx, my));
        f *= caf;
        if (caf < 0.15) { bond.caLoss = (bond.caLoss || 0) + dt; if (bond.caLoss > 60) { removeBond(world, bond, 'no free Ca²⁺ — cadherins let go (calcium switch)'); continue; } } else bond.caLoss = 0;
      }
      // proteases (trypsin) and detachment cut the extracellular domains
      if ((bond.type === 'adherens' || bond.type === 'desmosome' || bond.type === 'tight') && ((a.fx && a.fx.detach > 0.5) || (b.fx && b.fx.detach > 0.5))) { removeBond(world, bond, 'cadherins cleaved (trypsin / detachment)'); continue; }
      // EMT: transformed cells that have lost E-cadherin let go of their neighbours
      if (bond.type === 'adherens' && (a.flags.emt || b.flags.emt)) { removeBond(world, bond, 'E-cadherin lost (epithelial–mesenchymal transition)'); continue; }
      bond.maturity = f;
      bond.strength = J.strengthPn * f;
      // gating of channels
      if (bond.type === 'gap') {
        const L = a.local || b.local;
        const pH = L ? L.pH : world.env.pH;
        bond.open = gapOpenFraction(pH) * (1 - gapBlock(world, mx, my)) * Math.min(1, bond.age / J.formS);
      } else if (bond.type === 'plasmodesma' && !bond.callose) bond.open = 1;
      // flow: hydrodynamic force on the smaller cell vs the bond (Goldman F ≈ 32 r² τ)
      if (world.flow && world.shearPa > 0 && Math.abs(my - world.flow.y) < world.flow.r) {
        const rr = Math.min(a.r, b.r), u = 1 - ((my - world.flow.y) / world.flow.r) ** 2;
        const F = 32 * rr * rr * world.shearPa * (1 - u * 0.5);
        bond.tension = Math.max(bond.tension * 0.9, F);
        if (F > bond.strength && !a.fixed && !b.fixed) { removeBond(world, bond, `sheared apart (${(F / 1000).toFixed(F > 1000 ? 1 : 3)} nN > ${(bond.strength / 1000).toFixed(bond.strength > 1000 ? 1 : 3)} nN)`); continue; }
      } else bond.tension *= 0.9;
      // limited-life contacts
      if (J.lifeS && bond.age > J.lifeS && !bond.manual) { removeBond(world, bond, 'contact completed'); continue; }
      // occasional separation of chains (autolysins finish the septum)
      if (bond.type === 'chain' && world.rng() < dt / (12 * 3600)) { removeBond(world, bond, 'septum split'); continue; }
    }
  }
  rebuildIndex(world);

  // ---- 2. new junctions where compatible cells stay in contact ------------------------
  const now = world.time;
  for (const a of world.cells) {
    if (!a.alive) continue;
    const ta = world.typeOf(a); if (!ta) continue;
    const ka = kitOf(ta);
    if (!ka.kit.size) continue;
    const mine = world.bondIdx.get(a.id);
    const cap = ka.kit.has('synapse') ? 4 : ka.kit.has('pilus') ? 1 : ka.kit.has('immune') ? 1 : 8;
    if (mine && mine.length >= cap * 3) continue;
    const reach = (a.r || 5) * (ka.kit.has('synapse') ? 3.2 : 2.2) + 4;
    world.query(a.x, a.y, reach, (b) => {
      if (b === a || !b.alive || b.id < a.id && !ka.pre && !ka.tcell && !ka.conj) return;
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      // an F-pilus reaches several µm out, so a donor finds partners it is not touching
      const touch = ka.conj ? a.r + b.r + 6 : (a.r + b.r) * (ka.kit.has('synapse') ? 1.8 : 1.12) + 1;
      if (d > touch) return;
      const tb = world.typeOf(b); if (!tb) return;
      const kb = kitOf(tb);
      for (const j of ka.kit) {
        if (j === 'chain') continue;
        if (!compatible(world, j, a, ta, ka, b, tb, kb)) continue;
        if (countType(world, a, j) >= MAX_PER_CELL[j] || countType(world, b, j) >= MAX_PER_CELL[j]) continue;
        if (j === 'synapse' && d > touch) continue;
        const k = pairKey(a.id, b.id);
        const arr = world.bonds.get(k);
        if (arr && arr.some((x) => x.type === j)) continue;
        if (j === 'tight' && !(arr && arr.some((x) => x.type === 'adherens'))) continue; // tight junctions need adherens first
        if (j === 'pilus') {
          // mating-pair formation is a chance event each time a pilus tip meets a recipient
          if (world.rng() < dt / JUNCTIONS.pilus.formS) addBond(world, a, b, j, { from: a.id });
          continue;
        }
        const k2 = pairKey(a.id, b.id) + '|' + j;
        let ct = world.contactT.get(k2);
        if (!ct) { ct = { t: 0, seen: now }; world.contactT.set(k2, ct); }
        ct.t += now - ct.seen > dt * 1.5 ? 0 : dt; ct.seen = now;
        if (ct.t >= JUNCTIONS[j].formS) { addBond(world, a, b, j, { from: a.id }); world.contactT.delete(k2); }
      }
    });
  }
  // forget stale contacts
  if (world.contactT.size > 20000 || Math.floor(now / 60) !== Math.floor((now - dt) / 60)) for (const [k, v] of world.contactT) if (now - v.seen > 30) world.contactT.delete(k);
  rebuildIndex(world);

  // ---- 3. what flows through them -----------------------------------------------------
  const spikedNow = (c) => c.spikeT > now - dt - 1e-9;
  for (const arr of world.bonds.values()) for (const bond of arr) {
    const a = world.byId.get(bond.a), b = world.byId.get(bond.b);
    if (!a || !b) continue;
    const t = bond.type;
    if (t === 'gap' || t === 'plasmodesma') {
      const g = bond.open;
      if (g <= 0.02) continue;
      S.coupled++;
      // dye coupling: Lucifer yellow (457 Da) fills the coupled neighbours within minutes
      if ((a.dye || 0) + (b.dye || 0) > 0.001) {
        const k = (t === 'plasmodesma' ? 0.004 : 0.008) * g * dt;
        const flux = Math.min(0.45, k) * ((a.dye || 0) - (b.dye || 0));
        a.dye = (a.dye || 0) - flux; b.dye = (b.dye || 0) + flux;
      }
      // metabolic coupling: ATP and small metabolites equalise slowly
      if (a.alive && b.alive) {
        const m = Math.min(0.3, 0.002 * g * dt) * (a.atp - b.atp);
        a.atp -= m; b.atp += m;
      }
      // calcium waves: IP₃ diffusing through the junction re-triggers release next door.
      // Astrocytes ≈15 µm/s (Cornell-Bell 1990); plant roots ≈400 µm/s (Choi 2014).
      const v = t === 'plasmodesma' ? 400 : 15;
      for (const [p, q] of [[a, b], [b, a]]) {
        if ((p.ca || 0) > 0.6 && (q.ca || 0) < 0.15 && !(q.caRefr > now) && !q.caAt && q.alive) {
          q.caAt = now + Math.hypot(a.x - b.x, a.y - b.y) / v / Math.max(0.05, g);
        }
      }
      // electrical coupling: an action potential spreads straight across
      if (t === 'gap' && g > 0.3) {
        if (spikedNow(a) && b.alive) { b.stim = (b.stim || 0) + 40 * g; S.transmitted++; }
        if (spikedNow(b) && a.alive) { a.stim = (a.stim || 0) + 40 * g; S.transmitted++; }
        // pacemaker entrainment: coupled oscillators pull each other's phase (any beating pair)
        if (a.beatPh !== undefined && b.beatPh !== undefined && world.typeOf(a).behaviors.includes('beat') && world.typeOf(b).behaviors.includes('beat')) {
          const dd = b.beatPh - a.beatPh, s = Math.sin(2 * Math.PI * dd) * Math.min(dt, 0.05) * 2.5 * g;
          a.beatPh += s; b.beatPh -= s;
        }
        // smooth muscle and the gut: contraction spreads through the syncytium
        if ((a.phase2 || 0) > 0.6 && world.typeOf(b).behaviors.includes('contract') && !world.typeOf(b).behaviors.includes('beat')) b.stim = Math.max(b.stim || 0, 0.4 * g);
      }
    } else if (t === 'synapse') {
      const pre = world.byId.get(bond.from) || a, post = pre === a ? b : a;
      if (!spikedNow(pre) || !post.alive) continue;
      // botulinum (SNARE cleavage) stops release; curare-type drugs block the receptor
      if (pre.fx && pre.fx.snare > 0.5) continue;
      const tp = world.typeOf(post);
      const blocked = post.fx && ((post.fx.antagonist.nAChR || 0) > 0.7);
      if (blocked) continue;
      const w = bond.maturity;
      if (tp.behaviors.includes('contract')) post.stim = Math.max(post.stim || 0, 1.2 * w); // the NMJ has a safety factor of 3–5: every impulse gets through
      else post.stim = (post.stim || 0) + 30 * w;
      post.glow = Math.max(post.glow || 0, 0.4);
      S.transmitted++;
    } else if (t === 'platelet') {
      // ADP and thromboxane from an activated platelet recruit the ones it holds
      const P2Y12 = (p) => (p.fx && p.fx.antagonist.P2Y12) || 0;
      for (const [p, q] of [[a, b], [b, a]]) if (p.phase2 > 0.6 && q.phase2 < p.phase2) q.phase2 += (p.phase2 - q.phase2) * Math.min(1, dt / 30) * (1 - P2Y12(q) * 0.8) * (q.flags.cox1Blocked ? 0.4 : 1);
    } else if (t === 'pilus') {
      const donor = world.byId.get(bond.from) || a, rec = donor === a ? b : a;
      bond.progress += (TRANSFER_BP_S * dt) / (PLASMID_KB * 1000);
      if (bond.progress >= 1) {
        const pl = plasmidOf(donor, world.typeOf(donor));
        const had = Object.keys(rec.resist || {}).length;
        const classes = Object.keys(pl);
        rec.resist = { ...rec.resist };
        for (const k in pl) rec.resist[k] = Math.max(rec.resist[k] || 1, pl[k]);
        rec.flags.plasmid = true; // the conjugative plasmid itself transfers (F+ → F+)
        rec.mutations = [...(rec.mutations || []), classes.length ? 'R-plasmid' : 'F-plasmid'];
        rec.glow = 1;
        S.conjugations++;
        world.emit && world.emit('conjugation', { donor, rec, classes: Object.keys(pl), had });
        removeBond(world, bond);
      }
    } else if (t === 'immune') {
      // the killer kills, the helper licenses — the synapse just holds them together; the
      // interaction layer applies the outcome. A dead target releases the killer.
    }
  }

  // ---- 4. calcium wave bookkeeping -----------------------------------------------------
  for (const c of world.cells) {
    if (c.caAt && now >= c.caAt) { c.caAt = 0; c.ca = 1; c.caRefr = now + 20; S.caWaves++; c.glow = Math.max(c.glow || 0, 0.5); }
    if (c.ca) { c.ca *= Math.exp(-dt / 8); if (c.ca < 0.01) c.ca = 0; }
    if (c.dye && c.dye < 1e-4) c.dye = 0;
  }
}

// Spring forces: junctions hold cells at their contact distance. Called from world.physics.
export function junctionMechanics(world, dt) {
  if (!world.bonds || !world.bonds.size || !world.junctionsOn) return;
  const k = Math.min(0.9, dt * 1.5 + 0.1);
  const torn = [];
  for (const arr of world.bonds.values()) for (const bond of arr) {
    const a = world.byId.get(bond.a), b = world.byId.get(bond.b);
    if (!a || !b) continue;
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01;
    // Breaking is force-based (flow, tools, proteases — see stepJunctions and pullCell).
    // Self-propulsion cannot do it: a swimming bacterium pushes with ≈0.5 pN and a crawling
    // cell with a few nN, far below what a junction holds. Only a gross displacement (a cell
    // dragged across the dish) tears the contact geometrically.
    const maxD = bond.type === 'synapse' ? Math.max(bond.rest * 3, (a.r + b.r) * 4) : (a.r + b.r) * 4 + 30;
    if (d > maxD && bond.type !== 'plasmodesma') { torn.push(bond); continue; }
    const stiff = bond.type === 'rouleaux' ? 0.5 : bond.type === 'synapse' ? 0.05 : bond.type === 'immune' ? 0.3 : 1;
    const err = (d - bond.rest) * (stiff >= 1 && d > bond.rest * 1.3 ? 1 : k * stiff * Math.max(0.2, bond.maturity));
    if (Math.abs(err) < 1e-4) continue;
    const ma = a.fixed || a.grabbed ? 0 : 1 / Math.max(1, a.r), mb = b.fixed || b.grabbed ? 0 : 1 / Math.max(1, b.r);
    const tot = ma + mb; if (tot <= 0) continue;
    const ux = dx / d, uy = dy / d;
    a.x += ux * err * (ma / tot); a.y += uy * err * (ma / tot);
    b.x -= ux * err * (mb / tot); b.y -= uy * err * (mb / tot);
  }
  for (const b of torn) removeBond(world, b, 'torn apart (over-stretched)');
  if (torn.length) rebuildIndex(world);
}

// Daughters of chain-formers stay attached; plant daughters share a cell plate full of
// primary plasmodesmata; epithelial daughters keep their adherens contact through cytokinesis.
export function onDivide(world, mother, daughter, type) {
  if (!world.bonds) initJunctions(world);
  const k = kitOf(type);
  if (k.kit.has('chain')) {
    const n = bondsOf(world, mother).filter((b) => b.type === 'chain').length;
    // staphylococci divide in alternating planes (clusters); streptococci in one plane (chains of 2 neighbours)
    if (n < (/staph|mrsa/.test(type.id) ? 4 : 2)) addBond(world, mother, daughter, 'chain', { age: 1 });
  }
  if (k.kit.has('plasmodesma')) addBond(world, mother, daughter, 'plasmodesma', { age: 60 });
  if (k.kit.has('adherens') && !mother.flags.emt) addBond(world, mother, daughter, 'adherens', { age: 600 });
  if (k.kit.has('gap')) addBond(world, mother, daughter, 'gap', { age: 600 });
  // daughters inherit the dye they were born with, halved
  if (mother.dye) { mother.dye /= 2; daughter.dye = mother.dye; }
}

export function junctionSummary(world) {
  const by = {};
  let n = 0;
  if (world.bonds) for (const arr of world.bonds.values()) for (const b of arr) { by[b.type] = (by[b.type] || 0) + 1; n++; }
  return { n, by, stats: world.jStats };
}

// Teaching helper for tools that pull on a cell with a known force (pN): every junction
// weaker than the pull breaks, strongest last. Returns the list of broken junction types.
export function pullCell(world, c, forcePn) {
  const broken = [];
  const alive = [...bondsOf(world, c)];
  // the load is shared between every junction the cell holds; any that is weaker than its
  // share breaks, which loads the rest more — junctions unzip from the weakest up.
  let changed = true;
  while (changed && alive.length) {
    changed = false;
    const share = forcePn / alive.length;
    for (const b of [...alive]) if (b.strength < share) {
      removeBond(world, b, `pulled apart (${forcePn >= 1000 ? (forcePn / 1000).toFixed(1) + ' nN' : forcePn.toFixed(0) + ' pN'})`);
      broken.push(b.type); alive.splice(alive.indexOf(b), 1); changed = true;
    }
  }
  rebuildIndex(world);
  return { broken, holding: alive.reduce((s, b) => s + b.strength, 0), left: alive.length };
}
export { kill as killCell };
