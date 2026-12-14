// Challenges and quizzes — expansion pack 6. Covers cell pack 8, the reorganised palette
// (sections, chips and pins) and the diseases added in diseases8.js.
const c = (id, skill, name, task, test, xp = 30, setup = null) => ({ id, skill, name, task, test, xp, setup });
const alive = (w, t) => w.cells.filter((x) => x.alive && x.type === t).length;
const any = (w, pred) => w.cells.some((x) => x.alive && pred(x));

export const CHALLENGES6 = [
  // --- the new cell catalogue ---
  c('ch6-enterocyte', 'cellbio', 'The absorbing gut', 'Spawn an enterocyte — the brush-border cell that soaks nutrients from the gut.',
    (a) => alive(a.world, 'enterocyte') > 0, 15),
  c('ch6-osteocyte', 'cellbio', 'Living bone', 'Spawn an osteocyte, the cell that senses load from inside the bone.',
    (a) => alive(a.world, 'osteocyte') > 0, 15),
  c('ch6-melanocyte', 'cellbio', 'Pigment parasol', 'Spawn a melanocyte and a basal keratinocyte together — the UV-shielding pair of the skin.',
    (a) => alive(a.world, 'melanocyte') > 0 && alive(a.world, 'basalKeratinocyte') > 0, 20),
  c('ch6-nematocyte', 'cellbio', 'Fastest cell on Earth', 'Spawn a stenotele nematocyte, the cnidarian harpoon cell.',
    (a) => alive(a.world, 'nematocyteStenotele') > 0, 20),
  c('ch6-chytrid', 'micro', 'The fungus that swims', 'Spawn a chytrid zoospore — the only fungi that keep a flagellum.',
    (a) => alive(a.world, 'chytridZoospore') > 0, 20),
  c('ch6-thermotoga', 'micro', 'Life near boiling', 'Grow Thermotoga with the temperature pushed above 70 °C.',
    (a) => alive(a.world, 'thermotoga') > 0 && a.world.env.temp > 70, 30),
  c('ch6-gasgangrene', 'micro', 'Minutes to double', 'Grow Clostridium perfringens with the oxygen at zero and watch it explode in number.',
    (a) => alive(a.world, 'clostridiumPerfringens') >= 20 && a.world.env.o2 < 2, 30),
  c('ch6-virion-flavi', 'micro', 'Mosquito-borne trio', 'Have measles, dengue and yellow-fever virions in the dish at once.',
    (a) => alive(a.world, 'measlesVirion') > 0 && alive(a.world, 'dengueVirion') > 0 && alive(a.world, 'yellowFeverVirion') > 0, 30),
  c('ch6-lichen', 'plant', 'A partnership', 'Spawn a lichen photobiont and give it light to photosynthesise.',
    (a) => alive(a.world, 'lichenPhotobiont') > 0 && a.world.env.light > 0.3, 20),
  // --- the reorganised palette ---
  c('ch6-pin', 'microscopy', 'Pin a favourite', 'Pin any palette entry with its star so it floats to the top.',
    (a) => { try { const p = JSON.parse(localStorage.getItem('cs_pins_v1') || '{}'); return Object.values(p).some((arr) => arr && arr.length); } catch (e) { return false; } }, 10),
  c('ch6-sampler2', 'chemistry', 'Probe the dish', 'Use the micro-sampler probe to read conditions at a point.',
    (a) => !!(a.visited && a.visited.has('sb2-sampler-used')), 15),
  // --- the new diseases ---
  c('ch6-dis-glaucoma', 'pathology', 'The silent thief', 'Open the disease browser and read how glaucoma takes sight from the edges in.',
    (a) => !!(a.visited && a.visited.has('dis-glaucoma')), 15),
  c('ch6-dis-pneumonia', 'pathology', 'Consolidated lung', 'Read the pneumonia case — alveoli flooded with neutrophils.',
    (a) => !!(a.visited && a.visited.has('dis-pneumonia')), 15),
];

