// Preset scenes — pack 6. A tour of the pack-7 content: giant and exotic microbes, a viral
// assault, a fungal mat, and extreme-physiology cells. Nothing is scripted — the cells behave
// as the engine drives them; the camera and medium are just set for a good view.
const p = (id, name, about, watch, setup, view = {}) => ({ id, name, about, watch, setup, view });
const grid = (w, type, nx, ny, cx, cy, sp, opts = {}) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) w.spawn(type, cx + (i - (nx - 1) / 2) * sp, cy + (j - (ny - 1) / 2) * sp, opts); };
const blob = (w, type, n, cx, cy, r, opts = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; w.spawn(type, cx + Math.cos(a) * d, cy + Math.sin(a) * d, opts); } };

export const SCENARIOS6 = [
  p('giant-microbes', 'Bacteria that broke the rules', 'A single Epulopiscium beside a swarm of ordinary E. coli.',
    'Epulopiscium is a bacterium the size of a small protozoan — hundreds of microns long, too big to divide by splitting, so it grows daughters inside itself. Put next to E. coli it dwarfs them, a reminder that "bacteria are tiny" is a rule with spectacular exceptions.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.spawn('epulopiscium', 1000, 1000); blob(w, 'ecoli', 60, 1000, 1000, 300); }, { mode: 7, zoom: 1.2, graph: 'pop' }),

  p('methane-makers', 'The gas factory of the swamp', 'A colony of Methanosarcina with a few spiroplasmas threading through.',
    'Methanosarcina are archaea that finish the breakdown of dead matter by belching methane — the marsh gas and the gas of a cow. The corkscrew spiroplasmas swim past by twisting their whole bodies, with no flagellum at all. Set the medium anaerobic and watch the methanogens thrive.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.o2 = 0; blob(w, 'methanosarcina', 50, 1000, 1000, 260); blob(w, 'spiroplasma', 20, 1000, 1000, 320); }, { mode: 0, zoom: 1.4, graph: 'pop' }),

  p('viral-assault', 'Three viruses meet their hosts', 'Liver cells and neurons seeded with Ebola and rabies virions.',
    'Ebola filaments target the liver and macrophages; bullet-shaped rabies virions climb into neurons. Watch the infections take hold and the host cells sicken. Switch on fluorescence to see which cells light up as infected, then try an antiviral from the shelf.',
    (w) => { w.clear(); w.env.setMedium('plasma'); blob(w, 'ratHepatocyte', 24, 850, 1000, 150, { fixed: true }); blob(w, 'pyramidal', 16, 1300, 1000, 150, { fixed: true }); blob(w, 'ebolaVirion', 40, 850, 1000, 180); blob(w, 'rabiesVirion', 30, 1300, 1000, 180); }, { mode: 5, zoom: 1.1, graph: 'pop' }),

  p('fungal-mat', 'A mushroom thinks it over', 'A spreading mat of dikaryotic hyphae.',
    'Most of a mushroom\'s life is spent as thread cells carrying two separate nuclei side by side, never merging them — the dikaryon. The threads branch and fuse into a mat, pulling in nutrients, long before anything pushes up above ground. Watch the network spread.',
    (w) => { w.clear(); w.env.setMedium('culture'); blob(w, 'dikaryoticHypha', 70, 1000, 1000, 320); }, { mode: 0, zoom: 1.3, graph: 'pop' }),

  p('extreme-physiology', 'Life at the edges', 'A gallery of extreme-survival cells: kangaroo-rat kidney, wood-frog liver, python heart.',
    'A kangaroo rat\'s kidney cell concentrates urine to a paste so the animal never drinks; a wood frog\'s liver cell floods its blood with glucose antifreeze before freezing solid; a python\'s heart cell swells by nearly half to digest a huge meal. Cool the dish right down and watch which cells keep going.',
    (w) => { w.clear(); w.env.setMedium('plasma'); grid(w, 'kangarooRatNephron', 5, 4, 750, 1000, 22, { fixed: true }); grid(w, 'woodFrogHepatocyte', 4, 4, 1050, 1000, 32, { fixed: true }); grid(w, 'pythonCardiomyocyte', 3, 3, 1350, 1000, 60, { fixed: true }); }, { mode: 0, zoom: 1.0, graph: 'atp' }),
];
