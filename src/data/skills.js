// Skill trees. Each node costs XP and unlocks items; in Sandbox mode everything is already open.
const s = (id, name, glyph, nodes) => ({ id, name, glyph, nodes });
const n = (id, name, cost, desc, unlocks = {}) => ({ id, name, cost, desc, unlocks });

import { SKILLS2, ACHIEVEMENTS2 } from './skills2.js';

const SKILLS_CORE = [
  s('microscopy', 'Microscopy', '🔬', [
    n('scope1', 'Light microscope', 0, 'Objectives, focus and the iris diaphragm.', { tools: ['microscope'] }),
    n('scope2', 'Contrast methods', 60, 'Phase contrast, darkfield and DIC for living, unstained cells.', { tools: ['hemocytometer'] }),
    n('scope3', 'Fluorescence', 150, 'Filter cubes, channels and the Stokes shift.', { tools: ['fluormicro'], chems: ['dapi', 'gfp'] }),
    n('scope4', 'Electron microscopy', 300, 'Ultrastructure at 0.1 nm, and the artefacts it brings.', { tools: ['em'] }),
  ]),
  s('cellbio', 'Cell Biology', '🧫', [
    n('cb1', 'Cells and organelles', 0, 'Read the inspector: size, organelles, membrane potential, ATP.', { cells: ['rbc', 'neutrophil', 'fibroblast', 'hepatocyte'] }),
    n('cb2', 'Membrane transport', 80, 'Osmosis, the sodium pump and secondary transport.', { chems: ['nacl', 'kcl', 'sucrose', 'mannitol'] }),
    n('cb3', 'Metabolism', 160, 'Glycolysis, oxidative phosphorylation and what uncouplers do.', { chems: ['glucose', 'lactate', 'atp'] }),
    n('cb4', 'Cell cycle and death', 260, 'G1, S, G2, M, apoptosis and necrosis.', { tools: ['flow'], cells: ['stemCell'] }),
    n('cb5', 'Tissue architecture', 380, 'How cells build epithelia, muscle and nerve networks.', { tools: ['tissue', 'cellbuilder'] }),
  ]),
  s('chemistry', 'Chemistry', '⚗', [
    n('ch1', 'Solutions and units', 0, 'Molarity, osmolarity and dilution.', { chems: ['nacl', 'glucose'] }),
    n('ch2', 'Acids, bases and buffers', 70, 'pH, pKa, Henderson–Hasselbalch and the bicarbonate system.', { chems: ['hcl', 'naoh', 'bicarb', 'phenolred', 'pbs'] }),
    n('ch3', 'Diffusion and gradients', 140, 'Fick\'s laws, diffusion coefficients and why distance matters.', {}),
    n('ch4', 'Inhibitors and probes', 240, 'Mechanism-specific molecular tools.', { chems: ['cyanide', 'rotenone', 'oligomycin', 'dnp', 'ouabain'] }),
  ]),
  s('micro', 'Microbiology', '🦠', [
    n('mb1', 'Bacterial growth', 0, 'Lag, log, stationary and death phases; doubling times.', { cells: ['ecoli', 'staph'], tools: ['spectro'] }),
    n('mb2', 'Staining and morphology', 70, 'Gram stain, cocci and rods, acid-fast organisms.', { tools: ['gram'], chems: ['gramstain', 'methyleneblue'] }),
    n('mb3', 'Culture and isolation', 150, 'Streak plates, selective media and single colonies.', { tools: ['agar', 'bsc', 'incubator'] }),
    n('mb4', 'Sensitivity testing', 250, 'MIC, zone diameters and breakpoints.', { tools: ['disk', 'autoclave'], cells: ['mrsa', 'strep'] }),
    n('mb5', 'Pathogens', 360, 'Tuberculosis, cholera and the organisms that need containment.', { cells: ['mtb', 'vibrio', 'bacillus', 'bacillusSpore'] }),
  ]),
  s('immunology', 'Immunology', '🛡', [
    n('im1', 'Innate immunity', 0, 'Barriers, phagocytes and inflammation.', { cells: ['macrophage', 'monocyte', 'mast'] }),
    n('im2', 'Adaptive immunity', 90, 'Antigen presentation, T and B cells, antibody.', { cells: ['cd4', 'cd8', 'bcell', 'dendritic', 'nk'] }),
    n('im3', 'Memory and vaccination', 180, 'Primary and secondary responses.', { meds: ['vaccine'] }),
    n('im4', 'When it goes wrong', 300, 'Allergy, autoimmunity and immunodeficiency.', { diseases: ['allergy', 'ra', 'ms', 'hivdisease'], meds: ['antihistamine', 'epinephrine', 'prednisone'] }),
  ]),
  s('genetics', 'Genetics', '🧬', [
    n('ge1', 'DNA and the genetic code', 0, 'Base pairing, codons and the central dogma.', { tools: ['dogma'] }),
    n('ge2', 'Mutation', 90, 'Silent, missense, nonsense and frameshift changes.', { tools: ['mutate'], diseases: ['sickle', 'thalassemia'] }),
    n('ge3', 'Inheritance', 170, 'Dominant, recessive and X-linked patterns.', { tools: ['punnett', 'karyotype'], diseases: ['cf', 'dmd', 'hemophilia', 'down'] }),
    n('ge4', 'Molecular methods', 260, 'PCR, gels, blots and sequencing logic.', { tools: ['pcr', 'gel', 'western', 'elisa'] }),
    n('ge5', 'Editing genomes', 380, 'CRISPR, guides, PAMs and repair pathways.', { tools: ['crispr', 'gfp'], meds: ['crispr', 'genetherapy'] }),
  ]),
  s('pharm', 'Pharmacology', '💊', [
    n('ph1', 'Dose and response', 0, 'EC50, Emax and the Hill equation.', { meds: ['aspirin', 'ibuprofen'] }),
    n('ph2', 'Pharmacokinetics', 90, 'Absorption, distribution, half-life and steady state.', { meds: ['insulinDrug', 'metformin', 'statin'] }),
    n('ph3', 'Antimicrobials', 180, 'Targets that exist in the microbe and not in us.', { meds: ['penicillin', 'vancomycin', 'tetracycline', 'cipro', 'fluconazole'] }),
    n('ph4', 'Resistance and stewardship', 280, 'How misuse selects for resistance.', { meds: ['isoniazid', 'rifampin', 'amphotericin'] }),
    n('ph5', 'Cancer therapy', 400, 'Cytotoxics, targeted drugs and immunotherapy.', { meds: ['cisplatin', 'paclitaxel', 'vincristine', 'methotrexate', 'imatinib', 'checkpoint', 'cart', 'radiation'] }),
  ]),
  s('pathology', 'Pathology', '🔎', [
    n('pa1', 'Cell injury', 0, 'Reversible injury, necrosis and apoptosis.', { diseases: ['mi'] }),
    n('pa2', 'Inflammation and infection', 80, 'Acute and chronic patterns, granulomas.', { diseases: ['strepthroat', 'mrsainf', 'sepsis', 'tb'] }),
    n('pa3', 'Neoplasia', 180, 'Hallmarks of cancer, grading and metastasis.', { diseases: ['tumor', 'angiogenesis', 'metastasis', 'cml', 'melanoma'] }),
    n('pa4', 'Laboratory medicine', 280, 'Reference ranges and what an abnormal result means.', { tools: ['elisa', 'flow'] }),
  ]),
  s('neuro', 'Neuroscience', '⚡', [
    n('ne1', 'Resting potential', 0, 'Nernst, GHK and why K⁺ dominates.', { cells: ['motorNeuron', 'sensoryNeuron'] }),
    n('ne2', 'Action potentials', 100, 'Hodgkin–Huxley, threshold and refractory periods.', { tools: ['patch'], cells: ['squidAxon'] }),
    n('ne3', 'Synapses', 200, 'Transmitter release, receptors and the neuromuscular junction.', { chems: ['ach', 'glutamate', 'gaba', 'dopamine', 'serotonin'] }),
    n('ne4', 'Neurological disease', 320, 'Parkinson\'s, Alzheimer\'s and demyelination.', { diseases: ['parkinsons', 'alzheimers'], meds: ['ldopa'] }),
  ]),
  s('plant', 'Plant Science', '🌿', [
    n('pl1', 'Plant cells', 0, 'Wall, vacuole, chloroplast and turgor.', { cells: ['palisade', 'onion', 'elodea', 'parenchyma'] }),
    n('pl2', 'Photosynthesis', 90, 'Light reactions, the Calvin cycle and limiting factors.', { cells: ['spongy', 'guardCell'] }),
    n('pl3', 'Water and transport', 180, 'Water potential, xylem tension and phloem loading.', { cells: ['xylem', 'phloem', 'rootHair'] }),
    n('pl4', 'Hormones and growth', 280, 'Auxin, gibberellin, abscisic acid, ethylene, cytokinin.', { chems: ['auxin', 'gibberellin', 'aba', 'ethylene', 'cytokinin'], cells: ['meristem', 'rootCap'] }),
  ]),
  s('marine', 'Marine Biology', '🐟', [
    n('ma1', 'Fish cells', 0, 'Nucleated red cells, melanophores and keratocytes.', { cells: ['fishRBC', 'melanophore', 'keratocyte'] }),
    n('ma2', 'Osmoregulation', 100, 'Freshwater versus seawater strategies.', { cells: ['ionocyteFW', 'ionocyteSW'] }),
    n('ma3', 'Muscle and movement', 200, 'Red and white muscle, and why tuna are warm.', { cells: ['fishRedMuscle', 'fishWhiteMuscle'] }),
    n('ma4', 'Aquatic disease', 300, 'Ich, and why temperature controls its cycle.', { diseases: ['ich'], cells: ['zebrafishEmbryo'] }),
  ]),
];

