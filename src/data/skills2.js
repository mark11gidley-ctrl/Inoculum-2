// Skill trees and achievements — expansion pack.
const s = (id, name, glyph, nodes) => ({ id, name, glyph, nodes });
const n = (id, name, cost, desc, unlocks = {}) => ({ id, name, cost, desc, unlocks });
const a = (id, name, desc, test, xp = 60) => ({ id, name, desc, test, xp });

export const SKILLS2 = [
  s('biophysics', 'Biophysics', '📐', [
    n('bp1', 'Fluids and drag', 0, 'Viscosity, Stokes drag and why cell scale has no inertia.', { tools: ['phys-dish', 'phys-swimming'] }),
    n('bp2', 'Brownian motion', 90, 'Stokes–Einstein diffusion, mean square displacement and sedimentation.', { tools: ['phys-brownian', 'phys-sediment'] }),
    n('bp3', 'Flow and shear', 160, 'Poiseuille profiles, wall shear stress and bond rupture under load.', { tools: ['phys-flow', 'phys-adhesion'] }),
    n('bp4', 'Membrane mechanics', 230, 'Osmotic pressure, area strain and the limits of a bilayer.', { tools: ['phys-membrane'] }),
    n('bp5', 'Transport limits', 300, 'Diffusion times, the Berg–Purcell limit and the Krogh radius.', { tools: ['phys-diffusion'], cells: ['proximalTubule', 'cornealEndothelium'] }),
  ]),
  s('pathways', 'Metabolism & Signalling', '🔥', [
    n('pw1', 'Energy metabolism', 0, 'Glycolysis, the citric acid cycle and where the ATP actually comes from.', { tools: ['path-glycolysis', 'path-tca'] }),
    n('pw2', 'Chemiosmosis', 80, 'The respiratory chain, the proton-motive force and uncouplers.', { tools: ['path-etc'], chems: ['fccp', 'antimycin'] }),
    n('pw3', 'Fuel switching', 150, 'Fatty acid oxidation, the pentose phosphate pathway and the urea cycle.', { tools: ['path-betaox', 'path-ppp', 'path-urea'], chems: ['galactose', 'pyruvate'] }),
    n('pw4', 'Photosynthesis', 200, 'Light reactions and carbon fixation, including photorespiration.', { tools: ['path-light', 'path-calvin'] }),
    n('pw5', 'Signal transduction', 280, 'GPCRs, receptor tyrosine kinases, MAPK and apoptosis.', { tools: ['path-gpcr', 'path-mapk', 'path-apoptosis', 'path-insulinsig'], chems: ['staurosporine', 'brefeldin'] }),
  ]),
  s('ecology', 'Ecology & Microbiome', '🌍', [
    n('ec1', 'Population dynamics', 0, 'Predator–prey cycles and logistic growth.', { tools: ['eco-predprey'] }),
    n('ec2', 'Continuous culture', 90, 'The chemostat: setting growth rate with a pump, and washout.', { tools: ['eco-chemostat'] }),
    n('ec3', 'Social bacteria', 160, 'Quorum sensing, biofilms and collective switching.', { tools: ['eco-quorum'], cells: ['pseudomonas', 'smutans'] }),
    n('ec4', 'Resistance in populations', 220, 'Mutation, selection and plasmid transfer.', { tools: ['eco-resistance'], cells: ['vre', 'klebsiella', 'acinetobacter'] }),
    n('ec5', 'Biogeochemistry and the gut', 300, 'The nitrogen cycle and the human microbiome.', { tools: ['eco-nitrogen', 'eco-microbiome'], cells: ['nitrosomonas', 'rhizobium', 'bifido', 'lactobacillus'] }),
  ]),
  s('advlab', 'Advanced Laboratory', '🧰', [
    n('al1', 'Advanced imaging', 0, 'Confocal sectioning and super-resolution.', { tools: ['confocal', 'superres'] }),
    n('al2', 'Measuring dynamics', 110, 'FRAP for mobility, microelectrode arrays for excitable sheets.', { tools: ['frap', 'ecgrig'] }),
    n('al3', 'Cell handling', 170, 'Microinjection, electroporation and cryopreservation.', { tools: ['microinjection', 'electroporator', 'cryostore'], chems: ['dmso', 'polylysine', 'g418'] }),
    n('al4', 'Quantitative molecular biology', 240, 'Real-time PCR, sequencing and mass spectrometry.', { tools: ['qpcr', 'sequencer', 'massspec', 'chromatography'] }),
    n('al5', 'Clinical microbiology and toxicology', 320, 'MIC determination, blood films and mutagenicity screening.', { tools: ['mic', 'smear', 'ames'] }),
  ]),
];

