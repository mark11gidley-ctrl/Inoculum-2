// CELL–CELL INTERACTIONS
// Everything here is contact- or signal-mediated: cells read what their neighbours leave
// in the medium or what they touch, and nothing is scripted from above. Sources:
// Janeway's Immunobiology (antigen presentation, T-cell help, chemotaxis), Alberts
// (contact inhibition, paracrine signalling, juxtacrine Notch), Murray's Medical
// Microbiology and Miller & Bassler 2001 (quorum sensing), Robbins (wound signalling).
import { chemotacticDrift } from './physics.js';
import { kill } from './cellsim.js';

// Chemoattractant gradients a cell can climb. Each is a plain diffusing field in the
// environment, secreted by cells and cleared by diffusion — not a magic "go here" flag.
// D values are for peptides and small proteins in water (Phillips, Physical Biology of
// the Cell): a 1 kDa peptide ≈ 400 µm²/s, an 8 kDa chemokine ≈ 150 µm²/s.
export const SIGNALS = {
  // Released by damaged and necrotic cells: mitochondrial formyl peptides and ATP, the
  // classic damage-associated patterns. Neutrophils follow these within minutes.
  damp: { D: 400, half: 30, from: 'injury' },
  // Interleukin-8 / CXCL8 from activated macrophages and epithelium: recruits neutrophils.
  chemokine: { D: 15, half: 900, from: 'macrophage' },
  // Bacterial formyl peptides (fMLP) — bacteria start their proteins with formylmethionine
  // and we do not, which is why this is read as "foreign" at picomolar concentrations.
  fmlp: { D: 400, half: 60, from: 'bacteria' },
  // Acyl-homoserine lactone: the autoinducer Gram-negatives use to count themselves.
  autoinducer: { D: 300, half: 1800, from: 'bacteria' },
};

const KINGDOM_MICROBE = new Set(['bacteria', 'archaea', 'fungus']);

// Quorum threshold. Vibrio fischeri switches on luminescence at roughly 1–10 nM AHL
// (Miller & Bassler 2001); we use 5 nM, reached when enough neighbours secrete into
// the same patch of medium.
export const QUORUM_M = 5e-9;

// How many touching neighbours stop an adherent cell dividing. A confluent monolayer in
// culture is 6-fold packed, and that is where contact inhibition arrests growth (Alberts).
export const CONTACT_INHIBIT_N = 6;

function secrete(world, c, id, molar, radius) {
  if (world.secrete) world.secrete(c, id, molar, radius);
}

// Drift a cell up a gradient of one signal. Returns the speed actually applied (µm/s).
function climb(world, c, signal, speedUm, dt) {
  const env = world.env;
  const step = env.dx * 0.9;
  const here = env.sample(signal, c.x, c.y);
  if (here <= 1e-13) return 0;
  const gx = (env.sample(signal, c.x + step, c.y) - env.sample(signal, c.x - step, c.y)) / (2 * step);
  const gy = (env.sample(signal, c.x, c.y + step) - env.sample(signal, c.x, c.y - step)) / (2 * step);
  const mag = Math.hypot(gx, gy);
  if (mag <= 0) return 0;
  // Receptor occupancy saturates: the drift is proportional to the FRACTIONAL gradient,
  // which is why a cell can track a signal over several orders of magnitude (Janeway).
  const v = chemotacticDrift(mag, here, c.r || 7, speedUm);
  c.x += (gx / mag) * v * dt;
  c.y += (gy / mag) * v * dt;
  return v;
}

