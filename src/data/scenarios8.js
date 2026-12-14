// Preset scenes — pack 8. A tour of pack-9 content: gut hormone cells, a coral-reef
// symbiosis, invertebrate "kidneys", and cells built for extreme physiology. Nothing is
// scripted — the cells behave as the engine drives them; the camera and medium are set for a view.
const p = (id, name, about, watch, setup, view = {}) => ({ id, name, about, watch, setup, view });
const grid = (w, type, nx, ny, cx, cy, sp, opts = {}) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) w.spawn(type, cx + (i - (nx - 1) / 2) * sp, cy + (j - (ny - 1) / 2) * sp, opts); };
const blob = (w, type, n, cx, cy, r, opts = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; w.spawn(type, cx + Math.cos(a) * d, cy + Math.sin(a) * d, opts); } };

export const SCENARIOS8 = [
  p('gut-hormones', 'The gut as an endocrine organ', 'Enterocytes with the hormone-sensing S and K cells of the duodenum.',
    'The gut lining is the body\'s largest hormone gland. Scattered among the absorbing enterocytes, S cells taste acid and release secretin, while K cells sense fat and sugar and release the incretin GIP that primes insulin. Watch the sensing cells sit among the workhorses that line the tube.',
    (w) => { w.clear(); w.env.setMedium('plasma'); grid(w, 'enterocyte', 12, 2, 1000, 1150, 22, { fixed: true }); blob(w, 'secretinScell', 8, 940, 1150, 120, { fixed: true }); blob(w, 'incretinKcell', 8, 1060, 1150, 120, { fixed: true }); }, { mode: 0, zoom: 1.2, graph: 'pop' }),

  p('coral-reef', 'A reef runs on sunlight', 'Zooxanthellae — the algae that live inside coral — basking in light.',
    'A coral reef is solar-powered through tiny algae living inside the coral\'s own cells. Give them light and they photosynthesise, feeding the reef with sugar. Turn the temperature up past the bleaching threshold and the partnership breaks: the coral would expel its algae and starve.',
    (w) => { w.clear(); w.env.setMedium('seawater'); w.env.light = 1; w.env.temp = 26; blob(w, 'zooxanthella', 60, 1000, 1000, 240); }, { mode: 0, zoom: 1.3, graph: 'pop' }),

  p('worm-kidneys', 'Kidneys before kidneys', 'Flame cells, solenocytes and a fly nephrocyte — invertebrate filtration cells.',
    'Long before true kidneys evolved, animals cleaned their body fluid with single cells. Flatworm flame cells flicker cilia to drive filtered fluid down a tube; lancelet solenocytes do it with one flagellum; and the fruit-fly nephrocyte filters blood with the very proteins that line your own kidney\'s sieve. Switch to darkfield to see the beating tufts.',
    (w) => { w.clear(); w.env.setMedium('freshwater'); blob(w, 'flameCell', 24, 800, 1000, 150); blob(w, 'solenocyte', 24, 1100, 950, 150); blob(w, 'nephrocyteDrosophila', 20, 1000, 1250, 140); }, { mode: 3, zoom: 1.2, graph: 'pop' }),

  p('extreme-physiology', 'Cells built for extremes', 'A Weddell-seal dive muscle, an icefish heart cell and a fish gill salt-pump.',
    'Three cells pushed to the edge of what physiology allows: a seal dive-muscle fibre black with oxygen-storing myoglobin, an Antarctic icefish heart cell that works with blood carrying no haemoglobin at all, and a gill chloride cell packed with mitochondria to bail salt out of a fish living in the sea. Drop the temperature toward freezing and watch the cold-adapted cells hold.',
    (w) => { w.clear(); w.env.setMedium('seawater'); w.env.temp = 2; blob(w, 'weddellSealMuscle', 16, 800, 1000, 140); blob(w, 'icefishCardiomyocyte', 16, 1100, 1000, 140); blob(w, 'gillChlorideCell', 20, 1000, 1250, 150); }, { mode: 0, zoom: 1.2, graph: 'pop' }),
];
