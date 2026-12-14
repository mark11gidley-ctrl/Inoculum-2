// 56 challenges. `test(app)` is evaluated a few times a second against live state; `setup` is optional.
const c = (id, skill, name, task, test, xp = 30, setup = null) => ({ id, skill, name, task, test, xp, setup });
const alive = (w, t) => w.cells.filter((x) => x.alive && x.type === t).length;
const any = (w, f) => w.cells.some((x) => x.alive && f(x, w.typeOf(x)));

import { CHALLENGES2, QUIZZES2 } from './challenges2.js';
import { CHALLENGES3, QUIZZES3 } from './challenges3.js';
import { CHALLENGES4, QUIZZES4 } from './challenges4.js';
import { CHALLENGES5, QUIZZES5 } from './challenges5.js';
import { CHALLENGES6, QUIZZES6 } from './challenges6.js';
import { CHALLENGES7, QUIZZES7 } from './challenges7.js';

const CHALLENGES_CORE = [
  // --- microscopy ---
  c('ch-scope-oil', 'microscopy', 'Oil immersion', 'View bacteria at 100× oil immersion.', (a) => a.cam.zoom > 3 && a.world.cells.some((x) => a.world.typeOf(x).kingdomName === 'bacteria'), 20),
  c('ch-scope-phase', 'microscopy', 'Phase contrast', 'Switch to phase contrast to see living unstained cells.', (a) => a.mode === 2, 15),
  c('ch-scope-dark', 'microscopy', 'Darkfield', 'Find a swimming organism under darkfield.', (a) => a.mode === 3 && any(a.world, (x, t) => t.behaviors.includes('swim')), 25),
  c('ch-scope-fluor', 'microscopy', 'Three colours', 'Stain nuclei with DAPI and dead cells with propidium iodide, then view in fluorescence.', (a) => a.mode === 5 && a.world.env.mean('dapi') > 0 && a.world.env.mean('pi') > 0, 35),
  c('ch-scope-em', 'microscopy', 'Ultrastructure', 'Use the electron-microscope view on a eukaryotic cell.', (a) => a.mode === 8 && any(a.world, (x, t) => t.organelles?.length > 4), 30),
  c('ch-count', 'microscopy', 'Cell count', 'Count cells with the haemocytometer while at least 20 are in the dish.', (a) => a.world.cells.length >= 20 && a.notebookHas?.('Haemocytometer'), 30),

  // --- cell biology ---
  c('ch-lysis', 'cellbio', 'Osmotic lysis', 'Burst red blood cells by moving them into distilled water.', (a) => a.world.deaths > 0 && a.world.env.mediumId === 'distilled', 25),
  c('ch-crenate', 'cellbio', 'Crenation', 'Shrink a red cell in a hypertonic solution (add 300 mM NaCl).', (a) => any(a.world, (x, t) => t.id === 'rbc' && x.vol < 0.8), 25),
  c('ch-isotonic', 'cellbio', 'Just right', 'Keep red cells at normal volume in an isotonic medium for 10 simulated minutes.', (a) => a.world.time > 600 && any(a.world, (x, t) => t.id === 'rbc' && x.vol > 0.95 && x.vol < 1.05), 20),
  c('ch-atp', 'cellbio', 'Powerless', 'Collapse a cell\'s ATP below 30% using an inhibitor of oxidative phosphorylation.', (a) => any(a.world, (x) => x.atp < 0.3), 35),
  c('ch-mitosis', 'cellbio', 'Two from one', 'Watch a mammalian cell divide.', (a) => a.world.births > 0, 20),
  c('ch-apoptosis', 'cellbio', 'Clean death', 'Cause apoptosis rather than necrosis.', (a) => a.world.lastDeathMode === 'apoptosis', 35),
  c('ch-pump', 'cellbio', 'Pump failure', 'Block the Na⁺/K⁺-ATPase and watch intracellular Na⁺ climb.', (a) => any(a.world, (x, t) => t.kingdomName === 'animal' && x.nai > 25), 35),
  c('ch-vm', 'cellbio', 'Resting potential', 'Find a cell sitting between −60 and −90 mV.', (a) => any(a.world, (x) => x.vm < -60 && x.vm > -90), 20),
  c('ch-hypoxia', 'cellbio', 'Hypoxia', 'Drop the oxygen below 10 mmHg and keep a cell alive for 5 simulated minutes.', (a) => a.world.env.o2 < 10 && a.world.cells.some((x) => x.alive) && a.world.time > 300, 30),

  // --- chemistry ---
  c('ch-ph', 'chemistry', 'Acidify', 'Bring the medium to pH 6.5 or below with hydrochloric acid.', (a) => a.world.env.pH <= 6.5, 20),
  c('ch-buffer', 'chemistry', 'Buffered', 'Add bicarbonate and then acid, keeping the pH above 7.0.', (a) => a.world.env.mean('bicarb') > 0 && a.world.env.mean('hcl') > 0 && a.world.env.pH > 7, 35),
  c('ch-gradient', 'chemistry', 'Gradient', 'Lay down a linear gradient of a chemical across the dish.', (a) => a.lastAddMode === 'gradient', 20),
  c('ch-washout', 'chemistry', 'Wash out', 'Remove every chemical from the dish after adding at least three.', (a) => a.chemsAddedCount >= 3 && a.world.env.grids.size === 0, 25),
  c('ch-uncouple', 'chemistry', 'Uncoupled', 'Use a proton uncoupler and show that ATP falls while oxygen use rises.', (a) => a.world.env.mean('dnp') > 0 && any(a.world, (x) => x.atp < 0.5), 40),
  c('ch-stain-live', 'chemistry', 'Live/dead', 'Stain a dish with trypan blue so that only dead cells take it up.', (a) => a.world.cells.some((x) => x.stains?.trypan) && a.world.cells.some((x) => x.alive && !x.stains?.trypan), 30),

  // --- microbiology ---
  c('ch-growth', 'micro', 'Log phase', 'Grow E. coli from 5 cells to more than 50.', (a) => alive(a.world, 'ecoli') > 50, 25),
  c('ch-doubling', 'micro', 'Twenty minutes', 'Show E. coli doubling in about 20 minutes at 37 °C in rich medium.', (a) => a.world.env.temp > 35 && a.world.env.temp < 39 && alive(a.world, 'ecoli') >= 10, 30),
  c('ch-cold', 'micro', 'Cold chain', 'Hold a culture at 4 °C and show that it stops growing.', (a) => a.world.env.temp < 8 && a.world.time > 1800 && a.world.births < 3, 25),
  c('ch-gram', 'micro', 'Gram stain', 'Complete the Gram stain workflow.', (a) => a.notebookHas?.('Gram'), 25),
  c('ch-colony', 'micro', 'Single colonies', 'Streak a plate and incubate long enough for visible colonies.', (a) => a.notebookHas?.('colonies'), 25),
  c('ch-mic', 'micro', 'Sensitivity test', 'Run a disk diffusion test and record the zones.', (a) => a.notebookHas?.('Disk diffusion'), 30),
  c('ch-sterile', 'micro', 'Sterile technique', 'Work in the biosafety cabinet instead of the open bench.', (a) => a.world.sterile === true, 15),
  c('ch-autoclave', 'micro', 'Sterilised', 'Autoclave a dish containing spores and kill every organism.', (a) => a.lastAutoclaveSurvivors === 0, 40),
  c('ch-spore', 'micro', 'Endospore', 'Starve Bacillus until it forms spores.', (a) => any(a.world, (x) => x.spore), 35),

  // --- immunology ---
  c('ch-phago', 'immunology', 'Engulfed', 'Let a neutrophil phagocytose a bacterium.', (a) => a.world.engulfs > 0, 25),
  c('ch-chemotaxis', 'immunology', 'Follow the trail', 'Watch a neutrophil crawl up a chemical gradient towards bacteria.', (a) => any(a.world, (x, t) => t.id === 'neutrophil' && x.chasing), 30),
  c('ch-antibody', 'immunology', 'Antibody response', 'Raise the antibody titre above 2 after an infection.', (a) => a.world.immune.antibody > 2, 35),
  c('ch-memory', 'immunology', 'Second time around', 'Vaccinate, then show a faster response to the same organism.', (a) => Object.keys(a.world.immune.memory).length > 0 && a.world.immune.antibody > 3, 45),
  c('ch-mast', 'immunology', 'Degranulation', 'Trigger a mast cell to release histamine.', (a) => any(a.world, (x) => x.flags.degranulated), 30),
  c('ch-cd8', 'immunology', 'Killer T cell', 'Have a CD8 T cell destroy an infected cell.', (a) => a.world.ctlKills > 0, 40),

  // --- genetics ---
  c('ch-translate', 'genetics', 'Read the code', 'Translate a gene in the central dogma viewer.', (a) => a.notebookHas?.('Central dogma') || a.visited?.has('dogma'), 20),
  c('ch-sickle', 'genetics', 'Glu6Val', 'Create the sickle mutation (GAG→GTG) with the mutation tool.', (a) => a.flags?.sickleMade, 40),
  c('ch-frameshift', 'genetics', 'Out of frame', 'Make a single-base insertion and see the protein diverge.', (a) => a.flags?.frameshift, 35),
  c('ch-punnett', 'genetics', 'One in four', 'Work out the risk for two carriers of a recessive condition.', (a) => a.notebookHas?.('Punnett'), 25),
  c('ch-karyo', 'genetics', 'Count the chromosomes', 'Examine a trisomy 21 karyotype.', (a) => a.visited?.has('karyotype'), 25),
  c('ch-pcr', 'genetics', 'Amplify', 'Run 30 PCR cycles with a sensible annealing temperature.', (a) => a.visited?.has('pcr'), 25),
  c('ch-gel', 'genetics', 'Run a gel', 'Separate the sickle and normal alleles on a gel.', (a) => a.visited?.has('gel'), 30),
  c('ch-crispr', 'genetics', 'Cut and repair', 'Cut a gene with CRISPR next to a valid PAM.', (a) => a.flags?.crisprCut, 45),
  c('ch-gfp', 'genetics', 'Glow', 'Express GFP in at least 5 cells.', (a) => a.world.cells.filter((x) => x.gfp).length >= 5, 30),

  // --- pharmacology ---
  c('ch-penicillin', 'pharm', 'Selective toxicity', 'Kill bacteria with penicillin while the human cells survive.', (a) => a.world.deaths > 0 && a.world.cells.some((x) => x.alive && a.world.typeOf(x).kingdomName === 'animal') && a.pharmacy?.active.has('penicillin'), 40),
  c('ch-mrsa', 'pharm', 'Switch the drug', 'Fail against MRSA with penicillin, then clear it with vancomycin.', (a) => a.flags?.mrsaCured, 50),
  c('ch-dose', 'pharm', 'Steady state', 'Give a repeating course and reach steady-state concentration.', (a) => a.pharmacy && [...a.pharmacy.active.values()].some((d) => d.doses.length >= 4), 30),
  c('ch-resist', 'pharm', 'Stewardship', 'Breed a resistant strain by under-dosing, then see it in the resistance report.', (a) => a.world.cells.some((x) => Object.values(x.resist || {}).some((v) => v > 1) && x.mutations?.length), 50),
  c('ch-insulin', 'pharm', 'Lower the sugar', 'Use insulin to bring glucose from 11 mM to below 7 mM.', (a) => a.world.env.glucose < 7 && a.pharmacy?.active.has('insulinDrug'), 35),
  c('ch-chemo', 'pharm', 'Collateral damage', 'Treat a tumour with chemotherapy and notice the healthy dividing cells that die too.', (a) => a.flags?.chemoCollateral, 45),

  // --- pathology & clinical ---
  c('ch-diagnose', 'pathology', 'Correct diagnosis', 'Diagnose a Doctor Mode case correctly.', (a) => a.flags?.correctDiagnosis, 50),
  c('ch-treat', 'pathology', 'Correct treatment', 'Choose the appropriate treatment in Doctor Mode.', (a) => a.flags?.correctTreatment, 50),
  c('ch-labs', 'pathology', 'Read the labs', 'Open the laboratory results for an active condition.', (a) => a.visited?.has('labs'), 25),
  c('ch-sepsis', 'pathology', 'Sepsis', 'Watch bacteria spread through the dish faster than the immune cells can clear them.', (a) => a.world.cells.filter((x) => a.world.typeOf(x).kingdomName === 'bacteria' && x.alive).length > 120, 35),

  // --- neuroscience, plant, marine ---
  c('ch-ap', 'neuro', 'Action potential', 'Trigger an action potential in a neuron.', (a) => a.world.spikes > 0, 30),
  c('ch-ttx', 'neuro', 'No upstroke', 'Block sodium channels and show that the spike disappears.', (a) => a.world.env.mean('ttx') > 0 && a.world.spikes === 0 && a.world.time > 60, 40),
  c('ch-nmj', 'neuro', 'Nerve to muscle', 'Make a muscle cell contract by releasing acetylcholine.', (a) => any(a.world, (x, t) => t.behaviors.includes('contract') && x.phase2 > 0.5), 40),
  c('ch-heart', 'neuro', 'In time', 'Get a patch of cardiomyocytes beating in synchrony.', (a) => a.world.cells.filter((x) => x.type === 'cardiomyocyte').length >= 10 && a.world.beats > 5, 35),
  c('ch-stomata', 'plant', 'Open the stomata', 'Open guard cells with light, then close them with abscisic acid.', (a) => a.flags?.stomataCycled, 40),
  c('ch-plasmolysis', 'plant', 'Plasmolysis', 'Plasmolyse a plant cell in a strong sucrose solution.', (a) => any(a.world, (x, t) => t.kingdomName === 'plant' && x.vol < 0.75), 35),
  c('ch-photo', 'plant', 'Photosynthesis', 'Keep a palisade cell healthy in light with CO₂ available.', (a) => any(a.world, (x, t) => t.id === 'palisade' && x.health > 0.9) && a.world.env.light > 200, 25),
  c('ch-fw', 'marine', 'Freshwater fish', 'Keep freshwater ionocytes alive in fresh water.', (a) => a.world.env.mediumId === 'freshwater' && alive(a.world, 'ionocyteFW') > 0 && a.world.time > 600, 30),
  c('ch-sw', 'marine', 'Seawater fish', 'Keep seawater ionocytes alive in seawater.', (a) => a.world.env.mediumId === 'seawater' && alive(a.world, 'ionocyteSW') > 0 && a.world.time > 600, 30),
  c('ch-ich', 'marine', 'Cold cure', 'Slow an ich outbreak by lowering the temperature.', (a) => a.disease?.has('ich') && a.world.env.temp < 15, 35),
];

