// Preset scenes — expansion pack.
const p = (id, name, about, watch, setup, view = {}) => ({ id, name, about, watch, setup, view });
const spread = (w, type, n, cx, cy, r, opts = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; w.spawn(type, cx + Math.cos(a) * d, cy + Math.sin(a) * d, opts); } };

export const SCENARIOS2 = [
  p('gut-microbiome', 'Gut community', 'Commensal bacteria, the epithelium they protect and the opportunist waiting for a gap.',
    'Lactobacilli and bifidobacteria keep the pH down and hold the niche. Remove them with an antibiotic and watch C. difficile take over.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.o2 = 10; for (let i = 0; i < 14; i++) w.spawn('enterocyte', 450 + i * 80, 700, { fixed: true }); for (let i = 0; i < 5; i++) w.spawn('goblet', 520 + i * 230, 700, { fixed: true }); for (let i = 0; i < 4; i++) w.spawn('paneth', 560 + i * 280, 790, { fixed: true }); spread(w, 'lactobacillus', 30, 1000, 1100, 450); spread(w, 'bifido', 25, 1000, 1150, 450); spread(w, 'ecoli', 10, 1000, 1200, 400); spread(w, 'cdiff', 4, 1400, 1300, 150); }, { mode: 7, graph: 'pop' }),

  p('extremophiles', 'Extremophiles', 'Four organisms that live where nothing else can: a thermophile, a halophile, a radiation-resistant bacterium and a tardigrade.',
    'Raise the temperature past 60 °C and only Thermus keeps growing. Each one fails outside its own niche — that is the point.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.temp = 45; spread(w, 'thermus', 14, 700, 700, 220); spread(w, 'halobacterium', 14, 1300, 700, 220); spread(w, 'deinococcus', 14, 700, 1300, 220); spread(w, 'tardigrade', 8, 1300, 1300, 200); }, { mode: 0, graph: 'env' }),

  p('cell-lines', 'Tissue culture lab', 'HeLa, HEK293, CHO and 3T3 — the four lines most of modern cell biology is done in.',
    '3T3 cells stop dividing when they touch (contact inhibition); HeLa cells do not. Watch the population graph diverge.',
    (w) => { w.clear(); w.env.setMedium('culture'); spread(w, 'hela', 10, 700, 700, 180); spread(w, 'hek293', 10, 1300, 700, 180); spread(w, 'cho', 10, 700, 1300, 180); spread(w, 'nih3t3', 10, 1300, 1300, 180); }, { mode: 1, graph: 'pop' }),

  p('stomach', 'Stomach lining', 'Parietal and chief cells making acid and pepsinogen, with Helicobacter in the mucus above them.',
    'Add omeprazole and the acid damage stops even though the bacteria are still there — which is why eradication needs antibiotics too.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.acid = 1.5; for (let i = 0; i < 12; i++) { w.spawn('parietal', 480 + i * 90, 800, { fixed: true }); w.spawn('chiefCell', 480 + i * 90, 950, { fixed: true }); } spread(w, 'hpylori', 25, 1000, 620, 380); }, { mode: 6, graph: 'env' }),

  p('bone-remodel', 'Bone remodelling', 'Osteoclasts resorbing and osteoblasts rebuilding, with osteocytes watching from inside the matrix.',
    'In the balanced state formation matches resorption. Apply osteoporosis, or add denosumab, and watch the balance tip.',
    (w) => { w.clear(); w.env.setMedium('plasma'); for (let i = 0; i < 10; i++) w.spawn('osteocyte', 500 + i * 110, 1100, { fixed: true }); spread(w, 'osteoblast', 12, 1000, 900, 350); spread(w, 'osteoclast', 5, 1000, 1250, 300); }, { mode: 6, graph: 'pop' }),

  p('thyroid', 'Thyroid follicle', 'Follicular cells making T4 under TSH, with calcitonin-secreting C cells between them.',
    'Apply Graves disease and the cells are permanently stimulated; apply Hashimoto and lymphocytes destroy them.',
    (w) => { w.clear(); w.env.setMedium('plasma'); for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; w.spawn('thyroidFollicular', 1000 + Math.cos(a) * 260, 1000 + Math.sin(a) * 260, { fixed: true }); } spread(w, 'parafollicular', 5, 1000, 1000, 420); }, { mode: 6, graph: 'pop' }),

  p('germinal-centre', 'Germinal centre', 'B cells, follicular helper T cells and the plasma cells they become.',
    'Open the affinity maturation model alongside this to see what the dish cannot show: antibody getting better, round by round.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'bcell', 30, 1000, 1000, 380); spread(w, 'cd4', 12, 1000, 1000, 420); spread(w, 'dendritic', 5, 1000, 1000, 300); spread(w, 'plasmaCell', 8, 1000, 1000, 500); }, { mode: 5, graph: 'pop' }),

  p('resistant-icu', 'Resistant organisms', 'Four of the organisms that make intensive care difficult, side by side with the drugs that still work.',
    'Try vancomycin: it fails against VRE and never worked on Gram-negatives. Only colistin or meropenem touch the others.',
    (w) => { w.clear(); w.env.setMedium('culture'); spread(w, 'mrsa', 18, 700, 700, 200); spread(w, 'vre', 18, 1300, 700, 200); spread(w, 'klebsiella', 18, 700, 1300, 200); spread(w, 'acinetobacter', 18, 1300, 1300, 200); }, { mode: 7, graph: 'pop' }),

  p('algae-pond', 'Pond water', 'Algae, protists and bacteria in one drop — the classic first look down a microscope.',
    'Chlamydomonas and Euglena swim toward light, diatoms drift, and amoebae and paramecia hunt the bacteria.',
    (w) => { w.clear(); w.env.setMedium('freshwater'); w.env.light = 700; spread(w, 'chlamydomonas', 25, 1000, 1000, 600); spread(w, 'diatom', 12, 1000, 1000, 600); spread(w, 'euglena', 10, 1000, 1000, 550); spread(w, 'paramecium', 5, 1000, 1000, 500); spread(w, 'amoeba', 4, 1000, 1000, 500); spread(w, 'ecoli', 30, 1000, 1000, 650); }, { mode: 3, graph: 'pop' }),

  p('liver-fibrosis', 'Liver under injury', 'Hepatocytes, Kupffer cells and the stellate cells that turn into scar-makers.',
    'Apply cirrhosis: stellate cells lose their vitamin A droplets, become myofibroblasts and wall the hepatocytes off in collagen.',
    (w) => { w.clear(); w.env.setMedium('plasma'); spread(w, 'hepatocyte', 30, 1000, 1000, 450); spread(w, 'kupffer', 8, 1000, 1000, 500); spread(w, 'stellate', 10, 1000, 1000, 520); spread(w, 'endothelial', 10, 1000, 1000, 600); }, { mode: 6, graph: 'pop' }),
];
