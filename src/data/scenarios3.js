// Preset scenes — physics and expansion-2 pack.
const p = (id, name, about, watch, setup, view = {}) => ({ id, name, about, watch, setup, view });
const spread = (w, type, n, cx, cy, r, opts = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; w.spawn(type, cx + Math.cos(a) * d, cy + Math.sin(a) * d, opts); } };

export const SCENARIOS3 = [
  p('brownian-zoo', 'Brownian motion by size', 'Virions, bacteria, red cells and a hepatocyte in the same water, left to be pushed around by it.',
    'The virions never stop moving; the hepatocyte barely twitches. Nothing is tuned — the jitter comes from kT/6πηr, so it falls off as 1/radius.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.brownian = true; w.gravityG = 0; spread(w, 'influenza', 40, 500, 600, 180); spread(w, 'ecoli', 25, 1400, 600, 180); spread(w, 'rbc', 20, 500, 1400, 180); spread(w, 'hepatocyte', 8, 1400, 1400, 160); }, { mode: 3, zoom: 1.2 }),

  p('sedimentation', 'Let them settle', 'A vertical tube at one g: everything in blood, sorting itself by density and radius.',
    'Adipocytes rise, red cells sink, platelets hardly move. Settling goes as r², so the big cells separate first — this is a blood tube and a centrifuge in one.',
    (w) => { w.clear(); w.env.setMedium('plasma'); w.gravityG = 1; w.brownian = true; spread(w, 'rbc', 60, 1000, 500, 350); spread(w, 'neutrophil', 15, 1000, 500, 350); spread(w, 'cd4', 15, 1000, 500, 350); spread(w, 'platelet', 25, 1000, 500, 350); spread(w, 'adipocyte', 6, 1000, 500, 300); }, { mode: 0, graph: 'pop' }),

  p('shear-vessel', 'Shear in a vessel', 'Poiseuille flow with leukocytes and platelets at the wall.',
    'Cells in the middle move fastest but feel no shear; the ones at the wall feel all of it. Raise the flow and the weakly adherent cells are swept off.',
    (w) => { w.clear(); w.env.setMedium('blood'); w.flow = { y: 1000, r: 320, v: 2500 }; spread(w, 'rbc', 70, 1000, 1000, 300); spread(w, 'neutrophil', 14, 1000, 1000, 300); spread(w, 'platelet', 20, 1000, 1000, 300); for (let i = 0; i < 14; i++) { w.spawn('endothelial', 400 + i * 90, 690, { fixed: true }); w.spawn('endothelial', 400 + i * 90, 1310, { fixed: true }); } }, { mode: 0, graph: 'pop' }),

  p('hypoxic-core', 'Hypoxic core', 'A thick plug of cardiomyocytes in a deep, still dish — the Krogh problem, set up and left to run.',
    'Oxygen is consumed faster than it diffuses in, so the middle falls below 10 mmHg and switches to glycolysis. Reduce the fill depth in the physics panel and the hypoxia disappears.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.setDepth(3000); w.env.o2Field(); w.maxCells = Math.max(w.maxCells, 3000); for (let i = 0; i < 900; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * 330; w.spawn('cardiomyocyte', 1000 + Math.cos(a) * d, 1000 + Math.sin(a) * d, { fixed: true }); } }, { mode: 6, graph: 'env' }),

  p('nephron-cells', 'The nephron, cell by cell', 'Every cell type that makes a nephron work, from the glomerulus to the collecting duct.',
    'The proximal tubule cell is the hungriest in the kidney; the macula densa is the sensor; the intercalated cell does the acid. Watch the oxygen fall around the proximal cells.',
    (w) => { w.clear(); w.env.setMedium('plasma'); for (let i = 0; i < 10; i++) w.spawn('podocyte', 450 + i * 70, 600, { fixed: true }); spread(w, 'mesangial', 6, 800, 720, 120, { fixed: true }); w.spawn('juxtaglomerular', 1180, 650, { fixed: true }); w.spawn('maculaDensa', 1260, 700, { fixed: true }); for (let i = 0; i < 12; i++) w.spawn('proximalTubule', 450 + i * 80, 950, { fixed: true }); for (let i = 0; i < 12; i++) w.spawn('collectingDuct', 450 + i * 80, 1180, { fixed: true }); for (let i = 0; i < 6; i++) w.spawn('intercalated', 500 + i * 160, 1320, { fixed: true }); for (let i = 0; i < 8; i++) w.spawn('urothelial', 520 + i * 130, 1500, { fixed: true }); }, { mode: 6, graph: 'env' }),

  p('retina-layers', 'Retina in order', 'Pigment epithelium, photoreceptors, bipolar cells and the Müller glia that runs through all of them.',
    'The RPE eats shed discs all day; the bipolar cell never fires an action potential. Light is handled entirely by graded potentials for the first three layers.',
    (w) => { w.clear(); w.env.setMedium('plasma'); for (let i = 0; i < 14; i++) w.spawn('retinalPigment', 420 + i * 90, 1500, { fixed: true }); for (let i = 0; i < 18; i++) w.spawn('rod', 400 + i * 70, 1300, { fixed: true }); for (let i = 0; i < 6; i++) w.spawn('cone', 520 + i * 200, 1300, { fixed: true }); for (let i = 0; i < 12; i++) w.spawn('bipolarNeuron', 440 + i * 100, 1050, { fixed: true }); for (let i = 0; i < 5; i++) w.spawn('mullerGlia', 560 + i * 230, 1180, { fixed: true }); }, { mode: 5, graph: 'env' }),

  p('pacemaker', 'Who sets the pace', 'Sinoatrial node cells, cardiac Purkinje fibres and working muscle, coupled together.',
    'The node has no resting potential — it drifts to threshold and drags everything with it. The Purkinje fibres then carry the signal four times faster than muscle.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'sinoatrial', 10, 600, 700, 110, { fixed: true }); for (let i = 0; i < 10; i++) w.spawn('purkinjeFibre', 760 + i * 70, 900, { fixed: true }); for (let j = 0; j < 4; j++) for (let i = 0; i < 10; i++) w.spawn('cardiomyocyte', 700 + i * 90, 1100 + j * 100, { fixed: true }); }, { mode: 0, graph: 'vm' }),

  p('marrow', 'Bone marrow', 'The haematopoietic stem cell and the line it produces, side by side with the niche it lives in.',
    'The stem cell is deliberately glycolytic; the erythroblast is throwing out its nucleus; the promyelocyte is loading granules it will need as a neutrophil.',
    (w) => { w.clear(); w.env.setMedium('plasma'); w.env.o2 = 30; spread(w, 'hsc', 8, 1000, 1000, 120); spread(w, 'erythroblast', 20, 900, 1150, 220); spread(w, 'reticulocyte', 18, 1150, 1250, 230); spread(w, 'promyelocyte', 14, 800, 850, 200); spread(w, 'megakaryocyte', 4, 1250, 850, 180); spread(w, 'osteoblast', 8, 1000, 600, 250, { fixed: true }); }, { mode: 1, graph: 'pop' }),

  p('regeneration', 'Animals that rebuild themselves', 'Planarian neoblasts, axolotl blastema cells, hydra interstitial cells and a tardigrade.',
    'Each of these can regrow tissue a mammal cannot. The neoblast is the only dividing cell in its whole animal, and one of them can rebuild the entire worm.',
    (w) => { w.clear(); w.env.setMedium('freshwater'); w.env.temp = 20; spread(w, 'planariaNeoblast', 25, 700, 700, 180); spread(w, 'axolotlBlastema', 20, 1300, 700, 180); spread(w, 'hydraInterstitial', 20, 700, 1300, 180); spread(w, 'tardigrade', 8, 1300, 1300, 160); spread(w, 'mesc', 14, 1000, 1000, 120); }, { mode: 1, graph: 'pop' }),

  p('swimming-scales', 'Swimming across four scales', 'Stentor, Paramecium, Euglena, Chlamydomonas and E. coli in the same drop of water.',
    'Stentor is a millimetre long and visible to the naked eye; E. coli is two microns and run-and-tumbles. All of them are below Reynolds number one, so none of them can coast.',
    (w) => { w.clear(); w.env.setMedium('freshwater'); w.env.light = 600; spread(w, 'stentor', 3, 700, 800, 150); spread(w, 'paramecium', 8, 1300, 700, 220); spread(w, 'euglena', 12, 700, 1300, 220); spread(w, 'chlamydomonas', 20, 1300, 1300, 220); spread(w, 'ecoli', 40, 1000, 1000, 400); }, { mode: 3, zoom: 0.9 }),
];
