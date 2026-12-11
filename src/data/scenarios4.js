// Preset scenes — expansion pack 4. Each one sets up a dish that demonstrates
// something specific, with nothing hidden: the behaviour comes from the models.
const p = (id, name, about, watch, setup, view = {}) => ({ id, name, about, watch, setup, view });
const spread = (w, type, n, cx, cy, r, opts = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; w.spawn(type, cx + Math.cos(a) * d, cy + Math.sin(a) * d, opts); } };
const grid = (w, type, cols, rows, x0, y0, step, opts = {}) => { for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) w.spawn(type, x0 + i * step, y0 + j * step, opts); };

export const SCENARIOS4 = [
  p('fungal-colony', 'A fungal colony spreading', 'Hyphae and yeast forms of several fungi on one plate, growing at their real doubling times.',
    'The moulds advance as fronts while the yeasts stay as clumps; Candida switches to hyphae once the colony crowds. Nothing is scripted — the difference is their growth parameters.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.m.glucose = 20; spread(w, 'penicillium', 14, 600, 600, 150); spread(w, 'mucor', 12, 1400, 600, 150); spread(w, 'candida', 25, 600, 1400, 150); spread(w, 'fissionYeast', 25, 1400, 1400, 150); }, { mode: 0, graph: 'pop' }),

  p('protist-hunt', 'Predators and prey, single-celled', 'Didinium hunting Paramecium, with bacteria and smaller ciliates in the same drop.',
    'Didinium clears the Paramecium, then starves. The oscillation is not coded as a cycle — it falls out of the encounter rate and the energy each meal provides.',
    (w) => { w.clear(); w.env.setMedium('pond'); spread(w, 'didinium', 8, 1000, 1000, 250); spread(w, 'tetrahymena', 40, 1000, 1000, 500); spread(w, 'vorticella', 12, 700, 700, 200); spread(w, 'ecoli', 80, 1000, 1000, 600); }, { mode: 0, graph: 'pop' }),

  p('archaea-extremes', 'Life at the edges', 'Archaea from boiling springs, salt pans and acid mine drainage, with the dish set to each one\'s home conditions.',
    'Set the dish to 37 °C and pH 7 and almost nothing grows. Push the temperature to 100 °C and Pyrococcus takes over; drop the pH below 1 and only Picrophilus is left.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.m.temp = 85; spread(w, 'sulfolobus', 20, 600, 600, 160); spread(w, 'pyrococcus', 20, 1400, 600, 160); spread(w, 'halobacteriumSalinarum', 20, 600, 1400, 160); spread(w, 'picrophilus', 20, 1400, 1400, 160); }, { mode: 0, graph: 'env' }),

  p('nitrogen-cycle', 'The nitrogen cycle in a jar', 'Ammonia oxidisers, nitrite oxidisers, anammox bacteria and nitrogen fixers in one tank.',
    'Ammonia falls, nitrite spikes and then falls, nitrate accumulates — the pattern every new aquarium goes through. Each step waits for the one before it.',
    (w) => { w.clear(); w.env.setMedium('pond'); w.env.m.ammonia = 2; spread(w, 'nitrosomonas', 30, 700, 700, 180); spread(w, 'nitrospira', 30, 1300, 700, 180); spread(w, 'anammox', 20, 700, 1300, 180); spread(w, 'trichodesmium', 15, 1300, 1300, 180); }, { mode: 6, graph: 'env' }),

  p('biofilm-tolerance', 'Why a biofilm survives', 'A Pseudomonas biofilm and the same organism free-swimming, then the same antibiotic dose to both.',
    'The free cells die; the biofilm barely notices. Genotype is identical — the protection is slow growth, the matrix and persisters, and it reverses when the biofilm is broken up.',
    (w) => { w.clear(); w.env.setMedium('culture'); grid(w, 'pseudomonas', 12, 12, 400, 400, 36, { fixed: true, biofilm: true }); spread(w, 'pseudomonas', 60, 1400, 1400, 300); }, { mode: 0, graph: 'pop' }),

  p('plant-drought', 'A plant deciding to close', 'Guard cells, mesophyll and root cells with the water potential of the medium dropping steadily.',
    'Abscisic acid rises, guard cells lose potassium and the stomata shut. Photosynthesis falls with them — the plant trades carbon for water, and you can watch the cost.',
    (w) => { w.clear(); w.env.setMedium('soil'); spread(w, 'guardCell', 18, 1000, 600, 220); spread(w, 'palisade', 40, 1000, 1000, 300); spread(w, 'rootHair', 20, 1000, 1500, 250); w.env.m.waterPotential = -1.8; }, { mode: 6, graph: 'env' }),

  p('cam-vs-c3', 'Two ways to fix carbon', 'A CAM leaf cell and an ordinary C3 cell side by side through a simulated day and night.',
    'The C3 cell fixes carbon only in the light; the CAM cell opens at night, stores malate and fixes it behind closed stomata by day. In dry air the CAM cell wins outright.',
    (w) => { w.clear(); w.env.setMedium('soil'); w.env.m.humidity = 0.25; spread(w, 'camLeafCell', 30, 650, 1000, 250); spread(w, 'palisade', 30, 1350, 1000, 250); }, { mode: 6, graph: 'env' }),

  p('insect-flight', 'The fastest muscle there is', 'Insect flight muscle, hummingbird flight muscle and human skeletal muscle, driven at their own frequencies.',
    'The insect fibres are asynchronous — they oscillate faster than their nerve fires. Human fibres cannot be driven anywhere near that rate without going into tetanus.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'locustFlightMuscle', 20, 650, 800, 200); spread(w, 'hummingbirdFlight', 20, 1350, 800, 200); spread(w, 'skeletalMuscle', 15, 1000, 1500, 220); }, { mode: 2, graph: 'vm' }),

  p('venom-and-channel', 'A channel under attack', 'Neurons with sodium-channel toxins applied by mechanism: one blocks, one holds the channel open.',
    'Tetrodotoxin silences the cell; batrachotoxin never lets it reset. Two opposite failures of the same protein, both from the Hodgkin–Huxley equations rather than a scripted effect.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'motorNeuron', 10, 700, 1000, 200); spread(w, 'sensoryNeuron', 10, 1300, 1000, 200); }, { mode: 2, graph: 'vm' }),

  p('immune-campaign', 'A full immune response', 'An infection with the innate and adaptive arms both present, left to run from first contact to clearance.',
    'Neutrophils arrive first on chemokine gradients, macrophages clean up, then T and B cells appear and the curve turns down. Remove the T cells and it never clears.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'staph', 50, 1000, 1000, 150); spread(w, 'neutrophil', 30, 400, 400, 250); spread(w, 'macrophage', 15, 1600, 400, 250); spread(w, 'cd4', 20, 400, 1600, 250); spread(w, 'cd8', 20, 1600, 1600, 250); spread(w, 'bcell', 15, 1000, 300, 200); }, { mode: 0, graph: 'pop' }),

  p('resistance-evolution', 'Resistance in forty generations', 'A mixed bacterial population under a sub-lethal antibiotic dose, passaged as it grows.',
    'The resistant minority is invisible at first and dominant by the end. Raise the dose above the mutant selection window and the sweep does not happen.',
    (w) => { w.clear(); w.env.setMedium('culture'); spread(w, 'ecoli', 120, 1000, 1000, 500); spread(w, 'mrsa', 10, 1000, 1000, 400); }, { mode: 0, graph: 'pop' }),

  p('tumour-spheroid', 'A spheroid makes its own hypoxia', 'A dense ball of tumour cells in a deep dish, with nothing added but the cells themselves.',
    'Oxygen runs out about 150 µm in, the centre switches to glycolysis, pH falls and the core dies. Drug added now kills the rim and leaves the middle alive.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.setDepth(3000); w.maxCells = Math.max(w.maxCells, 2500); for (let i = 0; i < 700; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * 290; w.spawn('hela', 1000 + Math.cos(a) * d, 1000 + Math.sin(a) * d, { fixed: true }); } }, { mode: 6, graph: 'env' }),

  p('engineered-cells', 'Cells we built', 'CAR-T cells, CAR-NK cells, iPSC-derived neurons and cardiomyocytes, and a hybridoma, all in one dish.',
    'The CAR cells find and kill the target line and ignore everything else; the iPSC cardiomyocytes beat on their own. Every one of these exists because someone rewired a cell.',
    (w) => { w.clear(); w.env.setMedium('culture'); spread(w, 'carT', 20, 700, 700, 180); spread(w, 'carNK', 20, 1300, 700, 180); spread(w, 'ipscCardiomyocyte', 20, 700, 1300, 180); spread(w, 'ipscNeuron', 20, 1300, 1300, 180); spread(w, 'hybridoma', 12, 1000, 1000, 150); }, { mode: 0, graph: 'pop' }),

  p('symbiosis', 'Living inside something else', 'Endosymbionts and their partners: bacteriocytes with Buchnera, a squid light organ, root nodules and a coral.',
    'None of these organisms can live alone any more. Buchnera has lost most of its genome and the aphid supplies what it cannot make.',
    (w) => { w.clear(); w.env.setMedium('culture'); spread(w, 'aphidBacteriocyte', 15, 650, 650, 160); spread(w, 'buchnera', 30, 650, 650, 130); spread(w, 'vibrioFischeri', 25, 1350, 650, 160); spread(w, 'nodulePrimaryInfected', 18, 650, 1350, 160); spread(w, 'rhizobium', 30, 650, 1350, 130); spread(w, 'arbuscularHost', 18, 1350, 1350, 160); }, { mode: 0, graph: 'pop' }),

  p('deep-sea', 'No light, no problem', 'Chemosynthetic and pressure-adapted cells: tube worm trophosome, hagfish slime, anglerfish photophore bacteria.',
    'The trophosome cells run on hydrogen sulfide rather than sunlight. Every carbon atom in that animal came from carbon dioxide fixed in the dark.',
    (w) => { w.clear(); w.env.setMedium('seawater'); spread(w, 'tubeWormTrophosome', 20, 700, 800, 200); spread(w, 'hagfishSlimeCell', 15, 1300, 800, 200); spread(w, 'geobacter', 30, 1000, 1500, 250); }, { mode: 0, graph: 'env' }),

  p('neuron-zoo', 'Every way to be a neuron', 'Purkinje, pyramidal, Mauthner, squid giant axon, motor and sensory neurons side by side, all stimulated together.',
    'The same equations give a Purkinje cell\'s complex spikes, a Mauthner cell\'s single escape command and the squid axon\'s slow broad action potential. Geometry and channel densities do all the work.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'purkinje', 8, 600, 600, 150); spread(w, 'pyramidal', 10, 1400, 600, 150); spread(w, 'mauthnerCell', 6, 600, 1400, 150); spread(w, 'squidGiantAxon', 6, 1400, 1400, 150); spread(w, 'motorNeuron', 8, 1000, 1000, 150); }, { mode: 2, graph: 'vm' }),

  p('bioluminescence', 'Cells that make light', 'Firefly lantern cells, dinoflagellates, Vibrio fischeri and a deep-sea photophore.',
    'The Vibrio only light up once they are crowded enough — quorum sensing, with autoinducer building up until the population switches on together.',
    (w) => { w.clear(); w.env.setMedium('seawater'); spread(w, 'fireflyLantern', 15, 700, 700, 180); spread(w, 'dinoflagellateBio', 30, 1300, 700, 180); spread(w, 'vibrioFischeri', 60, 1000, 1400, 250); }, { mode: 3, graph: 'pop' }),

  p('regeneration-cells', 'Cells that rebuild bodies', 'Planarian neoblasts, axolotl blastema cells, hydra interstitial cells and a zebrafish cardiomyocyte.',
    'All four keep an embryonic option a human cell has given up. The zebrafish heart cell can divide after injury; a human one cannot, which is why a scar forms instead.',
    (w) => { w.clear(); w.env.setMedium('culture'); spread(w, 'planarianNeoblastX1', 25, 700, 700, 180); spread(w, 'axolotlBlastema', 25, 1300, 700, 180); spread(w, 'hydraInterstitial', 25, 700, 1300, 180); spread(w, 'zebrafishEmbryo', 25, 1300, 1300, 180); }, { mode: 0, graph: 'pop' }),

  p('toxin-mechanisms', 'Six ways to stop a cell', 'Mechanism-only toxin classes applied to the cells they act on: ribosome, SNARE, Gs, Gi, pore and complex IV.',
    'Each one fails differently — translation stops, release stops, cyclic AMP never switches off, the membrane leaks, or respiration halts while oxygen is still plentiful.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'hepatocyte', 15, 650, 650, 160); spread(w, 'motorNeuron', 12, 1350, 650, 160); spread(w, 'enterocyte', 20, 650, 1350, 160); spread(w, 'cardiomyocyte', 15, 1350, 1350, 160); }, { mode: 0, graph: 'pop' }),

  p('microbiome', 'The gut, as a community', 'Commensals and a pathogen together on a mucus layer, with the commensals given their real growth rates.',
    'Bacteroides, Faecalibacterium and Akkermansia hold the pathogen down by sheer occupancy. Clear them with an antibiotic and C. difficile takes the whole plate.',
    (w) => { w.clear(); w.env.setMedium('gut'); spread(w, 'bacteroides', 50, 1000, 1000, 500); spread(w, 'faecalibacterium', 50, 1000, 1000, 500); spread(w, 'akkermansia', 30, 1000, 1000, 450); spread(w, 'bifidobacterium', 30, 1000, 1000, 450); spread(w, 'clostridioides', 10, 1000, 1000, 200); spread(w, 'enterocyte', 30, 1000, 400, 350, { fixed: true }); }, { mode: 0, graph: 'pop' }),
];
