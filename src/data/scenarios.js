// Preset scenes. Each sets up the dish, the environment and the view, and says what to look for.
const p = (id, name, about, watch, setup, view = {}) => ({ id, name, about, watch, setup, view });
const spread = (w, type, n, cx, cy, r, opts = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; w.spawn(type, cx + Math.cos(a) * d, cy + Math.sin(a) * d, opts); } };

export const SCENARIOS = [
  p('blood-attack', 'Blood under attack', 'Whole blood meets a bacterial invasion: red cells, platelets and the full white cell line-up against Staphylococcus aureus.',
    'Neutrophils arrive first and engulf bacteria; macrophages follow and clear the debris. Watch the bacterial count in the population graph.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'rbc', 40, 1000, 1000, 700); spread(w, 'platelet', 10, 1000, 1000, 700); spread(w, 'neutrophil', 10, 1000, 1000, 650); spread(w, 'monocyte', 3, 1000, 1000, 600); spread(w, 'macrophage', 3, 1000, 1000, 600); spread(w, 'staph', 25, 1300, 800, 180); }, { mode: 0, graph: 'pop' }),

  p('rbc-species', 'Red cells across species', 'Human, fish, frog and bird red blood cells side by side, all at true scale.',
    'Only the mammalian cell has lost its nucleus and mitochondria. The frog cell is enormous — about 23 µm — and the bird cell is oval.',
    (w) => { w.clear(); w.env.setMedium('plasma'); for (let i = 0; i < 6; i++) { w.spawn('rbc', 700 + i * 60, 800); w.spawn('fishRBC', 700 + i * 60, 950); w.spawn('frogRBC', 700 + i * 70, 1120); w.spawn('birdRBC', 700 + i * 60, 1300); } }, { mode: 1, zoom: 1.6 }),

  p('fish-osmo', 'Freshwater versus saltwater fish', 'The same gill cells in the two environments they are built for — and the two they are not.',
    'Freshwater ionocytes take up ions and thrive in fresh water; seawater ionocytes secrete chloride and need the sea. Put either in the wrong medium and it fails.',
    (w) => { w.clear(); w.env.setMedium('freshwater'); for (let i = 0; i < 12; i++) w.spawn('ionocyteFW', 500 + (i % 4) * 110, 700 + Math.floor(i / 4) * 110, { fixed: true }); for (let i = 0; i < 12; i++) w.spawn('ionocyteSW', 1200 + (i % 4) * 110, 700 + Math.floor(i / 4) * 110, { fixed: true }); spread(w, 'fishRBC', 10, 1000, 1300, 300); }, { mode: 2, graph: 'ions' }),

  p('leaf-light', 'Leaf in light and dark', 'A leaf cross-section with the light under your control.',
    'In light the palisade cells make sugar and the stomata open; in the dark the stomata close and photosynthesis stops. Move the light slider and watch the guard cells.',
    (w) => { w.clear(); w.env.setMedium('freshwater'); w.env.light = 900; for (let i = 0; i < 12; i++) w.spawn('plantEpidermis', 500 + i * 95, 700, { fixed: true }); for (let j = 0; j < 2; j++) for (let i = 0; i < 12; i++) w.spawn('palisade', 500 + i * 95, 830 + j * 110, { fixed: true }); for (let i = 0; i < 10; i++) w.spawn('spongy', 520 + i * 115, 1070, { fixed: true }); for (let i = 0; i < 12; i++) w.spawn('plantEpidermis', 500 + i * 95, 1230, { fixed: true }); for (const x of [700, 1050, 1400]) { w.spawn('guardCell', x - 28, 1230, { fixed: true }); w.spawn('guardCell', x + 28, 1230, { fixed: true }); } }, { mode: 0, graph: 'env' }),

  p('beating-heart', 'Beating heart cells', 'A patch of cardiomyocytes coupled by gap junctions.',
    'They start out of step and synchronise within seconds — the same coupling that lets the whole ventricle contract as one. Adrenaline speeds the rate; digoxin strengthens each beat.',
    (w) => { w.clear(); w.env.setMedium('plasma'); for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) w.spawn('cardiomyocyte', 600 + i * 110, 700 + j * 95, { fixed: true }); }, { mode: 0, zoom: 0.8 }),

  p('neuron-net', 'Neuron network', 'Ten neurons with astrocytes and a myelinating oligodendrocyte.',
    'Glutamate excites, GABA inhibits, tetrodotoxin silences everything. Watch the glow as each cell fires, and open the patch clamp for the voltage trace.',
    (w) => { w.clear(); w.env.setMedium('plasma'); const R = 420; for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283; w.spawn('motorNeuron', 1000 + Math.cos(a) * R, 1000 + Math.sin(a) * R, { fixed: true }); } for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283 + 0.4; w.spawn('astrocyte', 1000 + Math.cos(a) * 220, 1000 + Math.sin(a) * 220, { fixed: true }); } w.spawn('oligodendrocyte', 1150, 850, { fixed: true }); }, { mode: 0, graph: 'vm' }),

  p('insulin-sugar', 'Insulin and blood sugar', 'Islet cells, liver, muscle and fat, with a 75 g glucose load.',
    'β cells depolarise above about 7 mM glucose and release insulin; muscle and fat take glucose up; α cells answer when it falls too far. Open Systems → Blood sugar loop for the whole-body curve.',
    (w) => { w.clear(); w.env.setMedium('plasma'); w.env.glucose = 11; for (let i = 0; i < 12; i++) w.spawn('betaCell', 500 + (i % 4) * 90, 650 + Math.floor(i / 4) * 90, { fixed: true }); for (let i = 0; i < 4; i++) w.spawn('alphaCell', 500 + i * 90, 950, { fixed: true }); for (let i = 0; i < 8; i++) w.spawn('hepatocyte', 1100 + (i % 4) * 110, 650 + Math.floor(i / 4) * 110, { fixed: true }); for (let i = 0; i < 8; i++) w.spawn('skeletalMuscle', 1100 + (i % 4) * 120, 1000 + Math.floor(i / 4) * 120, { fixed: true }); for (let i = 0; i < 4; i++) w.spawn('adipocyte', 700 + i * 110, 1300, { fixed: true }); }, { mode: 0, graph: 'env' }),

  p('wound', 'Wound healing', 'A cut through an epithelium with fibroblasts, platelets and immune cells.',
    'Platelets plug the gap, neutrophils clear bacteria, macrophages tidy up and fibroblasts lay down matrix while keratinocytes crawl across. Hours to days in real time.',
    (w) => { w.clear(); w.env.setMedium('plasma'); for (let i = 0; i < 20; i++) w.spawn('keratinocyte', 300 + i * 70, 900, { fixed: true }); for (let i = 0; i < 20; i++) w.spawn('keratinocyte', 300 + i * 70, 1100, { fixed: true }); spread(w, 'fibroblast', 10, 1000, 1000, 400); spread(w, 'platelet', 14, 1000, 1000, 160); spread(w, 'neutrophil', 6, 1000, 1000, 350); spread(w, 'macrophage', 3, 1000, 1000, 350); spread(w, 'staph', 8, 1000, 1000, 120); w.injuries.push({ x: 1000, y: 1000, r: 180, t: 0 }); }, { mode: 0, graph: 'pop' }),

  p('root-mitosis', 'Root tip mitosis', 'A root tip squash — the classic preparation for seeing mitosis.',
    'Meristem cells cycle fastest; look for cells in prophase, metaphase, anaphase and telophase. The inspector names the phase for the selected cell.',
    (w) => { w.clear(); w.env.setMedium('freshwater'); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) w.spawn('meristem', 760 + i * 80, 900 + j * 80, { fixed: true }); for (let i = 0; i < 10; i++) w.spawn('rootCap', 780 + (i % 5) * 80, 1260 + Math.floor(i / 5) * 70, { fixed: true }); }, { mode: 6, zoom: 1.2, graph: 'pop' }),

  p('tb-patient', 'Tuberculosis in the lung', 'Macrophages meet Mycobacterium tuberculosis.',
    'The bacilli survive inside the macrophage by blocking phagosome–lysosome fusion. Treatment takes months, and single drugs breed resistance — try isoniazid alone, then with rifampicin.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'macrophage', 10, 1000, 1000, 420); spread(w, 'mtb', 14, 1000, 1000, 300); spread(w, 'cd4', 4, 1000, 1000, 600); }, { mode: 0, graph: 'pop' }),

  p('malaria', 'Malaria', 'Plasmodium falciparum merozoites among red blood cells.',
    'Each merozoite invades a red cell, multiplies and bursts it, releasing more. Parasitaemia above 5% is severe malaria. Artemisinin kills ring stages within hours; chloroquine fails against resistant strains.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'rbc', 40, 1000, 1000, 600); spread(w, 'plasmodium', 10, 1000, 1000, 400); }, { mode: 6, graph: 'pop' }),

  p('cancer-chemo', 'Cancer versus chemotherapy', 'A growing tumour beside normal dividing tissue.',
    'Paclitaxel and cisplatin hit anything that divides, so the healthy fibroblasts suffer too. Imatinib, by contrast, only works where its target kinase exists — compare the two.',
    (w) => { w.clear(); w.env.setMedium('culture'); for (let i = 0; i < 14; i++) w.spawn('fibroblast', 600 + (i % 5) * 90, 650 + Math.floor(i / 5) * 90, { fixed: false }); const seed = w.spawn('fibroblast', 1300, 1100); if (seed) { seed.flags = { ...seed.flags, cancer: true }; seed.fixed = false; } spread(w, 'cd8', 4, 1300, 1100, 350); }, { mode: 0, graph: 'pop' }),

  p('vaccine', 'Vaccine response', 'An immune system meeting influenza for the first time, or the second.',
    'Vaccinate from the Medicines tab, then add virus again: the response starts in days instead of weeks and the virions are cleared much faster.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'ciliated', 16, 1000, 1000, 450, { fixed: true }); spread(w, 'dendritic', 2, 700, 1400, 150); spread(w, 'cd4', 3, 1500, 600, 150); spread(w, 'cd8', 3, 1500, 800, 150); spread(w, 'bcell', 3, 1500, 1000, 150); spread(w, 'influenza', 14, 1000, 1000, 350); }, { mode: 0, graph: 'pop' }),

  p('sandbox', 'Free sandbox', 'An empty dish in culture medium: build whatever you like.',
    'Every palette item, bench and model is available. Nothing is running until you add something.',
    (w) => { w.clear(); w.env.setMedium('culture'); }, { mode: 0, zoom: 0.45 }),
];
