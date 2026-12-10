// Reproduction: mitotic sub-phases and realistic division modes.
// Sources named inline. All durations are fractions of the M-phase (cy.M) the cell
// type already declares, so timings stay consistent with the 24 h reference cycle
// (Alberts, Molecular Biology of the Cell, 6e, ch. 17; mitosis ≈1 h in a 24 h cycle).

// Relative durations of the stages of mitosis + cytokinesis. A human cell in culture
// spends most of M in prophase/prometaphase aligning chromosomes, passes metaphase,
// then anaphase is strikingly fast (a few minutes), and the cleavage furrow ingresses
// through telophase and cytokinesis (Alberts 17-5; Mitchison & Salmon, anaphase ~1–4 min).
export const MITO_PHASES = [
  { name: 'prophase', frac: 0.30 },      // chromatin condenses, spindle begins
  { name: 'prometaphase', frac: 0.22 },  // envelope breaks down, kinetochores capture
  { name: 'metaphase', frac: 0.20 },     // chromosomes on the metaphase plate
  { name: 'anaphase', frac: 0.06 },      // sisters pulled apart — fast
  { name: 'telophase', frac: 0.10 },     // nuclei reform, furrow begins
  { name: 'cytokinesis', frac: 0.12 },   // actomyosin ring pinches the cell in two
];
// cumulative boundaries
const MITO_CUM = (() => { let a = 0; return MITO_PHASES.map((p) => (a += p.frac)); })();

// Given progress through M-phase (0..1), return the sub-stage index (0..5), its name,
// and the cleavage-furrow depth (0 = round, 1 = fully pinched). The furrow only exists
// from telophase onward and deepens through cytokinesis.
export function mitoProgress(progM) {
  const p = progM < 0 ? 0 : progM > 1 ? 1 : progM;
  let index = 0;
  for (let i = 0; i < MITO_CUM.length; i++) { if (p <= MITO_CUM[i]) { index = i; break; } index = i; }
  const name = MITO_PHASES[index].name;
  // furrow: starts at telophase (index 4), full by the end of cytokinesis
  const furrowStart = MITO_CUM[3]; // end of anaphase
  const furrow = p <= furrowStart ? 0 : Math.min(1, (p - furrowStart) / (1 - furrowStart));
  // metaphase-plate alignment metric (chromosomes gathered) for rendering
  const plate = index <= 2 ? Math.min(1, p / MITO_CUM[2]) : 1;
  return { index, name, furrow, plate };
}

// Which way a cell reproduces. Kept data-driven: a type may set `repro`, otherwise it
// is inferred from kingdom / behaviours / id. (Prescott, Cell Biology; Madigan, Brock
// Biology of Microorganisms, 15e for prokaryotic fission and budding.)
export function divisionModeOf(type) {
  if (type.repro) return type.repro;
  const B = type.behaviors || [], id = type.id || '', kd = type.kingdomName;
  if (/yeast|candida|saccharo|cryptococc|pichia/i.test(id) || B.includes('bud')) return 'budding';
  if (B.includes('meiosis') || B.includes('gamete') || /oocyte|spermatocyte|sporocyte/i.test(id)) return 'meiosis';
  if (B.includes('stem') || type.tissueRole === 'stem' || /stemCell|^hsc$|ipsc|satellite|basalKerat|cryptStem/i.test(id)) return 'asymmetric';
  if (kd === 'bacteria' || kd === 'archaea') return 'fission';
  return 'symmetric';
}

// Build the geometry/flags for one division event. `rng` is the world RNG.
//  - fission:   daughters split along the mother's long axis; a septum forms between them.
//  - budding:   a small bud appears at a persistent site and grows to full size.
//  - asymmetric: one daughter keeps the stem fate, the other differentiates (leaves the cycle).
//  - meiosis:   a reductional division — daughters are haploid (half DNA content).
//  - symmetric: two equal daughters in a random direction (the previous default).
export function planDivision(mode, c, type, rng) {
  const plan = {
    mode,
    // direction of the cleavage axis (daughters placed +/- along this)
    ang: rng() * Math.PI * 2,
    off: (c.r0 || 5) * 0.9,
    motherShift: 0.5,          // how far the mother is pushed back (fraction of off)
    daughterMass: 1,           // microbe daughter starting mass
    daughterSizeF: 1,          // animal daughter starting size factor
    daughterFlags: null,       // extra flags for the daughter only
    motherFlags: null,         // extra flags applied to the mother after division
    furrowAlong: false,        // furrow geometry follows c.angle (rod/plane of division)
  };
  if (mode === 'fission') {
    plan.ang = c.angle;              // split end-to-end
    plan.off = (c.r0 || 1) * 0.95;
    plan.furrowAlong = true;
  } else if (mode === 'budding') {
    // The bud emerges at a site the mother keeps between cycles (bud-scar polarity in
    // S. cerevisiae); the bud is small at birth (~0.3 of mother volume) and grows.
    if (c.budSite === undefined) c.budSite = rng() * Math.PI * 2;
    plan.ang = c.budSite + (rng() - 0.5) * 0.6;
    c.budSite = plan.ang;            // persist polarity for the next bud nearby
    plan.off = (c.r0 || 3) * 0.75;
    plan.motherShift = 0;            // mother stays put; only the bud is placed outward
    plan.daughterMass = 0.35;        // small bud that grows to full size via its mass (BNID 103007 ~ 0.3 V)
    // sizeF stays 1: the bud looks small through its low mass, then grows up to the parent's size.
  } else if (mode === 'asymmetric') {
    // One daughter inherits the stem programme; the other differentiates and leaves the
    // proliferative pool (becomes quiescent / committed).
    plan.daughterFlags = { differentiated: true, committed: true };
  } else if (mode === 'meiosis') {
    plan.daughterFlags = { haploid: true };
    plan.motherFlags = { haploid: true };
  }
  return plan;
}

// Haploid cells carry half the DNA; used by rendering (smaller nucleus) and by the
// accuracy checks. Returns the ploidy a daughter should have after a division of `mode`.
export function daughterPloidy(mode, motherPloidy = 2) {
  return mode === 'meiosis' ? Math.max(1, motherPloidy / 2) : motherPloidy;
}