export const SKILLS = [...SKILLS_CORE, ...SKILLS2];

const ACH_CORE = [
  { id: 'firstcell', name: 'First cell', desc: 'Place a cell in the dish.', xp: 10 },
  { id: 'lysis', name: 'Osmotic lysis', desc: 'Burst a red blood cell in distilled water.', xp: 20 },
  { id: 'spike', name: 'All or nothing', desc: 'Trigger an action potential.', xp: 25 },
  { id: 'phago', name: 'Caught in the act', desc: 'Watch a phagocyte engulf a bacterium.', xp: 25 },
  { id: 'mitosis', name: 'Two from one', desc: 'See a cell complete mitosis.', xp: 20 },
  { id: 'cure', name: 'Right drug, right bug', desc: 'Clear an infection with an appropriate antibiotic.', xp: 50 },
  { id: 'resistance', name: 'Survival of the fittest', desc: 'Breed a resistant strain with sub-therapeutic dosing.', xp: 50 },
  { id: 'diagnose', name: 'Clinician', desc: 'Make a correct diagnosis in Doctor Mode.', xp: 60 },
  { id: 'vaccinate', name: 'Prepared', desc: 'Establish immune memory with a vaccine.', xp: 40 },
  { id: 'sickle', name: 'One base', desc: 'Create the sickle mutation with the mutation tool.', xp: 40 },
  { id: 'crispr', name: 'Edited', desc: 'Cut a gene with CRISPR and repair it.', xp: 50 },
  { id: 'tissue', name: 'Architect', desc: 'Build a tissue.', xp: 30 },
  { id: 'photosynth', name: 'Light harvest', desc: 'Grow a plant cell under light.', xp: 25 },
  { id: 'marine', name: 'Salt balance', desc: 'Keep fish cells alive in both freshwater and seawater.', xp: 40 },
  { id: 'accuracy', name: 'Trust but verify', desc: 'Run the full accuracy check suite.', xp: 60 },
  { id: 'scholar', name: 'Scholar', desc: 'Answer 10 quiz questions correctly.', xp: 80 },
  { id: 'explorer', name: 'Explorer', desc: 'Open 20 different encyclopedia entries.', xp: 50 },
  { id: 'master', name: 'Polymath', desc: 'Unlock a node in every skill tree.', xp: 150 },
];

export const ACHIEVEMENTS = [...ACH_CORE, ...ACHIEVEMENTS2];