export const ACHIEVEMENTS2 = [
  a('ac-biophysicist', 'Biophysicist', 'Use all eight physics benches.', (app) => ['dish', 'flow', 'brownian', 'sediment', 'membrane', 'diffusion', 'adhesion', 'swimming'].every((t) => app.visited?.has('phys-' + t))),
  a('ac-hypoxia', 'Krogh\'s problem', 'Drive the lowest oxygen tension in the dish below 10 mmHg.', (app) => app.world.env.minO2() < 10),
  a('ac-centrifuge', 'Spun down', 'Run the dish at 10 g or more.', (app) => app.world.gravityG >= 10),
  a('ac-nephron', 'Nephron builder', 'Have every kidney cell type in the dish at once.', (app) => ['podocyte', 'mesangial', 'juxtaglomerular', 'maculaDensa', 'proximalTubule', 'collectingDuct', 'intercalated', 'urothelial'].every((id) => app.world.cells.some((c) => c.alive && c.type === id))),
  a('ac-retina', 'Retina in order', 'Have pigment epithelium, a photoreceptor, a bipolar cell and Müller glia together.', (app) => ['retinalPigment', 'bipolarNeuron', 'mullerGlia'].every((id) => app.world.cells.some((c) => c.alive && c.type === id)) && app.world.cells.some((c) => c.alive && (c.type === 'rod' || c.type === 'cone'))),
  a('ac-alllines', 'Seven immortal lines', 'Grow all seven cell lines at once.', (app) => ['hela', 'hek293', 'cho', 'nih3t3', 'jurkat', 'mcf7', 'a549'].every((id) => app.world.cells.some((c) => c.alive && c.type === id))),
  a('ac-pathways', 'Metabolic cartographer', 'Open every metabolic pathway.', (app) => ['glycolysis', 'tca', 'etc', 'ppp', 'betaox', 'urea'].every((p) => app.visited?.has('path-' + p))),
  a('ac-signalling', 'Signal reader', 'Open every signalling pathway.', (app) => ['gpcr', 'mapk', 'apoptosis', 'insulinsig', 'apotential'].every((p) => app.visited?.has('path-' + p))),
  a('ac-ecologist', 'Ecologist', 'Run all six ecology models.', (app) => ['predprey', 'chemostat', 'quorum', 'resistance', 'nitrogen', 'microbiome'].every((p) => app.visited?.has('eco-' + p))),
  a('ac-immunologist', 'Immunologist', 'Run all five immunology models.', (app) => ['response', 'clonal', 'affinity', 'vaccine', 'tolerance'].every((p) => app.visited?.has('imm-' + p))),
  a('ac-advlab', 'Core facility manager', 'Use all fourteen advanced benches.', (app) => ['confocal', 'superres', 'frap', 'microinjection', 'electroporator', 'cryostore', 'qpcr', 'sequencer', 'chromatography', 'massspec', 'mic', 'smear', 'ames', 'ecgrig'].every((t) => app.visited?.has(t))),
  a('ac-extremophile', 'Extremophile keeper', 'Keep a thermophile, a halophile and a radiation-resistant organism alive at once.', (app) => ['thermus', 'halobacterium', 'deinococcus'].every((id) => app.world.cells.some((c) => c.alive && c.type === id))),
  a('ac-menagerie', 'Full menagerie', 'Have cells from six different kingdoms in the dish together.', (app) => new Set(app.world.cells.filter((c) => c.alive).map((c) => app.world.typeOf(c).kingdomName)).size >= 6),
  a('ac-celllines', 'Tissue culture lab', 'Grow all four immortal cell lines.', (app) => ['hela', 'hek293', 'cho', 'nih3t3'].every((id) => app.world.cells.some((c) => c.alive && c.type === id))),
  a('ac-stewardship', 'Antimicrobial stewardship', 'Clear an infection with a narrow-spectrum drug while the commensals survive.', (app) => app.world.cells.some((c) => c.alive && (c.type === 'lactobacillus' || c.type === 'bifido')) && app.world.deaths > 10 && app.chemsAddedCount > 0),
  a('ac-diagnostician', 'Diagnostician', 'Read laboratory results for ten different diseases.', (app) => (app.labsSeen ? app.labsSeen.size >= 10 : false)),
];
