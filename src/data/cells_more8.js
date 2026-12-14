// CELL PACK 8 — more human somatic cells, a few striking vertebrates and invertebrates,
// grass/moss/lichen plant cells, a chytrid zoospore, three more bacteria/mycobacteria,
// and three classic virions. Every size/voltage/lifespan is literature-sourced.
// Sources: Alberts (MBoC 6e), Guyton & Hall, Robbins, Kandel, Taiz & Zeiger, Hickman,
// Ruppert (Invertebrate Zoology), BioNumbers, Phillips (Physical Biology of the Cell),
// Murray (Medical Microbiology), Noga (fish medicine).
import { V } from './values.js';
import { FAM, NUC, MOT } from './shapes.js';
import { mammal } from './cells_human.js';
import { plant, bacterium, eukMicrobe, virus } from './cells_other.js';

const beast = (id, d) => mammal(id, { group: 'mammal', ...d });
const herp = (id, d) => mammal(id, { group: 'reptile', ...d });
const fish = (id, d) => mammal(id, { group: 'fish', ...d });
const inv = (id, d) => mammal(id, { group: 'animal', cat: 'Invertebrate', ...d });

export const MORE_CELLS8 = [
  // =====================================================================================
  // ============================ HUMAN SPECIALISED SOMATIC =============================
  // =====================================================================================
  mammal('enterocyte', {
    name: 'Enterocyte (absorptive)', cat: 'Epithelial',
    size: V(25, 'µm', [20, 30], 'robbins', 'tall columnar, with a brush border'),
    style: { fam: FAM.COLUMN, variant: 1, cyto: [0.95, 0.88, 0.78], nuc: 0.16, nucShape: NUC.OVAL, nucOff: 0.6, nucCol: [0.4, 0.35, 0.6], gran: 0.3, granSize: 0.12, mito: 0.6 },
    organelles: ['dense microvillar brush border', 'basal nucleus', 'abundant mitochondria', 'transport proteins'],
    func: 'The workhorse of the gut lining: its apical surface is packed with microvilli that multiply the absorptive area, and it pulls sugars, amino acids and fats from the lumen into the blood. Renewed from crypt stem cells every few days.',
    fact: 'The brush border of one enterocyte holds thousands of microvilli; across the whole gut they turn a tube into a surface the size of a tennis court.',
    phys: { vmFixed: -50, lifespan: V(4, 'days', [3, 6], 'robbins') },
    behaviors: ['absorb'],
  }),
  mammal('osteocyte', {
    name: 'Osteocyte', cat: 'Connective & bone',
    size: V(15, 'µm', [10, 20], 'robbins', 'cell body in a lacuna'),
    style: { fam: FAM.STAR, variant: 1, cyto: [0.85, 0.82, 0.76], nuc: 0.28, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.2, mito: 0.35 },
    organelles: ['long dendritic processes in canaliculi', 'lacuna in mineralised bone', 'few organelles'],
    func: 'The most abundant bone cell and its mechanical sensor: trapped in the matrix it laid down as an osteoblast, it reaches neighbours through a web of tiny canals and signals osteoblasts and osteoclasts to add or remove bone where load demands.',
    fact: 'Bone is not inert — a network of osteocytes feels every step you take and tells the bone where to thicken, which is why astronauts lose bone in weightlessness.',
    phys: { vmFixed: -55, lifespan: V(9000, 'days', [3650, 9125], 'robbins'), },
    behaviors: ['mechanosense', 'support'],
  }),
  mammal('melanocyte', {
    name: 'Melanocyte (skin)', cat: 'Epithelial',
    size: V(40, 'µm', [20, 60], 'robbins', 'dendritic'),
    style: { fam: FAM.STAR, variant: 2, cyto: [0.55, 0.45, 0.4], nuc: 0.2, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.6, granSize: 0.22, granCol: [0.2, 0.15, 0.1], mito: 0.4 },
    organelles: ['melanosomes full of melanin', 'long dendrites to keratinocytes', 'tyrosinase'],
    func: 'Sits in the base of the epidermis and makes melanin, packaging the pigment into melanosomes it hands to surrounding keratinocytes. The pigment caps each keratinocyte nucleus like a parasol, shielding its DNA from ultraviolet light.',
    fact: 'Everyone has about the same number of melanocytes; skin colour comes from how much melanin they make and how it is packaged, not from how many cells there are.',
    phys: { vmFixed: -50, lifespan: V(1000, 'days', [365, 3650], 'robbins') },
    behaviors: ['secrete', 'pigment'],
  }),
  mammal('basalKeratinocyte', {
    name: 'Basal keratinocyte (stem)', cat: 'Epithelial',
    size: V(12, 'µm', [8, 18], 'robbins', 'cuboidal basal cell'),
    style: { fam: FAM.POLY, variant: 1, cyto: [0.92, 0.88, 0.82], nuc: 0.3, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.25, mito: 0.5 },
    organelles: ['keratin intermediate filaments', 'hemidesmosomes to the basement membrane', 'large nucleus'],
    func: 'The dividing cell at the floor of the epidermis. Each division sends one daughter upward to flatten, fill with keratin and die as a protective scale, while the other stays behind — so the skin surface is completely renewed about once a month.',
    fact: 'The outer skin you see is dead: these basal cells churn out keratinocytes that migrate up, die and flake off — you shed roughly a gram of skin cells a day.',
    phys: { vmFixed: -50, lifespan: V(30, 'days', [20, 45], 'robbins') },
    behaviors: ['divide'],
  }),
  mammal('bowmanCapsuleParietal', {
    name: 'Parietal epithelial cell (Bowman)', cat: 'Epithelial',
    size: V(12, 'µm', [8, 18], 'guyton', 'flat squamous'),
    style: { fam: FAM.DISC, variant: 1, cyto: [0.9, 0.9, 0.86], nuc: 0.2, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.15, mito: 0.3 },
    organelles: ['thin squamous cytoplasm', 'basement membrane', 'few organelles'],
    func: 'Lines the outer wall of the kidney\'s filtering capsule, forming the cup that catches the fluid squeezed out of the glomerulus and funnels it into the tubule. A reserve of these cells can replace lost podocytes.',
    fact: 'Every drop of urine starts as plasma filtered into the Bowman capsule these cells line — about 180 litres a day, nearly all of it reabsorbed downstream.',
    phys: { vmFixed: -45, lifespan: V(300, 'days', [100, 1000], 'guyton') },
    behaviors: ['filter', 'support'],
  }),
  mammal('spiralGanglionNeuron', {
    name: 'Spiral ganglion neuron', cat: 'Nervous',
    size: V(25, 'µm', [15, 35], 'kandel'),
    style: { fam: FAM.NEURON, variant: 1, cyto: [0.85, 0.82, 0.95], nuc: 0.26, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.3, mito: 0.55 },
    organelles: ['bipolar processes', 'Nissl bodies', 'myelinated axon to the brainstem'],
    func: 'Carries hearing from the ear to the brain: one end synapses on an inner hair cell, the other runs in the auditory nerve. Each neuron is tuned to a pitch by its place along the cochlea, and these cells are what a cochlear implant stimulates.',
    fact: 'A cochlear implant works by bypassing dead hair cells and firing these neurons directly — which is why it can restore hearing only while they survive.',
    phys: { vmFixed: -65, lifespan: null },
    behaviors: ['excitable', 'fire'],
  }),
  mammal('thymocyteDP', {
    name: 'Thymocyte (double-positive)', cat: 'Immune',
    size: V(9, 'µm', [7, 12], 'janeway'),
    style: { fam: FAM.ROUND, variant: 1, cyto: [0.8, 0.85, 0.95], nuc: 0.62, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.1, mito: 0.4 },
    organelles: ['large nucleus, thin cytoplasm', 'rearranging T-cell receptor genes', 'CD4 and CD8 both on the surface'],
    func: 'A developing T cell in the thymus, carrying both CD4 and CD8 while it is tested. It must bind self-MHC weakly (positive selection) but not strongly (negative selection); the vast majority fail one test or the other and die before leaving.',
    fact: 'Over 95% of developing T cells die in the thymus, weeded out for being useless or self-reactive — one of the largest planned cell deaths in the body.',
    phys: { vmFixed: -60, lifespan: V(4, 'days', [2, 7], 'janeway') },
    behaviors: ['select', 'divide'],
  }),
  mammal('vonEbnerGland', {
    name: "Von Ebner's gland cell", cat: 'Epithelial',
    size: V(15, 'µm', [10, 22], 'robbins', 'serous acinar cell'),
    style: { fam: FAM.POLY, variant: 1, cyto: [0.9, 0.9, 0.82], nuc: 0.22, nucShape: NUC.ROUND, nucOff: 0.4, nucCol: [0.4, 0.35, 0.6], gran: 0.55, granSize: 0.2, granCol: [0.9, 0.92, 0.85], mito: 0.5 },
    organelles: ['serous secretory granules', 'rough ER', 'ducts opening into the taste-bud trenches'],
    func: 'A tiny salivary gland at the back of the tongue that empties into the trenches around the taste buds. It washes spent tastants away so new flavours register, and secretes lipase and a protein that ferries fat molecules to the taste cells.',
    fact: "Von Ebner's glands are the tongue's rinse cycle: without their watery secretion flushing the taste-bud grooves, each mouthful's flavour would linger and blur the next.",
    phys: { vmFixed: -50, lifespan: V(60, 'days', [20, 180], 'robbins') },
    behaviors: ['secrete'],
  }),
  // =====================================================================================
  // =============================== OTHER VERTEBRATES ===================================
  // =====================================================================================
  fish('salmonOlfactory', {
    organism: 'Salmon (Salmo/Oncorhynchus)', name: 'Salmon olfactory neuron', cat: 'Vertebrate',
    size: V(12, 'µm', [8, 18], 'fishphys'),
    style: { fam: FAM.NEURON, variant: 1, cyto: [0.85, 0.85, 0.92], nuc: 0.24, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.25, mito: 0.5 },
    organelles: ['apical cilia bearing odorant receptors', 'axon to the olfactory bulb', 'Golgi'],
    func: 'The smell receptor behind salmon homing. Imprinted as a juvenile on the unique chemical signature of its natal stream, the adult detects those same odours at vanishing concentrations to navigate hundreds of kilometres back to spawn.',
    fact: 'A salmon can smell its way home to the exact stream it hatched in, years later, from a chemical memory laid down in these neurons as a fry.',
    phys: { vmFixed: -65, lifespan: V(60, 'days', [30, 120], 'fishphys'), temp: { opt: 12, max: 22, min: 2 } },
    behaviors: ['chemosense'],
  }),
  beast('pronghornFastFibre', {
    organism: 'Pronghorn (Antilocapra americana)', name: 'Pronghorn locomotor muscle fibre', cat: 'Vertebrate',
    size: V(60, 'µm', [40, 90], 'fishphys', 'oxidative fast fibre'),
    style: { fam: FAM.FIBER, variant: 1, cyto: [0.88, 0.58, 0.5], nuc: 0.12, nucShape: NUC.OVAL, nucOff: 0.7, nucCol: [0.4, 0.35, 0.6], gran: 0.35, mito: 0.9 },
    organelles: ['densely packed mitochondria', 'myoglobin-rich sarcoplasm', 'fast myosin with high oxidative capacity'],
    func: 'The leg-muscle cell of the fastest endurance runner on land. Crammed with mitochondria and fed by an outsized heart and lungs, it sustains an aerobic power several times higher per gram than other mammals, letting the pronghorn hold 60 km/h for miles.',
    fact: 'A pronghorn can outrun any predator alive and keep it up for kilometres — an adaptation to American cheetahs that went extinct, leaving it running from a ghost.',
    phys: { vmFixed: -85, lifespan: null, temp: { opt: 38, max: 42, min: 5 } },
    behaviors: ['contract'],
  }),
  fish('tunaHeaterCell', {
    organism: 'Bluefin tuna (Thunnus)', name: 'Cranial heater cell', cat: 'Vertebrate',
    size: V(60, 'µm', [40, 100], 'fishphys', 'modified muscle cell'),
    style: { fam: FAM.ROD, variant: 2, cyto: [0.85, 0.55, 0.5], nuc: 0.14, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.4, mito: 0.85 },
    organelles: ['sarcoplasmic reticulum packed with calcium pumps', 'dense mitochondria', 'little contractile apparatus'],
    func: 'A muscle cell that gave up moving to make heat. It cycles calcium futilely across its membranes, burning ATP purely to warm the blood going to the brain and eyes — keeping a warm-bodied predator sharp in cold deep water.',
    fact: 'Tuna and some sharks keep their eyes and brain warm with heater cells that do nothing but burn fuel for warmth, a rare case of warm-bloodedness in a fish.',
    phys: { vmFixed: -80, lifespan: null, temp: { opt: 25, max: 35, min: 5 } },
    behaviors: ['thermogenesis'],
  }),
  beast('woodpeckerSkullOsteocyte', {
    organism: 'Woodpecker (Picidae)', name: 'Woodpecker skull osteocyte', cat: 'Vertebrate',
    size: V(14, 'µm', [10, 20], 'hickman'),
    style: { fam: FAM.STAR, variant: 1, cyto: [0.86, 0.82, 0.74], nuc: 0.26, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.2, mito: 0.4 },
    organelles: ['dense dendritic network', 'spongy platelike trabeculae', 'lacuna'],
    func: 'Builds and maintains the shock-absorbing skull of a bird that hammers wood 20 times a second at decelerations that would concuss a person. The bone is laid down as a dense but springy plate that spreads and dissipates each impact.',
    fact: 'A woodpecker pecks with head decelerations over 1000 g without brain injury; its skull bone, shaped by these cells, is a natural crash helmet studied by engineers.',
    phys: { vmFixed: -55, lifespan: V(1000, 'days', [365, 3000], 'hickman'), temp: { opt: 40, max: 44, min: 5 } },
    behaviors: ['mechanosense', 'support'],
  }),
  // =====================================================================================
  // ================================ INVERTEBRATES =====================================
  // =====================================================================================
  inv('octopusSuckerReceptor', {
    organism: 'Octopus', name: 'Sucker chemotactile cell', cat: 'Invertebrate',
    size: V(20, 'µm', [12, 35], 'rupp'),
    style: { fam: FAM.HAIRCELL, variant: 1, cyto: [0.88, 0.8, 0.85], nuc: 0.2, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.3, mito: 0.5 },
    organelles: ['surface chemoreceptors', 'mechanoreceptor endings', 'afferent to the arm nerve cord'],
    func: 'A receptor in an octopus sucker that lets the animal "taste by touch." It carries receptors for insoluble molecules on surfaces, so the arm — guided by its own local nervous system — can identify prey by contact without seeing it.',
    fact: 'An octopus arm can taste what it touches: these sucker cells sense surface chemicals, and most of the decision is made by the arm itself, not the brain.',
    phys: { vmFixed: -60, lifespan: V(90, 'days', [30, 300], 'rupp'), temp: { opt: 18, max: 26, min: 4 } },
    behaviors: ['chemosense', 'mechanosense'],
  }),
  inv('teratocyte', {
    organism: 'Parasitoid wasp (Braconidae)', name: 'Teratocyte', cat: 'Invertebrate',
    size: V(100, 'µm', [50, 200], 'rupp', 'giant polyploid cell'),
    style: { fam: FAM.ROUND, variant: 1, cyto: [0.85, 0.85, 0.7], nuc: 0.34, nucShape: NUC.ROUND, nucCol: [0.5, 0.4, 0.55], gran: 0.5, granCol: [0.85, 0.8, 0.5], mito: 0.55 },
    organelles: ['single huge polyploid nucleus', 'secretory machinery', 'no division'],
    func: 'Released from the membrane around a parasitoid wasp egg inside a host caterpillar. These giant cells never divide but swell and secrete proteins that suppress the host\'s immunity and stunt its growth, farming it alive for the wasp larva.',
    fact: 'A parasitoid wasp hijacks its caterpillar host with teratocytes — giant cells that pump out chemicals to keep the victim alive but defenceless while the larva feeds.',
    phys: { vmFixed: -50, lifespan: V(15, 'days', [5, 30], 'rupp'), temp: { opt: 25, max: 33, min: 10 } },
    behaviors: ['secrete'],
  }),
  inv('nematocyteStenotele', {
    organism: 'Hydra / jellyfish (Cnidaria)', name: 'Stenotele nematocyte', cat: 'Invertebrate',
    size: V(20, 'µm', [10, 40], 'rupp'),
    style: { fam: FAM.CNIDO, variant: 1, cyto: [0.8, 0.9, 0.9], nuc: 0.18, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.55, granCol: [0.7, 0.9, 0.95], mito: 0.45 },
    organelles: ['pressurised capsule (cnidocyst)', 'coiled barbed thread', 'trigger (cnidocil)'],
    func: 'The largest stinging cell of a cnidarian. Its capsule holds a coiled, barbed thread under enormous osmotic pressure; a touch to its trigger fires the thread in under a millisecond, one of the fastest movements in all of biology, impaling prey and injecting venom.',
    fact: 'A nematocyte fires its harpoon with an acceleration of over a million g in a few microseconds — the fastest cellular process known.',
    phys: { vmFixed: -55, lifespan: V(10, 'days', [3, 30], 'rupp'), temp: { opt: 20, max: 30, min: 4 } },
    behaviors: ['discharge'],
  }),
  inv('mayflyGill', {
    organism: 'Mayfly nymph (Ephemeroptera)', name: 'Tracheal gill cell', cat: 'Invertebrate',
    size: V(30, 'µm', [15, 60], 'rupp'),
    style: { fam: FAM.DISC, variant: 1, cyto: [0.8, 0.9, 0.85], alpha: 0.85, nuc: 0.2, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.25, mito: 0.6 },
    organelles: ['thin cuticle over fine tracheoles', 'flattened gill lamella', 'many mitochondria'],
    func: 'Forms the leaf-like gills along a mayfly nymph\'s abdomen. Gas-filled tracheoles run right up to the thin surface, so oxygen diffuses from the stream straight into the insect\'s air tubes — breathing water with an air-based respiratory system.',
    fact: 'A mayfly nymph breathes underwater through plate gills that beat to pull a current — and then the adult that emerges may not eat or live more than a day.',
    phys: { vmFixed: -50, lifespan: V(120, 'days', [30, 365], 'rupp'), temp: { opt: 15, max: 25, min: 2 } },
    behaviors: ['respire'],
  }),
  // =====================================================================================
  // =================================== PLANT ==========================================
  // =====================================================================================
  plant('dumbbellGuardCell', {
    organism: 'Grass (Poaceae)', name: 'Dumbbell guard cell', cat: 'Plant',
    size: V(40, 'µm', [25, 70], 'taiz', 'dumbbell-shaped'),
    style: { fam: FAM.GUARD, variant: 1, cyto: [0.6, 0.85, 0.5], nuc: 0.2, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.3, chl: 0.5, wall: 1 },
    organelles: ['bulbous ends with thin walls', 'thick rigid central bar', 'chloroplasts', 'subsidiary cells alongside'],
    func: 'The grass version of a stomatal guard cell. Shaped like a dumbbell, it swells only at its bulbous ends when turgid, flinging the rigid middle apart to open the pore — a faster, more efficient design that helps grasses manage water tightly.',
    fact: 'Grasses open and close their pores faster than broadleaf plants thanks to this dumbbell design — part of why grasses dominate dry and grazed landscapes.',
    phys: { vmFixed: -150, lifespan: V(40, 'days', [15, 120], 'taiz') },
    behaviors: ['osmoregulate', 'gasExchange'],
  }),
  plant('phloemParenchyma', {
    organism: 'Flowering plant (angiosperm)', name: 'Phloem parenchyma', cat: 'Plant',
    size: V(30, 'µm', [20, 60], 'taiz'),
    style: { fam: FAM.PLANT, cyto: [0.75, 0.9, 0.62], nuc: 0.22, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.35, mito: 0.5, wall: 1 },
    organelles: ['storage plastids', 'dense cytoplasm', 'plasmodesmata to sieve tubes'],
    func: 'Living packing cells among the phloem that store starch, oils and resins and help load and unload sugar from the transport stream. A general-purpose reserve and support tissue threaded through the plant\'s food-conducting pipes.',
    fact: 'The phloem is not just pipes: parenchyma cells beside the sieve tubes act as the plant\'s pantry, stashing surplus sugar as starch for lean times.',
    phys: { vmFixed: -140, lifespan: V(365, 'days', [60, 1825], 'taiz') },
    behaviors: ['store', 'load'],
  }),
  plant('sphagnumHyaline', {
    organism: 'Peat moss (Sphagnum)', name: 'Hyaline water-storage cell', cat: 'Plant',
    size: V(150, 'µm', [80, 300], 'taiz', 'large dead cell'),
    style: { fam: FAM.PLANT, cyto: [0.85, 0.9, 0.82], alpha: 0.6, nuc: 0.0, gran: 0.1, wall: 1 },
    organelles: ['large empty lumen', 'spiral wall thickenings', 'pores to the outside', 'no cytoplasm at maturity'],
    func: 'The dead, empty cells that make peat moss a sponge. Open pores let them fill with water and hold many times the moss\'s dry weight, keeping the bog wet and acidic — conditions that preserve organic matter and lock away vast amounts of carbon.',
    fact: 'Peat bogs store more carbon than all the world\'s forests, held in water by these empty moss cells — which also preserved "bog bodies" for thousands of years.',
    phys: { vmFixed: 0, lifespan: null },
    behaviors: ['absorb', 'store'],
  }),
  plant('lichenPhotobiont', {
    organism: 'Lichen (green alga Trebouxia)', name: 'Lichen photobiont', cat: 'Algae',
    size: V(10, 'µm', [5, 20], 'taiz'),
    style: { fam: FAM.ROUND, variant: 1, cyto: [0.5, 0.8, 0.45], nuc: 0.24, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.3, chl: 0.7, wall: 1 },
    organelles: ['single cup-shaped chloroplast', 'cell wall', 'pyrenoid'],
    func: 'The algal partner of a lichen. Wrapped in fungal threads that shelter it and gather minerals, it photosynthesises for both, handing sugar to the fungus. Together they survive bare rock, deserts and the Antarctic where neither could live alone.',
    fact: 'A lichen is not one organism but a farm: the fungus houses these algae and lives off the sugar they make — a partnership that can survive outer space.',
    phys: { wall: true, lifespan: null, temp: { opt: 15, max: 35, min: -20 } },
    behaviors: ['photosynthesize', 'symbiose'],
  }),
  // =====================================================================================
  // =============================== FUNGI & PROTISTS ===================================
  // =====================================================================================
  eukMicrobe('chytridZoospore', {
    kingdomName: 'fungus', organism: 'Chytrid fungus (Batrachochytrium)', name: 'Chytrid zoospore', cat: 'Fungus',
    size: V(4, 'µm', [3, 6], 'murray', 'flagellated spore'),
    style: { fam: FAM.ROUND, variant: 1, cyto: [0.8, 0.85, 0.7], nuc: 0.3, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], mot: MOT.FLAGELLUM, flagella: 1, gran: 0.3, mito: 0.4, wall: 0 },
    organelles: ['single posterior flagellum', 'no cell wall while swimming', 'lipid reserve'],
    func: 'The swimming spore of a chytrid — the one fungal group that keeps a flagellum. It propels itself through water to find amphibian skin, where it encysts and grows. The chytrid that causes it has driven amphibian declines worldwide.',
    fact: 'Chytrids are the only fungi that still swim, a relic of their aquatic ancestry; one chytrid\'s spores have pushed hundreds of frog species toward extinction.',
    phys: { wall: false, speed: V(20, 'µm/s', [5, 50], 'phillips'), lifespan: null, temp: { opt: 22, max: 28, min: 4 } },
    behaviors: ['swim', 'encyst'],
  }),
  // =====================================================================================
  // ============================= BACTERIA & ARCHAEA ===================================
  // =====================================================================================
  bacterium('clostridiumPerfringens', {
    organism: 'Clostridium perfringens', name: 'Gas-gangrene clostridium', cat: 'Bacteria',
    size: V(4, 'µm', [3, 8], 'murray', 'large boxcar rod'),
    style: { fam: FAM.ROD, variant: 1, cyto: [0.7, 0.65, 0.55], nuc: 0, gran: 0.4, granCol: [0.6, 0.55, 0.4], wall: 1 },
    organelles: ['thick Gram-positive wall', 'alpha-toxin (a phospholipase)', 'subterminal spore'],
    func: 'A fast-growing anaerobe that causes gas gangrene and food poisoning. In dead, oxygen-poor tissue it divides explosively — one of the shortest doubling times known — and its toxins dissolve cell membranes, producing gas and rapid tissue death.',
    fact: 'Clostridium perfringens can double in under ten minutes in damaged tissue, so gas gangrene spreads visibly by the hour and is a true surgical emergency.',
    phys: { anaerobic: 1, speed: V(0, 'µm/s', null, 'sim'), growth: { doubling: 10, Ks: 0.05, Tmin: 12, Topt: 43, Tmax: 50, pHopt: 7, pHwidth: 2 }, pHrange: [5.5, 8.5], temp: { opt: 43, max: 50, min: 12 } },
    behaviors: ['grow', 'sporulate'],
  }),
  bacterium('mycobacteriumAbscessus', {
    organism: 'Mycobacterium abscessus', name: 'Rapid-growing mycobacterium', cat: 'Bacteria',
    size: V(3, 'µm', [1.5, 5], 'murray', 'acid-fast rod'),
    style: { fam: FAM.ROD, variant: 1, cyto: [0.85, 0.8, 0.55], nuc: 0, gran: 0.35, wall: 1 },
    organelles: ['waxy mycolic-acid wall', 'efflux pumps', 'biofilm matrix'],
    func: 'A non-tuberculous mycobacterium from soil and water that infects the lungs, especially in cystic fibrosis, and surgical wounds. Famously drug-resistant thanks to its waxy wall and a battery of enzymes, it is one of the hardest infections to cure.',
    fact: 'Nicknamed an "incurable nightmare," M. abscessus shrugs off most antibiotics behind its waxy coat — treatment can mean a year of multiple drugs.',
    phys: { anaerobic: 0.1, speed: V(0, 'µm/s', null, 'sim'), growth: { doubling: 240, Ks: 0.06, Tmin: 20, Topt: 32, Tmax: 42, pHopt: 7, pHwidth: 1.8 }, pHrange: [6, 8], temp: { opt: 32, max: 42, min: 20 } },
    behaviors: ['grow', 'biofilm'],
  }),
  bacterium('thermotoga', {
    organism: 'Thermotoga maritima', name: 'Hyperthermophile (Thermotoga)', cat: 'Bacteria',
    size: V(3, 'µm', [1.5, 5], 'bionumbers', 'rod in a loose sheath'),
    style: { fam: FAM.ROD, variant: 1, cyto: [0.85, 0.6, 0.45], nuc: 0, gran: 0.3, mot: MOT.NONE, wall: 1 },
    organelles: ['balloon-like outer sheath (the "toga")', 'heat-stable enzymes', 'hydrogenase'],
    func: 'A bacterium from hot marine vents that grows best at 80 °C, wrapped in a loose sheath that gives it its name. It ferments sugars to hydrogen and has swapped many genes with archaea — a clue to the deep roots of the tree of life.',
    fact: 'Thermotoga thrives near boiling and shares a surprising number of genes with archaea, evidence of ancient gene swapping between the domains of life.',
    phys: { anaerobic: 1, speed: V(0, 'µm/s', null, 'sim'), growth: { doubling: 75, Ks: 0.05, Tmin: 55, Topt: 80, Tmax: 90, pHopt: 6.5, pHwidth: 2 }, pHrange: [5.5, 9], temp: { opt: 80, max: 90, min: 55 } },
    behaviors: ['grow', 'ferment'],
  }),
  // =====================================================================================
  // =================================== VIRUSES ========================================
  // =====================================================================================
  virus('measlesVirion', {
    organism: 'Measles virus (Morbillivirus)', name: 'Measles virion', cat: 'Virus',
    size: V(0.2, 'µm', [0.1, 0.3], 'murray', 'pleomorphic enveloped'),
    style: { fam: FAM.VIRUS, variant: 1, cyto: [0.65, 0.5, 0.6], spikes: 1, gran: 0.3 },
    organelles: ['envelope with H and F spikes', 'helical nucleocapsid', 'negative-sense RNA'],
    func: 'One of the most contagious viruses known. Its H protein binds receptors on immune cells, F fuses the membranes, and it spreads through the airway and lymphoid tissue. It erases immune memory for months, leaving survivors prone to other infections.',
    fact: 'Measles is so infectious that one case can infect 12–18 unvaccinated contacts, and it causes "immune amnesia" — wiping out antibody memory to past infections.',
    phys: { halfLife: 8, infect: { host: ['alveolarMacrophage', 'respiratoryGoblet'] } },
    targets: ['H', 'F'], behaviors: ['infect'],
  }),
  virus('dengueVirion', {
    organism: 'Dengue virus (Flavivirus)', name: 'Dengue virion', cat: 'Virus',
    size: V(0.05, 'µm', [0.04, 0.06], 'murray', '~50 nm enveloped'),
    style: { fam: FAM.VIRUS, variant: 0, cyto: [0.6, 0.6, 0.45], spikes: 1, gran: 0.3 },
    organelles: ['smooth icosahedral envelope with E glycoprotein', 'positive-sense RNA', 'capsid'],
    func: 'A mosquito-borne flavivirus that infects skin dendritic cells and spreads to the blood, causing dengue fever. A second infection with a different serotype can be worse: pre-existing antibodies help the virus into cells, driving severe dengue.',
    fact: 'Dengue is dangerous the second time: antibodies from a first strain can actually usher a second strain into cells — "antibody-dependent enhancement."',
    phys: { halfLife: 12, infect: { host: ['langerhansSkin', 'monocyteNonclassical'] } },
    targets: ['E', 'NS5'], behaviors: ['infect'],
  }),
  virus('yellowFeverVirion', {
    organism: 'Yellow fever virus (Flavivirus)', name: 'Yellow fever virion', cat: 'Virus',
    size: V(0.045, 'µm', [0.038, 0.055], 'murray', '~45 nm enveloped'),
    style: { fam: FAM.VIRUS, variant: 0, cyto: [0.75, 0.65, 0.4], spikes: 1, gran: 0.3 },
    organelles: ['envelope with E glycoprotein', 'positive-sense RNA', 'icosahedral capsid'],
    func: 'A mosquito-borne flavivirus that targets the liver, where its killing of hepatocytes causes the jaundice that names it. It can progress to haemorrhage and shock. A single dose of the live 17D vaccine gives lifelong protection.',
    fact: 'Proving yellow fever was mosquito-borne cost volunteers their lives in 1900; the vaccine made from it, strain 17D, is one of the safest and most effective ever made.',
    phys: { halfLife: 12, infect: { host: ['ratHepatocyte', 'kupfferCell'] } },
    targets: ['E', 'NS3'], behaviors: ['infect'],
  }),
];
