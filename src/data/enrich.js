// Build-time enrichment for two cell classes the simulation leans on hardest:
// excitable neurons and the germ line. The raw cell catalogue was assembled by many
// hands, so firing behaviour and meiotic status were recorded unevenly — most neurons
// never got the `fire` tag the integrate-and-fire engine needs, and most germ cells
// never got a meiotic division mode. This module patches that in one audited place so
// the biology is consistent and sourced, rather than scattering flags across data files.
//
// Nothing here invents a cell; it only completes behaviour/physiology fields on cells
// that already exist, and only in the conservative, textbook-defensible direction.
//
// Sources: Kandel et al., Principles of Neural Science 5e (spiking vs graded neurons,
// pacemaking); Bean 2007, Nat Rev Neurosci 8:451 (intrinsic pacemaker currents);
// Alberts, Molecular Biology of the Cell 6e ch.17,21 (meiosis, ploidy); Gilbert,
// Developmental Biology 11e (gametogenesis, fertilisation, plant double fertilisation).

// --- neurons -------------------------------------------------------------------------
// Behaviours on a Nervous cell that mean it is NOT a projecting/interneuron and so must
// not be handed an action potential: glia, structural support and dividing precursors.
const NON_SPIKING_TAGS = ['glia', 'support', 'barrier', 'myelinate', 'stem'];

// Classic graded (non-spiking) neurons: they signal with sustained receptor/synaptic
// potentials, not Na+ spikes. Photoreceptors and the outer-retinal interneurons are the
// textbook examples (Kandel ch.26). Kept excitable, never given `fire`.
const GRADED_NEURONS = new Set([
  'rod', 'cone', 'owlRetinalRod', 'deepSeaRhodopsin',
  'bipolarNeuron', 'horizontalCell', 'amacrineCell',
]);

// Spontaneously active ("pacemaker") neurons that fire without input (Bean 2007;
// midbrain monoaminergic nuclei, suprachiasmatic clock, orexin, cerebellar Purkinje).
const PACEMAKER_NEURONS = new Set([
  'dopaNeuron', 'serotoninNeuron', 'suprachiasmaticNeuron', 'orexinNeuron', 'purkinje',
]);

// Sensory-tab cells that genuinely encode in spikes (afferent/projection sensory neurons
// and intrinsically photosensitive RGCs), as opposed to graded receptor cells (hair
// cells, photoreceptors, encapsulated mechanoreceptor corpuscles).
const SPIKING_SENSORY = new Set([
  'retinalGanglion', 'ipRGC', 'carotidBodyGlomus',
  'olfactory', 'dogOlfactory', 'pitNeuron', 'snakeInfraredTRPA',
]);

// --- germ line -----------------------------------------------------------------------
// Germ cells that actively complete a reductional (meiotic) division in a short scene,
// so the division engine should split them into haploid daughters (Alberts ch.21).
// Arrested oocytes are deliberately excluded: a primary oocyte sits in prophase I for
// years and must not spuriously divide — it only carries the meiotic/arrested tags.
const MEIOTIC_DIVIDERS = new Set([
  'primarySpermatocyte', 'secondarySpermatocyte', 'megaspore', 'pollenMother',
]);

// Haploid cells (n chromosomes): finished or near-finished gametes and meiotic products.
// Used for the smaller-nucleus rendering and the ploidy accuracy checks.
const HAPLOID_CELLS = new Set([
  'sperm', 'frogSpermatozoon', 'spermatid', 'spermatozoonTail', 'secondarySpermatocyte',
  'firstPolarBody', 'egg', 'secondaryOocyte', 'spermCellPlant', 'fernSperm',
  'eggCellAngiosperm', 'eggCellPlant', 'megaspore',
]);

// Cells competent to be fertilised (arrested until a sperm arrives).
const FERTILIZABLE = new Set([
  'egg', 'secondaryOocyte', 'xenopusOocyte', 'eggCellPlant', 'centralCell',
]);

function add(arr, tag) { if (!arr.includes(tag)) arr.push(tag); }
function has(arr, tag) { return arr.includes(tag); }

function enrichNeuron(c) {
  const B = c.behaviors;
  const nonSpiking = NON_SPIKING_TAGS.some((t) => has(B, t));
  // Map the legacy "spontaneous" tag onto the engine's pacemaker drive.
  if (has(B, 'spontaneous')) add(B, 'pacemaker');
  if (PACEMAKER_NEURONS.has(c.id)) add(B, 'pacemaker');

  let spikes = false;
  if (c.cat === 'Nervous') {
    spikes = has(B, 'excitable') && !nonSpiking && !GRADED_NEURONS.has(c.id);
    if (has(B, 'pacemaker')) spikes = true; // a pacemaker is by definition a spiker
  } else if (c.cat === 'Sensory') {
    spikes = SPIKING_SENSORY.has(c.id);
  }
  if (spikes) { add(B, 'excitable'); add(B, 'fire'); }
}

function enrichGerm(c) {
  const B = c.behaviors;
  if (MEIOTIC_DIVIDERS.has(c.id)) { c.repro = 'meiosis'; add(B, 'meiosis'); add(B, 'divide'); }
  if (HAPLOID_CELLS.has(c.id)) { c.ploidy = 1; add(B, 'haploid'); }
  else if (c.id === 'zygote' || c.id === 'centralCell') c.ploidy = c.ploidy || 2;
  if (FERTILIZABLE.has(c.id)) add(B, 'fertilizable');
}

// Apply every enrichment to one already-normalised cell, in place. Safe to call once per
// cell after de-duplication; all edits are idempotent.
export function enrichCell(c) {
  c.behaviors = c.behaviors || [];
  if (c.cat === 'Nervous' || c.cat === 'Sensory') enrichNeuron(c);
  enrichGerm(c);
  return c;
}
