// Challenges and quizzes — expansion pack 7. Covers cell pack 9, the pack-4 sandbox probes,
// and the diseases added in diseases9.js.
const c = (id, skill, name, task, test, xp = 30, setup = null) => ({ id, skill, name, task, test, xp, setup });
const alive = (w, t) => w.cells.filter((x) => x.alive && x.type === t).length;

export const CHALLENGES7 = [
  // --- the new cell catalogue ---
  c('ch7-betz', 'cellbio', 'The giant of the cortex', 'Spawn a Betz cell — the largest neuron in the brain, driving voluntary movement.',
    (a) => alive(a.world, 'betzCell') > 0, 15),
  c('ch7-gill', 'cellbio', 'Bailing out salt', 'Spawn a gill chloride cell in seawater — the fish\'s salt pump.',
    (a) => alive(a.world, 'gillChlorideCell') > 0 && a.world.env.mediumId === 'seawater', 20),
  c('ch7-flame', 'cellbio', 'A kidney in one cell', 'Spawn a flatworm flame cell, which "pees" with flickering cilia.',
    (a) => alive(a.world, 'flameCell') > 0, 15),
  c('ch7-silk', 'cellbio', 'Stronger than steel', 'Spawn a spider silk-gland cell.',
    (a) => alive(a.world, 'spinneretSilkCell') > 0, 15),
  c('ch7-aphid', 'micro', 'A farm inside a cell', 'Spawn an aphid mycetocyte — the cell that houses the Buchnera symbionts.',
    (a) => alive(a.world, 'mycetocyteAphid') > 0, 20),
  c('ch7-zoox', 'plant', 'The reef\'s solar panel', 'Spawn zooxanthellae and give them light to photosynthesise.',
    (a) => alive(a.world, 'zooxanthella') > 0 && a.world.env.light > 0.3, 20),
  c('ch7-magneto', 'micro', 'A living compass', 'Spawn a magnetotactic bacterium, which grows a chain of magnets.',
    (a) => alive(a.world, 'magnetotacticBacterium') > 0, 20),
  c('ch7-kranz', 'plant', 'The carbon pump', 'Spawn a Kranz bundle-sheath cell and give it light — the heart of C4 photosynthesis.',
    (a) => alive(a.world, 'kranzBundleSheath') > 0 && a.world.env.light > 0.3, 20),
  c('ch7-sponge', 'cellbio', 'Animals without organs', 'Spawn a sponge pinacocyte and a sclerocyte together.',
    (a) => alive(a.world, 'pinacocyte') > 0 && alive(a.world, 'spongeSclerocyte') > 0, 20),
  // --- the pack-4 sandbox probes ---
  c('ch7-electroporate', 'cellbio', 'Open the pores', 'Use the electroporation probe to pulse a cell.',
    (a) => !!(a.visited && a.visited.has('sb4-electroporate-used')), 15),
  c('ch7-quiesce', 'cellbio', 'At rest in G0', 'Use the quiescence probe to drop a cell out of the cycle.',
    (a) => !!(a.visited && a.visited.has('sb4-quiesce-used')), 15),
  c('ch7-differentiate', 'cellbio', 'Commit to a fate', 'Use the differentiation probe to mature a cell.',
    (a) => !!(a.visited && a.visited.has('sb4-differentiate-used')), 15),
  // --- the new diseases ---
  c('ch7-dis-vitiligo', 'pathology', 'Pigment lost', 'Open the disease browser and read how vitiligo erases the skin\'s melanocytes.',
    (a) => !!(a.visited && a.visited.has('dis-vitiligo')), 15),
  c('ch7-dis-conn', 'pathology', 'Pressure from the adrenal', 'Read how Conn syndrome raises blood pressure and drops potassium.',
    (a) => !!(a.visited && a.visited.has('dis-conn')), 15),
];

export const QUIZZES7 = [
  { skill: 'cellbio', q: 'The Betz cell is notable because it is:', opts: ['The smallest neuron', 'The largest neuron in the cerebral cortex, driving movement', 'A glial cell', 'Found only in the retina'], a: 1, why: 'Betz cells are the giant pyramidal output neurons of the primary motor cortex; their long corticospinal axons carry voluntary-movement commands and their loss marks motor-neuron disease.' },
  { skill: 'cellbio', q: 'A marine fish\'s gill chloride cell is packed with mitochondria because it:', opts: ['Stores fat', 'Runs energy-hungry pumps to bail excess salt back into the sea', 'Makes light', 'Divides constantly'], a: 1, why: 'A fish in seawater constantly takes in salt; the chloride cell spends large amounts of ATP driving ion pumps to excrete it, so it is crammed with mitochondria.' },
  { skill: 'cellbio', q: 'A flatworm flame cell carries out:', opts: ['Photosynthesis', 'Excretion and water balance using a tuft of beating cilia', 'Muscle contraction', 'Nerve conduction'], a: 1, why: 'The flame cell\'s ciliary tuft flickers like a flame to drive filtered fluid down a tubule — a single-cell excretory and osmoregulatory unit, the protonephridium.' },
  { skill: 'micro', q: 'An aphid keeps Buchnera bacteria inside its mycetocytes to:', opts: ['Digest wood', 'Make the amino acids missing from its sugary sap diet', 'Produce light', 'Fight viruses'], a: 1, why: 'Aphids live on phloem sap that is rich in sugar but poor in amino acids; their Buchnera symbionts supply the essential amino acids, a partnership neither partner can now live without.' },
  { skill: 'plant', q: 'Zooxanthellae matter to coral reefs because they:', opts: ['Build the coral skeleton', 'Photosynthesise and feed the coral with sugar', 'Sting predators', 'Filter seawater'], a: 1, why: 'Zooxanthellae are algae living inside coral cells; they hand over most of the sugar they make. Heat stress breaks the partnership, the algae are expelled, and the coral bleaches.' },
  { skill: 'micro', q: 'A magnetotactic bacterium uses its chain of magnetosomes to:', opts: ['Store food', 'Align with Earth\'s magnetic field and swim to its preferred depth', 'Resist antibiotics', 'Make spores'], a: 1, why: 'The chain of magnetite crystals turns the cell into a compass needle, so it can swim straight down the magnetic field to the low-oxygen sediment it prefers instead of searching at random.' },
  { skill: 'plant', q: 'Kranz (bundle-sheath) cells give C4 plants an edge by:', opts: ['Storing water', 'Concentrating CO₂ around Rubisco to suppress photorespiration', 'Making flowers', 'Trapping insects'], a: 1, why: 'In C4 anatomy, mesophyll cells pump carbon into the gas-tight bundle-sheath cells and release CO₂ there, concentrating it around Rubisco so little energy is wasted on photorespiration — a big advantage in hot, bright conditions.' },
  { skill: 'pathology', q: 'Conn syndrome (primary hyperaldosteronism) classically causes:', opts: ['Low blood pressure and high potassium', 'High blood pressure and low potassium', 'Fever and rash', 'Jaundice'], a: 1, why: 'Excess aldosterone makes the kidney retain sodium (raising blood pressure) and waste potassium, so resistant hypertension with spontaneous hypokalaemia is the tell-tale pattern.' },
  { skill: 'pathology', q: 'Giant-cell (temporal) arteritis is an emergency mainly because it can cause:', opts: ['Kidney stones', 'Sudden permanent blindness', 'Diabetes', 'Deafness'], a: 1, why: 'Granulomatous inflammation can occlude the ophthalmic artery, so untreated giant-cell arteritis can cause irreversible blindness within days — hence immediate high-dose steroids.' },
];
