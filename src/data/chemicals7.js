// CHEMICAL LIBRARY — expansion pack 7. Same conventions as chemicals.js … chemicals6.js:
// a chemical is a diffusing agent; effects (if any) act on cells that carry the target.
// A set of fluorescent probes, cell-cycle and translation tools the earlier packs lacked.
// Values from Alberts, Lehninger, Kandel and PubChem.
const c = (id, name, cat, o) => ({ id, name, cat, D: 500, halfLife: Infinity, effects: [], ...o });

export const CHEMICALS7 = [
  // ---------------------------------------------------------------- fluorescent probes
  c('rhodamine', 'Rhodamine B', 'Stains & probes', {
    formula: 'C28H31ClN2O3', mw: 479.0, D: 400, src: 'alberts', smiles: null,
    mechanism: 'A bright, photostable red-orange fluorophore. On its own it stains cytoplasm and, as a lipophilic cation, accumulates in active mitochondria; conjugated to antibodies or phalloidin it labels specific targets.',
    use: 'A workhorse fluorescent label for microscopy, flow cytometry and as a tracer; paired with green dyes for two-colour imaging.',
    hazard: 'Low; a research dye, mildly irritant.',
    effects: [],
  }),
  c('fura2', 'Fura-2 AM', 'Stains & probes', {
    formula: 'C44H47N3O24', mw: 1002.0, D: 350, src: 'kandel', smiles: null,
    mechanism: 'A ratiometric calcium indicator loaded as a membrane-permeant ester; once trapped inside, its excitation peak shifts when it binds calcium. Measuring the ratio of two excitation wavelengths gives calcium concentration independent of dye loading.',
    use: 'The classic quantitative calcium dye — used to read absolute cytosolic calcium during signalling and excitation.',
    hazard: 'Low; a research reagent.',
    effects: [],
  }),
  c('cfse', 'CFSE', 'Stains & probes', {
    formula: 'C29H19NO11', mw: 557.5, D: 350, src: 'janeway', smiles: null,
    mechanism: 'A dye that enters cells and is cleaved to a fluorescent form covalently bound to proteins. Each cell division halves the dye per cell, so the fluorescence drops in discrete steps that count how many times a cell has divided.',
    use: 'Used in immunology to track cell proliferation — each generation shows as a halved-brightness peak by flow cytometry.',
    hazard: 'Low; a research reagent.',
    effects: [],
  }),
  c('brdu', 'BrdU', 'Stains & probes', {
    formula: 'C9H11BrN2O5', mw: 307.1, D: 450, src: 'alberts', smiles: null,
    mechanism: 'A thymidine analogue incorporated into DNA only during S phase. An antibody then reveals which cells replicated their DNA while the label was present, marking cells that were dividing.',
    use: 'The standard label for identifying and birth-dating dividing cells in tissue and culture.',
    hazard: 'Mutagenic; handle as a research reagent.',
    effects: [],
  }),
  c('dhe', 'Dihydroethidium (DHE)', 'Stains & probes', {
    formula: 'C21H21N3', mw: 315.4, D: 400, src: 'alberts', smiles: null,
    mechanism: 'A cell-permeant probe oxidised by superoxide to a fluorescent product that intercalates into DNA, turning the nucleus red. The brightness reports the cell\'s reactive-oxygen burden.',
    use: 'Used to image oxidative stress and the respiratory burst in cells.',
    hazard: 'Potential mutagen; a research reagent.',
    effects: [],
  }),
  // ---------------------------------------------------------------- translation & cell cycle
  c('anisomycin', 'Anisomycin', 'Inhibitors', {
    formula: 'C14H19NO4', mw: 265.3, D: 350, src: 'alberts', smiles: null,
    mechanism: 'Blocks the peptidyl transferase of the eukaryotic 60S ribosome, halting protein synthesis. At sub-inhibitory doses it also activates stress (JNK/p38) kinase signalling, a trick used to probe stress pathways.',
    use: 'Used to stop translation and, separately, to switch on stress-kinase signalling; from Streptomyces.',
    hazard: 'Toxic research reagent.',
    effects: [],
  }),
  c('aphidicolin', 'Aphidicolin', 'Inhibitors', {
    formula: 'C20H34O4', mw: 338.5, D: 350, src: 'alberts', smiles: null,
    mechanism: 'A reversible inhibitor of DNA polymerases α, δ and ε, stalling replication forks and arresting cells at the G1/S boundary. Removing it lets a synchronised population enter S phase together.',
    use: 'Used to synchronise cells at the start of DNA replication and to study the replication machinery; from a fungus.',
    hazard: 'Research reagent.',
    effects: [],
  }),
  c('threeMA', '3-Methyladenine', 'Inhibitors', {
    formula: 'C6H7N5', mw: 149.2, D: 500, src: 'alberts', smiles: null,
    mechanism: 'Blocks the class III PI3-kinase (Vps34) needed to nucleate the autophagosome, so the cell cannot assemble the membranes that engulf its own contents. It shuts autophagy off at an early step.',
    use: 'The classic tool to inhibit autophagy and test how much a cell relies on self-digestion to survive stress.',
    hazard: 'Research reagent.',
    effects: [],
  }),
  // ---------------------------------------------------------------- redox & crosslinking
  c('dtt', 'Dithiothreitol (DTT)', 'Lab reagents', {
    formula: 'C4H10O2S2', mw: 154.3, D: 700, src: 'alberts', smiles: null,
    mechanism: 'A strong reducing agent that breaks disulfide bonds, keeping protein cysteines in their reduced (–SH) state. It denatures proteins held together by disulfides and prevents unwanted cross-linking in a tube.',
    use: 'Added to lysates and gels to reduce disulfides and keep enzymes active; also liquefies mucus in the lab.',
    hazard: 'Irritant; a research reagent.',
    effects: [],
  }),
  c('nem', 'N-ethylmaleimide (NEM)', 'Lab reagents', {
    formula: 'C6H7NO2', mw: 125.1, D: 600, src: 'alberts', smiles: null,
    mechanism: 'Reacts irreversibly with free cysteine thiols, capping them. It blocks any enzyme that depends on a reactive cysteine — famously the NSF ATPase of membrane fusion, which gave it its place in vesicle-trafficking studies.',
    use: 'Used to alkylate thiols: to block cysteine enzymes, freeze a redox state, or map cysteine residues.',
    hazard: 'Toxic and irritant; a research reagent.',
    effects: [],
  }),
];