export function stepInteractions(world, dt) {
  if (!world.interactionsOn || dt <= 0) return;
  const env = world.env;
  const stats = world.interStats;
  stats.presented = 0; stats.helped = 0; stats.recruited = 0; stats.inhibited = 0; stats.quorum = 0;
  stats.anoikis = 0; stats.opsonised = 0; stats.degraded = 0;

  for (const c of world.cells) {
    const type = world.typeOf(c);
    if (!type) continue;
    const B = type.behaviors || [];
    const kd = type.kingdomName;

    // ---- 1. damage signals -------------------------------------------------------
    // A cell that dies by necrosis or lysis spills its contents; an apoptotic one is
    // packaged and does not. This is the whole difference between quiet turnover and
    // inflammation (Robbins), and here it is the actual rule rather than a label.
    if (!c.alive && !c.dampDone && c.deathMode !== 'apoptosis' && kd !== 'virus') {
      c.dampDone = true;
      secrete(world, c, 'damp', 2e-8, 40);
    }
    if (!c.alive) continue;

    // ---- 2. microbes advertise themselves ----------------------------------------
    if (KINGDOM_MICROBE.has(kd)) {
      if (!c.spore) {
        secrete(world, c, 'fmlp', 4e-11 * dt, 25);
        // Calibrated so one isolated cell holds about 1 nM around itself at steady state
        // (rate × τ/ln2) and a packed microcolony of eight or more crosses the 5 nM
        // threshold — quorum is a local density measure, which is why biofilms switch on
        // while the same cells scattered through the medium do not.
        if (kd === 'bacteria') secrete(world, c, 'autoinducer', 1.2e-12 * dt, 35);
      }
      // Quorum sensing: above threshold a population switches on group behaviour —
      // biofilm matrix, slower division, and in real pathogens virulence factors.
      const ai = env.sample('autoinducer', c.x, c.y);
      const q = ai >= QUORUM_M;
      if (q !== !!c.flags.quorum) { c.flags.quorum = q; c.flags.biofilm = q; }
      if (q) stats.quorum++;
    }

    // ---- 3. inflamed tissue calls for help ---------------------------------------
    // Macrophages and epithelium that meet a microbe or damage release CXCL8, which is
    // what actually recruits neutrophils. Without this step nothing would arrive.
    if (B.includes('phagocyte') || B.includes('innate')) {
      const alarm = Math.min(1, env.sample('fmlp', c.x, c.y) / 1e-11 + env.sample('damp', c.x, c.y) / 1e-9);
      if (alarm > 0.2) {
        c.flags.activatedMac = true;
        secrete(world, c, 'chemokine', 1.5e-10 * alarm * dt, 60);
      } else if (alarm < 0.05) c.flags.activatedMac = false;
    }

    // ---- 4. chemotaxis: follow the gradients --------------------------------------
    // Only when it has nothing in sight: a phagocyte tracks a visible target directly and
    // falls back on smelling the gradient when the target is too far to see.
    const speed = type.phys?.speed?.value || 0;
    if (speed > 0 && c.atp > 0.25 && !c.fixed && !c.chasing) {
      let moved = 0;
      if (B.includes('phagocyte') || B.includes('innate')) {
        // Neutrophils prefer the end-target signal (bacterial fMLP) over the intermediate
        // one (host chemokine) when both are present — a real and much-studied hierarchy.
        moved += climb(world, c, 'fmlp', speed, dt);
        if (moved === 0) moved += climb(world, c, 'damp', speed * 0.8, dt);
        if (moved === 0) moved += climb(world, c, 'chemokine', speed * 0.6, dt);
      }
      if (moved > 0) { c.chemotaxing = true; stats.recruited++; } else c.chemotaxing = false;
    }

    // ---- 5. antigen presentation and T-cell help ----------------------------------
    // A dendritic cell that has eaten something presents it; a naive CD4 cell that
    // touches a presenting cell is activated; an activated CD4 cell that touches a B
    // cell licenses it. Each step needs physical contact, as it does in a lymph node.
    if ((B.includes('apc') || B.includes('antigen-presenting')) && (c.eaten > 0 || c.flags.loaded)) {
      c.flags.loaded = true;
      world.query(c.x, c.y, (c.r || 8) + 14, (o) => {
        if (o === c || !o.alive || Math.hypot(o.x - c.x, o.y - c.y) > (c.r || 8) + 14) return;
        const ot = world.typeOf(o);
        if (!ot || !(ot.behaviors || []).includes('adaptive')) return;
        if (ot.id === 'cd4' && !o.flags.activated) { o.flags.activated = true; o.glow = 1; stats.presented++; }
        if (ot.id === 'cd8' && !o.flags.activated && world.immune?.cd4Help) { o.flags.activated = true; o.glow = 1; stats.presented++; }
      });
    }
    if (type.id === 'cd4' && c.flags.activated) {
      world.query(c.x, c.y, (c.r || 7) + 12, (o) => {
        if (o === c || !o.alive || Math.hypot(o.x - c.x, o.y - c.y) > (c.r || 7) + 12) return;
        const ot = world.typeOf(o);
        if (!ot) return;
        if (ot.id === 'bcell' && !o.flags.helped) { o.flags.helped = true; o.flags.activated = true; o.glow = 1; stats.helped++; }
        if ((ot.behaviors || []).includes('phagocyte')) o.flags.ifngPrimed = true; // IFN-γ licensing
      });
      if (world.immune) world.immune.cd4Help = true;
    }

    // ---- 6. contact inhibition of proliferation ------------------------------------
    // An adherent cell surrounded on all sides stops dividing; remove its neighbours and
    // it starts again. Cancer cells ignore this, which is exactly how they pile up.
    // Any cell that still runs a cycle and is not free-floating answers to crowding.
    let n = 0;
    const reach = (c.r || 6) * 2.2;
    world.query(c.x, c.y, reach, (o) => { if (o !== c && o.alive && Math.hypot(o.x - c.x, o.y - c.y) <= reach) n++; });
    c.neighbours = n;
    if (type.phys?.cycle && kd !== 'virus' && !B.includes('float')) {
      const crowded = n >= CONTACT_INHIBIT_N && !c.flags.cancer && !c.flags.contactLost;
      c.flags.contactInhibited = crowded;
      if (crowded) stats.inhibited++;
    }

    // ---- 7. anchorage dependence --------------------------------------------------
    // A normal adherent cell that touches neither a surface nor another cell kills
    // itself: anoikis, the reason a detached epithelial cell does not survive in the
    // bloodstream and the reason losing it is a step towards metastasis (Robbins).
    if (ANCHORED.has(type.cat) && !c.flags.cancer && kd !== 'virus' && !B.includes('float')) {
      // Attached means held by the dish floor or by a neighbour. A cell torn off by flow
      // and carried away in the medium has neither.
      const adrift = c.detached && (c.neighbours || 0) === 0;
      if (adrift) {
        c.anoikisT = (c.anoikisT || 0) + dt;
        if (c.anoikisT > 6 * 3600) { kill(c, 'apoptosis', world, 'Anoikis: an anchorage-dependent cell lost its grip'); stats.anoikis++; }
      } else c.anoikisT = 0;
    }

    // ---- 8. antibody from plasma and activated B cells ------------------------------
    // Antibody is secreted, diffuses, and coats whatever it meets. An opsonised microbe
    // is eaten several times faster — the step that makes the second exposure to a
    // pathogen so much quicker than the first (Janeway).
    if (type.id === 'plasmaCell' || (type.id === 'bcell' && c.flags.activated)) {
      world.query(c.x, c.y, 120, (o) => {
        if (o === c || !o.alive) return;
        const ot = world.typeOf(o);
        if (!ot || !KINGDOM_MICROBE.has(ot.kingdomName)) return;
        if (Math.hypot(o.x - c.x, o.y - c.y) > 120) return;
        if (!o.flags.opsonized) { o.flags.opsonized = true; stats.opsonised++; }
      });
    }

    // ---- 9. β-lactamase: resistance that protects the neighbours --------------------
    // A resistant bacterium does not just survive the drug, it destroys it, and the
    // susceptible cells around it live too. This is why satellite colonies grow around
    // a resistant one on an ampicillin plate (Murray, Medical Microbiology).
    const betaRes = c.resist?.betaLactam || type.resist?.betaLactam || 1;
    if (kd === 'bacteria' && betaRes >= 50 && env.grids.size) {
      const litres = (env.dx ** 2) * env.depthUm * 1e-15;
      const perS = 5e-18 / litres; // ≈1.4 nM/s per cell in a 2 mm dish, far more in a film
      for (const id of betaLactams(world.reg)) {
        if (env.sample(id, c.x, c.y) > 1e-12) { env.consumeChem(id, c.x, c.y, perS * dt); stats.degraded++; }
      }
    }
  }
}

// Cell categories that must stay anchored to live. Blood and immune cells are built to
// travel and are not on this list.
const ANCHORED = new Set(['Epithelial', 'Skin & epithelia', 'Skin', 'Connective', 'Connective & bone', 'Digestive', 'Respiratory', 'Lung', 'Kidney', 'Excretory', 'Secretory', 'Endocrine', 'Metabolic', 'Vascular']);
// Which substances in the library are β-lactams, worked out once from their own effect
// classes rather than from a hand-written list.
let BETA_CACHE = null;
function betaLactams(reg) {
  if (BETA_CACHE) return BETA_CACHE;
  const ids = [];
  for (const m of [...(reg.meds || []), ...(reg.chems || [])]) {
    if ((m.effects || []).some((e) => e.cls === 'betaLactam')) ids.push(m.id);
  }
  return (BETA_CACHE = ids);
}

// Divisions are blocked by crowding unless the cell has lost contact inhibition.
export function canDivide(c) { return !c.flags.contactInhibited; }
