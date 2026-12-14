// Preset scenes — pack 7. A tour of the pack-8 content: skin layers, a viral ward, extreme
// bacteria, and a lichen partnership. Nothing scripted — the cells behave as the engine drives
// them; the camera and medium are just set for a good view.
const p = (id, name, about, watch, setup, view = {}) => ({ id, name, about, watch, setup, view });
const grid = (w, type, nx, ny, cx, cy, sp, opts = {}) => { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) w.spawn(type, cx + (i - (nx - 1) / 2) * sp, cy + (j - (ny - 1) / 2) * sp, opts); };
const blob = (w, type, n, cx, cy, r, opts = {}) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, d = Math.sqrt(Math.random()) * r; w.spawn(type, cx + Math.cos(a) * d, cy + Math.sin(a) * d, opts); } };

export const SCENARIOS7 = [
  p('skin-factory', 'How skin renews itself', 'Basal keratinocytes and a few melanocytes at the base of the epidermis.',
    'The basal keratinocytes divide, and each generation would normally climb, flatten and die as the protective surface — the whole epidermis turns over in about a month. The dendritic melanocytes hand out pigment to shield the dividing cells from UV. Fire the ☀️ UV probe and watch which cells take the damage.',
    (w) => { w.clear(); w.env.setMedium('plasma'); grid(w, 'basalKeratinocyte', 10, 2, 1000, 1150, 24, { fixed: true }); blob(w, 'melanocyte', 6, 1000, 1150, 110, { fixed: true }); }, { mode: 0, zoom: 1.2, graph: 'pop' }),

  p('viral-ward', 'A ward of viruses', 'Airway, skin and liver cells seeded with measles, dengue and yellow-fever virions.',
    'Three very different viruses meet their hosts: measles in the airway and immune cells, dengue in skin dendritic cells, yellow fever in the liver. Watch the infections spread and the hosts sicken. Switch on fluorescence to see infected cells light up, then reach for an antiviral.',
    (w) => { w.clear(); w.env.setMedium('plasma'); blob(w, 'respiratoryGoblet', 18, 750, 1000, 130, { fixed: true }); blob(w, 'langerhansSkin', 14, 1050, 900, 110, { fixed: true }); blob(w, 'ratHepatocyte', 18, 1300, 1100, 130, { fixed: true }); blob(w, 'measlesVirion', 24, 750, 1000, 150); blob(w, 'dengueVirion', 20, 1050, 900, 130); blob(w, 'yellowFeverVirion', 20, 1300, 1100, 150); }, { mode: 5, zoom: 1.0, graph: 'pop' }),

  p('extremes-of-life', 'Bacteria at the extremes', 'A hyperthermophile, a flesh-eating anaerobe and a drug-proof mycobacterium.',
    'Thermotoga grows best near boiling; Clostridium perfringens doubles in minutes in oxygen-free tissue; Mycobacterium abscessus hides behind a waxy wall that shrugs off antibiotics. Crank the temperature up and the oxygen down and watch which one takes over.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.temp = 45; w.env.o2 = 0.5; blob(w, 'thermotoga', 30, 800, 1000, 150); blob(w, 'clostridiumPerfringens', 30, 1100, 1000, 150); blob(w, 'mycobacteriumAbscessus', 20, 1000, 1250, 130); }, { mode: 7, zoom: 1.3, graph: 'growth' }),

  p('lichen-partnership', 'Two kingdoms, one organism', 'Lichen photobiont algae among dikaryotic fungal hyphae.',
    'A lichen is a farm: the fungus houses the green-algal photobionts, shelters them and gathers minerals, while the algae photosynthesise and pay rent in sugar. Together they survive bare rock and drought that neither could face alone. Turn the light up to feed the algae.',
    (w) => { w.clear(); w.env.setMedium('culture'); w.env.light = 1; blob(w, 'lichenPhotobiont', 40, 1000, 1000, 160); blob(w, 'dikaryoticHypha', 40, 1000, 1000, 300); }, { mode: 0, zoom: 1.3, graph: 'pop' }),
];