export const QUIZZES6 = [
  { skill: 'cellbio', q: 'The brush border of an enterocyte is made of:', opts: ['Cilia that beat', 'Microvilli that multiply the absorptive surface', 'Flagella', 'Mucus strands'], a: 1, why: 'Thousands of actin-cored microvilli per cell turn the gut tube into an enormous absorptive surface — around the area of a tennis court across the whole small intestine.' },
  { skill: 'cellbio', q: 'Why do astronauts lose bone in weightlessness?', opts: ['They eat less calcium', 'Osteocytes sense less mechanical load and signal less bone-building', 'Radiation dissolves bone', 'Their blood goes acidic'], a: 1, why: 'Osteocytes are the bone\'s mechanosensors; without the load of gravity they signal for less bone, so resorption outpaces formation and bone density falls.' },
  { skill: 'cellbio', q: 'Skin colour between people differs mainly because of:', opts: ['The number of melanocytes', 'How much melanin melanocytes make and how it is packaged', 'The thickness of the skin', 'The number of blood vessels'], a: 1, why: 'Everyone has a similar density of melanocytes; differences come from melanin amount, type and how the melanosomes are distributed to keratinocytes.' },
  { skill: 'cellbio', q: 'A cnidarian nematocyte fires its harpoon in:', opts: ['About a second', 'A few microseconds, at over a million g', 'A few minutes', 'An hour'], a: 1, why: 'The pressurised capsule discharges its barbed thread in microseconds at accelerations over a million g — the fastest known cellular process.' },
  { skill: 'micro', q: 'Chytrids are unusual among fungi because they:', opts: ['Have no DNA', 'Keep a swimming flagellum', 'Are photosynthetic', 'Have no cell wall ever'], a: 1, why: 'Chytrids retain a flagellated zoospore, a relic of the aquatic ancestry of fungi; one chytrid has devastated amphibians worldwide.' },
  { skill: 'micro', q: 'Why is gas gangrene (Clostridium perfringens) a surgical emergency?', opts: ['The bacterium is airborne', 'It doubles in minutes in dead tissue and its toxins destroy flesh fast', 'It only grows in the blood', 'It is always drug-resistant'], a: 1, why: 'In oxygen-poor damaged tissue it has one of the shortest doubling times known, and its membrane-dissolving toxins spread visibly by the hour.' },
  { skill: 'micro', q: 'A lichen is best described as:', opts: ['A single plant', 'A fungus farming photosynthetic algae in partnership', 'A kind of moss', 'A bacterium'], a: 1, why: 'The fungus houses and shelters algal (or cyanobacterial) photobionts that photosynthesise for both — a symbiosis tough enough to survive bare rock and even space.' },
  { skill: 'pathology', q: 'Open-angle glaucoma typically first causes:', opts: ['Sudden painful red eye', 'Silent loss of peripheral vision', 'Loss of central vision first', 'Double vision'], a: 1, why: 'Raised pressure slowly kills optic-nerve fibres, eroding the visual field from the edges inward; it is painless, so it is often found late. Lowering pressure preserves what remains.' },
  { skill: 'pathology', q: 'Hodgkin lymphoma is identified on biopsy by:', opts: ['Reed–Sternberg cells', 'Teardrop red cells', 'Auer rods', 'Granulomas'], a: 0, why: 'The giant binucleate "owl-eye" Reed–Sternberg cell is diagnostic; it is rare amid a large reactive crowd of normal immune cells it recruits.' },
  { skill: 'pharm', q: 'Why is amoxicillin often combined with clavulanate?', opts: ['To improve taste', 'Clavulanate blocks bacterial β-lactamases that would destroy the amoxicillin', 'To make it last longer in the body', 'To reduce allergy'], a: 1, why: 'Many bacteria make β-lactamase enzymes that cleave amoxicillin; clavulanate is a suicide inhibitor that soaks up the enzyme so the antibiotic survives to act.' },
];
