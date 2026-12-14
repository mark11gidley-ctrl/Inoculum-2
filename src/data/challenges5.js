// Challenges and quizzes — expansion pack 5. Covers cell pack 7, the new sandbox probes
// (clone, ruler, sampler, carcinogen, UV, shock) and the diseases added in diseases7.js.
const c = (id, skill, name, task, test, xp = 30, setup = null) => ({ id, skill, name, task, test, xp, setup });
const alive = (w, t) => w.cells.filter((x) => x.alive && x.type === t).length;
const any = (w, pred) => w.cells.some((x) => x.alive && pred(x));

export const CHALLENGES5 = [
  // --- the new cell catalogue ---
  c('ch5-giant-bacterium', 'micro', 'Bigger than a protozoan', 'Spawn Epulopiscium, the bacterium you can almost see with the naked eye, and put an E. coli next to it for scale.',
    (a) => alive(a.world, 'epulopiscium') > 0 && alive(a.world, 'ecoli') > 0, 25),
  c('ch5-methanogen', 'micro', 'Marsh gas', 'Grow a methanogen (Methanosarcina) with the oxygen turned down to zero.',
    (a) => alive(a.world, 'methanosarcina') > 0 && a.world.env.o2 < 2, 30),
  c('ch5-wall-less', 'micro', 'No wall, still swimming', 'Spawn a Spiroplasma — a corkscrew bacterium with no cell wall that twists its whole body to swim.',
    (a) => alive(a.world, 'spiroplasma') > 0, 20),
  c('ch5-virion-zoo', 'micro', 'Three shapes of virus', 'Have an Ebola filament, a rabies bullet and a poxvirus brick in the dish at once.',
    (a) => alive(a.world, 'ebolaVirion') > 0 && alive(a.world, 'rabiesVirion') > 0 && alive(a.world, 'vacciniaVirion') > 0, 30),
  c('ch5-dikaryon', 'cellbio', 'Two nuclei, one cell', 'Grow a mat of dikaryotic hyphae — the long-lived two-nucleus body of a mushroom.',
    (a) => alive(a.world, 'dikaryoticHypha') >= 5, 25),
  c('ch5-electrosense', 'neuro', 'Seeing with electricity', 'Spawn an electroreceptor — either the elephantnose mormyromast or the sturgeon ampulla.',
    (a) => alive(a.world, 'elephantnoseElectroreceptor') > 0 || alive(a.world, 'sturgeonAmpulla') > 0, 20),
  // --- the new sandbox probes ---
  c('ch5-clone', 'cellbio', 'Perfect copy', 'Use the clone probe to make an exact copy of a cell, flags and all.',
    (a) => a.world.cells.length >= 2 && !!(a.visited && a.visited.has('sb2-clone-used')), 20),
  c('ch5-ruler', 'microscopy', 'Measure it', 'Use the ruler probe to measure a distance across the dish.',
    (a) => !!(a.visited && a.visited.has('sb2-ruler-used')), 15),
  c('ch5-sampler', 'chemistry', 'Read the water', 'Use the micro-sampler to read the local oxygen, glucose and pH at a point.',
    (a) => !!(a.visited && a.visited.has('sb2-sampler-used')), 20),
  c('ch5-carcinogen', 'pathology', 'Make a cancer cell', 'Use the carcinogen probe to knock out p53 and release a cell from contact inhibition.',
    (a) => any(a.world, (x) => x.flags && x.flags.cancer && x.flags.p53lost), 35),
  c('ch5-uv', 'pathology', 'DNA damage', 'Use the UV probe and drive a cell into apoptosis from its DNA damage.',
    (a) => a.world.lastDeathMode === 'apoptosis' && !!(a.visited && a.visited.has('sb2-uv-used')), 35),
  c('ch5-shock', 'neuro', 'Jump-start a beat', 'Use the shock probe to depolarise an excitable cell.',
    (a) => any(a.world, (x) => x.vm > -20 && x.stim) || !!(a.visited && a.visited.has('sb2-shock-used')), 30),
  // --- the new diseases ---
  c('ch5-dis-celiac', 'pathology', 'Flatten the villi', 'Open the disease browser and read how coeliac disease strips the small-intestinal lining.',
    (a) => !!(a.visited && a.visited.has('dis-celiac')), 15),
  c('ch5-dis-aml', 'pathology', 'Blasts take over', 'Read the acute myeloid leukaemia case — blasts filling the marrow above 20%.',
    (a) => !!(a.visited && a.visited.has('dis-aml')), 15),
];