export const CHALLENGES = [...CHALLENGES_CORE, ...CHALLENGES2, ...CHALLENGES3, ...CHALLENGES4, ...CHALLENGES5, ...CHALLENGES6, ...CHALLENGES7];

const QUIZZES_CORE = [
  { skill: 'cellbio', q: 'A red blood cell is placed in distilled water. What happens?', opts: ['It shrinks', 'It bursts', 'Nothing changes', 'It divides'], a: 1, why: 'Water moves in down its osmotic gradient. The red cell has no wall, so it swells and lyses — haemolysis. It would shrink (crenate) in a hypertonic solution instead.' },
  { skill: 'cellbio', q: 'Roughly what is the resting membrane potential of a typical neuron?', opts: ['0 mV', '+40 mV', '−70 mV', '−160 mV'], a: 2, why: 'About −70 mV, set mostly by the potassium gradient. The Nernst potential for K⁺ is around −90 mV; sodium leak brings the resting value up a little.' },
  { skill: 'cellbio', q: 'Which process makes the most ATP per glucose?', opts: ['Glycolysis', 'Fermentation', 'Oxidative phosphorylation', 'The citric acid cycle alone'], a: 2, why: 'Oxidative phosphorylation yields about 26 of roughly 30 ATP per glucose. Glycolysis nets 2, and fermentation stops there.' },
  { skill: 'cellbio', q: 'How long is a typical mammalian cell cycle in culture?', opts: ['About 20 minutes', 'About 24 hours', 'About a week', 'About a month'], a: 1, why: 'Around 24 hours: G1 ≈ 11 h, S ≈ 8 h, G2 ≈ 4 h and M ≈ 1 h. Bacteria divide far faster — E. coli in about 20 minutes.' },
  { skill: 'chemistry', q: 'Normal plasma osmolarity is closest to:', opts: ['90 mOsm/L', '290 mOsm/L', '900 mOsm/L', '2900 mOsm/L'], a: 1, why: '275–295 mOsm/L. That is why 0.9% saline (≈308 mOsm/L) is called isotonic for infusion.' },
  { skill: 'chemistry', q: 'What does a buffer do?', opts: ['Keeps pH from changing much when acid or base is added', 'Raises pH permanently', 'Removes all hydrogen ions', 'Stops any chemical reaction'], a: 0, why: 'A weak acid and its conjugate base absorb added H⁺ or OH⁻. Blood uses bicarbonate/CO₂, with pKa 6.1, held at pH 7.4 by the lungs and kidneys.' },
  { skill: 'chemistry', q: 'Cyanide kills cells by:', opts: ['Dissolving membranes', 'Blocking cytochrome c oxidase (complex IV)', 'Cutting DNA', 'Blocking sodium channels'], a: 1, why: 'It binds the ferric iron of complex IV, so the electron transport chain stops and the cell cannot use oxygen even though plenty is present.' },
  { skill: 'micro', q: 'Gram-positive bacteria stay purple because:', opts: ['They have no cell wall', 'Thick peptidoglycan traps the crystal violet–iodine complex', 'They make their own dye', 'They have an outer membrane'], a: 1, why: 'The thick peptidoglycan layer dehydrates in alcohol and holds the complex in. Gram-negatives have a thin layer plus an outer membrane and lose it.' },
  { skill: 'micro', q: 'How many bacteria are in a single visible colony?', opts: ['About 100', 'About 10 000', 'About 10⁸', 'About 10¹⁵'], a: 2, why: 'Roughly 10⁸ — about 20 doublings from one cell, which is why colonies take overnight to appear and M. tuberculosis takes weeks.' },
  { skill: 'micro', q: 'Why does an autoclave use steam under pressure rather than boiling water?', opts: ['It is faster to heat', 'To reach 121 °C and kill spores', 'To avoid wetting the load', 'To save electricity'], a: 1, why: 'Spores survive 100 °C. Pressure raises the boiling point to 121 °C, and 15 minutes there gives about 10 log reductions.' },
  { skill: 'immunology', q: 'Which cell presents antigen to naive T cells most effectively?', opts: ['Red blood cell', 'Dendritic cell', 'Platelet', 'Fibroblast'], a: 1, why: 'Dendritic cells are the professional antigen-presenting cells: they take up antigen in tissue and migrate to lymph nodes to prime naive T cells.' },
  { skill: 'immunology', q: 'Why is a second exposure to a pathogen usually milder?', opts: ['The pathogen weakens', 'Memory B and T cells respond within days instead of weeks', 'Antibodies last forever at the same level', 'The innate system switches off'], a: 1, why: 'Memory cells are numerous and already class-switched, so the secondary response starts in 1–3 days and reaches a far higher, higher-affinity titre.' },
  { skill: 'immunology', q: 'The first drug in anaphylaxis is:', opts: ['An antihistamine', 'A steroid', 'Intramuscular adrenaline', 'Salbutamol'], a: 2, why: 'Adrenaline into the outer thigh: alpha1 restores blood pressure, beta2 opens the airways and stabilises mast cells. Antihistamines and steroids are adjuncts.' },
  { skill: 'genetics', q: 'The sickle cell mutation changes:', opts: ['GAG to GTG, glutamate to valine', 'A whole chromosome', 'The promoter only', 'Three bases are deleted'], a: 0, why: 'A single A→T in codon 6 of HBB swaps glutamate for valine. The hydrophobic valine lets deoxygenated HbS polymerise into fibres.' },
  { skill: 'genetics', q: 'A single-base insertion in a coding region usually causes:', opts: ['A silent change', 'A frameshift', 'A chromosome break', 'No change at all'], a: 1, why: 'Every downstream codon is misread, so the protein diverges and usually hits a premature stop. Insertions of three bases keep the frame.' },
  { skill: 'genetics', q: 'Cas9 cuts DNA only when:', opts: ['The guide matches and a PAM (NGG) sits next to it', 'The cell is in mitosis', 'The DNA is methylated', 'A primer is present'], a: 0, why: 'The PAM licenses the cut: Cas9 first finds NGG, then checks the 20-base guide match, and cuts 3 bp upstream of the PAM.' },
  { skill: 'genetics', q: 'Two carriers of a recessive condition. Risk per pregnancy?', opts: ['1 in 2', '1 in 3', '1 in 4', 'Zero'], a: 2, why: '25% affected, 50% carriers, 25% unaffected non-carriers. Each pregnancy is independent of the last.' },
  { skill: 'pharm', q: 'Penicillin is safe for human cells because:', opts: ['It is broken down fast', 'Humans have no peptidoglycan wall for it to target', 'It only works at low pH', 'Humans have an antidote enzyme'], a: 1, why: 'Selective toxicity: the transpeptidase and its peptidoglycan substrate exist only in bacteria. Human reactions are allergic, not toxic.' },
  { skill: 'pharm', q: 'How long does it take to reach steady state on a repeated dose?', opts: ['One half-life', 'About four to five half-lives', 'Twenty half-lives', 'Immediately'], a: 1, why: 'About 4–5 half-lives, whatever the dose or interval. A loading dose is what gets you there sooner.' },
  { skill: 'pharm', q: 'Why is tuberculosis treated with several drugs at once?', opts: ['To shorten the course only', 'Because single drugs select resistant mutants', 'To reduce side effects', 'Because one drug is too expensive'], a: 1, why: 'Resistance to each drug arises at about 10⁻⁶ to 10⁻⁸ per division. Needing simultaneous mutations to two or three drugs makes escape vanishingly unlikely.' },
  { skill: 'pharm', q: 'Chemotherapy causes hair loss and low blood counts because:', opts: ['It is toxic to all cells equally', 'It targets fast-dividing cells, and marrow, gut and follicles divide fast too', 'It damages the liver', 'It blocks the immune system specifically'], a: 1, why: 'Cytotoxics exploit rapid division, which is not unique to tumours. Targeted drugs like imatinib avoid this by hitting a tumour-specific protein.' },
  { skill: 'pathology', q: 'Which lab value best confirms a heart attack?', opts: ['White cell count', 'Troponin', 'Haemoglobin', 'Sodium'], a: 1, why: 'Cardiac troponin I or T is specific to heart muscle and rises within 2–3 hours. An ECG decides how quickly reperfusion is needed.' },
  { skill: 'pathology', q: 'Hallmarks of cancer include all except:', opts: ['Sustained proliferative signalling', 'Evading growth suppressors', 'Inducing angiogenesis', 'Increased dependence on contact inhibition'], a: 3, why: 'Cancer cells lose contact inhibition rather than depend on it — that is why they pile up in culture instead of forming a monolayer.' },
  { skill: 'neuro', q: 'What makes the rising phase of an action potential?', opts: ['K⁺ leaving', 'Na⁺ entering through voltage-gated channels', 'Cl⁻ entering', 'The Na⁺/K⁺ pump'], a: 1, why: 'Above threshold, voltage-gated Na⁺ channels open and sodium rushes in. Potassium efflux then repolarises, and inactivation gives the refractory period.' },
  { skill: 'neuro', q: 'Myelin speeds conduction because:', opts: ['It adds more sodium channels everywhere', 'The impulse jumps between nodes of Ranvier', 'It cools the axon', 'It widens the axon tenfold'], a: 1, why: 'Saltatory conduction: current flows passively under the myelin and regenerates only at the nodes, raising speed from ~1 m/s to ~100 m/s.' },
  { skill: 'neuro', q: 'In Parkinson\'s disease the cells lost are:', opts: ['Motor neurons in the cord', 'Dopaminergic neurons of the substantia nigra', 'Oligodendrocytes', 'Hippocampal neurons'], a: 1, why: 'Symptoms begin once about 60–80% of nigral dopamine neurons are gone. Levodopa replaces the transmitter in the terminals that remain.' },
  { skill: 'plant', q: 'Stomata close when:', opts: ['Light increases', 'Abscisic acid rises during drought', 'CO₂ falls', 'Temperature falls slightly'], a: 1, why: 'ABA from water-stressed tissue triggers K⁺ and anion efflux from guard cells; they lose turgor and the pore shuts. High CO₂ closes them too.' },
  { skill: 'plant', q: 'What holds the water column together as it rises in xylem?', opts: ['Root pressure alone', 'Cohesion between water molecules and adhesion to the walls', 'Active pumping by xylem cells', 'Capillary action alone'], a: 1, why: 'The cohesion–tension theory: transpiration pulls, hydrogen bonds hold the column together, and adhesion to the vessel wall supports it. Mature xylem cells are dead.' },
  { skill: 'marine', q: 'A freshwater fish must:', opts: ['Drink constantly and excrete salt', 'Take up ions at the gills and pass dilute urine', 'Do neither — it is isotonic', 'Seal its gills'], a: 1, why: 'Fresh water is hypotonic to the fish, so water floods in and salts leak out: the fish passes copious dilute urine and actively takes up Na⁺ and Cl⁻ at the gills.' },
  { skill: 'marine', q: 'Fish red blood cells differ from human ones because they:', opts: ['Are smaller', 'Keep their nucleus and mitochondria', 'Carry no haemoglobin', 'Cannot change shape'], a: 1, why: 'Only mammals extrude the nucleus. Fish, amphibian and bird red cells stay nucleated, which is why they can be used for DNA work.' },
  { skill: 'microscopy', q: 'The resolution limit of a light microscope is about:', opts: ['0.2 nm', '2 nm', '200 nm', '2 µm'], a: 2, why: 'About 200–270 nm, set by diffraction (d = 0.61λ/NA). Bacteria are visible; ribosomes need an electron microscope or super-resolution methods.' },
  { skill: 'microscopy', q: 'Closing the iris diaphragm:', opts: ['Increases contrast but lowers resolution', 'Increases both', 'Increases resolution only', 'Changes magnification'], a: 0, why: 'It narrows the illumination cone, which lowers the working numerical aperture: more contrast, less detail. Köhler illumination is the compromise.' },
];

export const QUIZZES = [...QUIZZES_CORE, ...QUIZZES2, ...QUIZZES3, ...QUIZZES4, ...QUIZZES5, ...QUIZZES6, ...QUIZZES7];