export const QUIZZES5 = [
  { skill: 'micro', q: 'Epulopiscium is famous because it is:', opts: ['A virus with no genome', 'A bacterium large enough to see with the naked eye', 'The smallest cell known', 'A kind of mitochondrion'], a: 1, why: 'This surgeonfish gut symbiont reaches 600 µm — bigger than many protozoa. Too large to divide by fission, it grows daughter cells internally and keeps up to a quarter-million genome copies.' },
  { skill: 'micro', q: 'Methanogens like Methanosarcina are:', opts: ['Bacteria that need oxygen', 'Archaea that produce methane in anaerobic conditions', 'Fungi', 'Viruses of cattle'], a: 1, why: 'They are archaea and strict anaerobes, carrying out the last step of decay in marshes, paddies and guts, releasing methane — a potent greenhouse gas.' },
  { skill: 'micro', q: 'Spiroplasma swims without a flagellum by:', opts: ['Jet propulsion', 'Changing the handedness of its helical body', 'Growing cilia', 'Floating passively'], a: 1, why: 'It has no wall and no flagellum; an internal cytoskeletal ribbon switches the chirality of its corkscrew shape, driving it forward like a swimming spring.' },
  { skill: 'micro', q: 'The Ebola virion is unusual in shape because it is:', opts: ['A perfect sphere', 'A long filament that can loop like a shepherd\'s crook', 'A cube', 'Shaped like a tadpole'], a: 1, why: 'Filoviruses are thread-like — up to nearly a micron long — unlike the roughly spherical or icosahedral shapes of most viruses.' },
  { skill: 'micro', q: 'Why could smallpox be eradicated with a live vaccinia (pox) virus?', opts: ['Poxviruses cannot infect humans', 'The vaccine gave strong cross-immunity and smallpox had no animal reservoir', 'The virus died out naturally', 'Antibiotics cured it'], a: 1, why: 'Vaccinia primes immunity that cross-protects against smallpox, and with no animal reservoir, ring vaccination broke every chain of human transmission — the only human disease ever eradicated.' },
  { skill: 'cellbio', q: 'A dikaryotic hypha is a cell that:', opts: ['Has no nucleus', 'Carries two distinct nuclei side by side without fusing them', 'Has doubled all its chromosomes', 'Is dividing right now'], a: 1, why: 'Basidiomycete fungi spend most of their life as a dikaryon — two separate genomes per compartment — fusing the nuclei only briefly in the gills to form spores.' },
  { skill: 'cellbio', q: 'Type II pneumocytes keep the lung open by:', opts: ['Pumping air in', 'Secreting surfactant that lowers alveolar surface tension', 'Beating cilia', 'Absorbing water'], a: 1, why: 'They package phospholipid surfactant in lamellar bodies and release it to coat the alveoli; without it the air sacs collapse, the cause of infant respiratory distress.' },
  { skill: 'pathology', q: 'In the simulation, the carcinogen probe makes a cell cancerous mainly by:', opts: ['Adding more mitochondria', 'Knocking out p53 and removing contact inhibition', 'Freezing it', 'Raising its pH'], a: 1, why: 'Losing p53 removes the apoptosis response to DNA damage, and losing contact inhibition lets the cell pile up and keep dividing — two classic hallmarks of cancer.' },
  { skill: 'pathology', q: 'Coeliac disease damages the gut through:', opts: ['A bacterial toxin', 'A T-cell reaction to gluten that flattens the villi', 'Too much stomach acid', 'A missing enzyme in the pancreas'], a: 1, why: 'Transglutaminase-modified gliadin is presented on HLA-DQ2/8 and drives a T-cell attack on the lining, blunting villi and cutting absorption. A gluten-free diet reverses it.' },
  { skill: 'pathology', q: 'Acute myeloid leukaemia is defined by the marrow containing:', opts: ['≥20% myeloblasts', 'Too few red cells only', 'Granulomas', 'Teardrop cells'], a: 0, why: 'Immature myeloblasts (sometimes with Auer rods) make up at least 20% of marrow cells, crowding out normal production of red cells, platelets and neutrophils.' },
  { skill: 'neuro', q: 'Narcolepsy with cataplexy is caused by loss of neurons making:', opts: ['Dopamine', 'Orexin (hypocretin)', 'Acetylcholine', 'Serotonin'], a: 1, why: 'Autoimmune destruction of hypothalamic orexin neurons destabilises the sleep–wake switch, so REM sleep and its muscle atonia intrude into waking life.' },
  { skill: 'pharm', q: 'Why is ethambutol given with three other drugs for tuberculosis?', opts: ['To make it taste better', 'So resistant mutants to any one drug cannot take over', 'To halve the dose', 'To protect the eyes'], a: 1, why: 'Resistance to each drug arises independently at a low rate; needing simultaneous resistance to several drugs makes escape vanishingly unlikely. (Ethambutol itself can harm the optic nerve.)' },
];
