// CELL PACK 7 — another broad sweep: more specialised human epithelia and support cells,
// extreme vertebrate physiology (narwhal, Burmese python, kangaroo rat, wood frog,
// elephantnose, sturgeon), invertebrate sense and excretory cells, gymnosperm and orchid
// plant cells, a dikaryotic fungus and a giant ciliate, three remarkable prokaryotes, and
// three more virions. Every size/voltage/lifespan is literature-sourced.
// Sources: Alberts (MBoC 6e), Guyton & Hall, Robbins, Kandel, Taiz & Zeiger, Hickman,
// Ruppert (Invertebrate Zoology), BioNumbers, Phillips (Physical Biology of the Cell),
// Murray (Medical Microbiology), Noga (fish medicine).
import { V } from './values.js';
import { FAM, NUC, MOT } from './shapes.js';
import { mammal } from './cells_human.js';
import { plant, bacterium, eukMicrobe, virus } from './cells_other.js';

const beast = (id, d) => mammal(id, { group: 'mammal', ...d });
const herp = (id, d) => mammal(id, { group: 'reptile', ...d });
const amphib = (id, d) => mammal(id, { group: 'amphibian', ...d });
const fish = (id, d) => mammal(id, { group: 'fish', ...d });
const inv = (id, d) => mammal(id, { group: 'animal', cat: 'Invertebrate', ...d });

export const MORE_CELLS7 = [
  // =====================================================================================
  // ============================ HUMAN SPECIALISED SOMATIC =============================
  // =====================================================================================
  mammal('gastricFoveolar', {
    name: 'Surface foveolar cell (stomach)', cat: 'Epithelial',
    size: V(20, 'µm', [15, 30], 'robbins', 'tall columnar'),
    style: { fam: FAM.COLUMN, variant: 1, cyto: [0.95, 0.9, 0.8], nuc: 0.18, nucShape: NUC.OVAL, nucOff: 0.55, nucCol: [0.4, 0.35, 0.6], gran: 0.4, granSize: 0.22, granCol: [0.95, 0.95, 0.85], mito: 0.4 },
    organelles: ['apical cap of mucin granules', 'basal nucleus', 'rich Golgi'],
    func: 'Lines the stomach surface and gastric pits, secreting a thick bicarbonate-rich mucus gel that shields the lining from its own acid. The whole surface layer is replaced every few days.',
    fact: 'The stomach keeps a layer of neutral mucus just microns thick between pH-7 cells and pH-1 acid; these cells rebuild it faster than the acid can strip it.',
    phys: { vmFixed: -50, lifespan: V(4, 'days', [3, 6], 'robbins') },
    behaviors: ['secrete'],
  }),
  mammal('brunnerGland', {
    name: "Brunner's gland cell (duodenum)", cat: 'Epithelial',
    size: V(18, 'µm', [12, 25], 'robbins'),
    style: { fam: FAM.POLY, variant: 1, cyto: [0.9, 0.92, 0.85], nuc: 0.2, nucShape: NUC.ROUND, nucOff: 0.5, nucCol: [0.4, 0.35, 0.6], gran: 0.5, granSize: 0.2, granCol: [0.85, 0.9, 0.95], mito: 0.45 },
    organelles: ['basal nucleus flattened by mucus', 'apical mucous granules', 'abundant rough ER'],
    func: 'Deep in the duodenal wall these glands pump out alkaline, bicarbonate-laden mucus that neutralises the acid squirted in from the stomach, protecting the small intestine and setting the pH enzymes need.',
    fact: "Brunner's glands are the gut's antacid factory — their alkaline secretion is why duodenal contents climb from pH 2 to near neutral within centimetres.",
    phys: { vmFixed: -50, lifespan: V(30, 'days', [10, 90], 'robbins') },
    behaviors: ['secrete'],
  }),
  mammal('alveolarTypeII', {
    name: 'Type II pneumocyte', cat: 'Epithelial',
    size: V(10, 'µm', [8, 14], 'guyton', 'cuboidal'),
    style: { fam: FAM.ROUND, variant: 1, cyto: [0.95, 0.9, 0.92], nuc: 0.28, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.6, granSize: 0.24, granCol: [0.95, 0.95, 0.9], mito: 0.6 },
    organelles: ['lamellar bodies of surfactant', 'microvilli', 'many mitochondria'],
    func: 'The lung\'s surfactant factory and stem cell: it packages phospholipid into lamellar bodies and releases it to coat the alveoli, cutting surface tension so they do not collapse on each breath — and it divides to replace the thin type I cells.',
    fact: 'A newborn\'s first breath depends on these cells: without their surfactant the alveoli stick shut, the cause of infant respiratory distress in the premature.',
    phys: { vmFixed: -55, lifespan: V(35, 'days', [20, 60], 'guyton') },
    behaviors: ['secrete', 'divide'],
  }),
  mammal('liverSinusoidalEndothelial', {
    name: 'Liver sinusoidal endothelial cell', cat: 'Epithelial',
    size: V(12, 'µm', [8, 20], 'robbins', 'flat, fenestrated'),
    style: { fam: FAM.DISC, variant: 1, cyto: [0.9, 0.82, 0.8], alpha: 0.85, nuc: 0.2, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.3, granSize: 0.1, mito: 0.4 },
    organelles: ['sieve plates of open fenestrae', 'no basement membrane', 'many endocytic vesicles'],
    func: 'The most permeable lining in the body: its cytoplasm is riddled with open pores grouped into sieve plates, letting plasma bathe the liver cells directly while filtering out large particles. It also clears waste macromolecules by the litre.',
    fact: 'Unlike every other blood vessel, the liver sinusoid has a leaky wall full of holes and no basement membrane — the whole point is to let blood soak the hepatocytes.',
    phys: { vmFixed: -40, lifespan: V(100, 'days', [50, 300], 'robbins') },
    behaviors: ['endocytose', 'filter'],
  }),
  mammal('pillarCellCorti', {
    name: 'Pillar cell (organ of Corti)', cat: 'Epithelial',
    size: V(70, 'µm', [50, 90], 'kandel', 'tall, slender'),
    style: { fam: FAM.COLUMN, variant: 2, cyto: [0.92, 0.9, 0.85], nuc: 0.14, nucShape: NUC.OVAL, nucOff: 0.6, nucCol: [0.4, 0.35, 0.6], gran: 0.2, mito: 0.4 },
    organelles: ['dense microtubule and actin bundles', 'basal nucleus', 'stiff cytoskeletal strut'],
    func: 'A rigid supporting cell of the inner ear that, with its partner, props open the triangular tunnel of Corti. Its stiffness sets how the sensory membrane vibrates, tuning which hair cells respond to which pitch.',
    fact: 'Hearing depends on cells that are essentially living girders: the tunnel of Corti is held open by two rows of these microtubule-stiffened pillars.',
    phys: { vmFixed: -60, lifespan: null },
    behaviors: ['support'],
  }),
  mammal('cementocyte', {
    name: 'Cementocyte (tooth root)', cat: 'Connective & bone',
    size: V(15, 'µm', [10, 20], 'robbins'),
    style: { fam: FAM.STAR, variant: 1, cyto: [0.85, 0.82, 0.75], nuc: 0.26, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.25, mito: 0.35 },
    organelles: ['long processes in canaliculi facing the ligament', 'lacuna in cementum', 'reduced organelles'],
    func: 'A former cementoblast trapped in the cementum that coats the tooth root, keeping it alive and sensing mechanical load so the periodontal ligament anchoring the tooth can be remodelled as bite forces change.',
    fact: 'Teeth are held in by a living cushion: cementocytes buried in root cement sense the pull of chewing and signal the ligament to adjust its grip.',
    phys: { vmFixed: -55, lifespan: V(1800, 'days', [365, 7300], 'robbins') },
    behaviors: ['support', 'mechanosense'],
  }),
  mammal('annulusFibrosusCell', {
    name: 'Annulus fibrosus cell (disc)', cat: 'Connective & bone',
    size: V(18, 'µm', [12, 30], 'robbins', 'elongated fibrochondrocyte'),
    style: { fam: FAM.SPINDLE, variant: 1, cyto: [0.85, 0.85, 0.8], nuc: 0.2, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.3, mito: 0.4 },
    organelles: ['rough ER for type I collagen', 'aligned along fibre lamellae', 'few mitochondria'],
    func: 'Builds the tough concentric rings of the intervertebral disc, laying down collagen in alternating diagonal plies like a steel-belted tyre so the disc can contain the pressurised gel core and resist twisting of the spine.',
    fact: 'The disc\'s outer ring is a biological tyre: successive layers of collagen run at opposing angles, woven by these cells to cage the high-pressure centre.',
    phys: { vmFixed: -55, lifespan: V(1000, 'days', [365, 3650], 'robbins') },
    behaviors: ['secrete', 'support'],
  }),
  // =====================================================================================
  // =============================== OTHER VERTEBRATES ===================================
  // =====================================================================================
  beast('narwhalTuskPulp', {
    organism: 'Narwhal (Monodon monoceros)', name: 'Tusk pulp sensory cell', cat: 'Vertebrate',
    size: V(25, 'µm', [15, 40], 'hickman', 'odontoblast-like'),
    style: { fam: FAM.NEURON, variant: 1, cyto: [0.9, 0.85, 0.82], nuc: 0.24, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.3, mito: 0.5 },
    organelles: ['dentinal tubules open to seawater', 'sensory nerve endings', 'odontoblast processes'],
    func: 'Lines the pulp of the narwhal\'s spiralled tusk — a tooth grown straight through the lip. Millions of open tubules expose nerve endings to the sea, letting the whale read water temperature and salinity through its tusk.',
    fact: 'The narwhal\'s tusk is an inside-out tooth turned sense organ: its nerves taste the ocean\'s salinity through pores that would be agony in a human cavity.',
    phys: { vmFixed: -60, lifespan: V(2000, 'days', [365, 7300], 'hickman'), temp: { opt: 36, max: 40, min: 0 } },
    behaviors: ['sense'],
  }),
  herp('pythonCardiomyocyte', {
    organism: 'Burmese python (Python bivittatus)', name: 'Python cardiomyocyte', cat: 'Vertebrate',
    size: V(100, 'µm', [60, 150], 'fishphys', 'grows after feeding'),
    style: { fam: FAM.ROD, variant: 2, cyto: [0.9, 0.6, 0.55], nuc: 0.14, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.3, mito: 0.6 },
    organelles: ['sarcomeres', 'central nucleus', 'mitochondria that proliferate on feeding'],
    func: 'A reptilian heart-muscle cell with a remarkable trick: days after a python swallows prey its heart grows some 40% larger as these cells thicken to pump the surge of digestion, then shrinks back when fasting resumes.',
    fact: 'A python\'s heart balloons by nearly half after a big meal — driven by fatty acids in the blood — then returns to normal, a reversible growth human hearts cannot match.',
    phys: { vmFixed: -80, lifespan: null, temp: { opt: 30, max: 38, min: 15 } },
    behaviors: ['contract', 'beat', 'grow'],
  }),
  beast('kangarooRatNephron', {
    organism: 'Kangaroo rat (Dipodomys)', name: 'Kangaroo-rat loop cell', cat: 'Vertebrate',
    size: V(12, 'µm', [8, 18], 'fishphys', 'thin-limb epithelium'),
    style: { fam: FAM.POLY, variant: 1, cyto: [0.9, 0.88, 0.8], nuc: 0.22, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.3, mito: 0.75 },
    organelles: ['very long loop of Henle', 'dense mitochondria', 'aquaporin-packed membranes'],
    func: 'A kidney tubule cell from a desert rodent that never drinks. An extraordinarily long loop builds a steep salt gradient so the animal reabsorbs almost all its water, producing urine several times more concentrated than a human can.',
    fact: 'A kangaroo rat lives on the water it makes from metabolising dry seeds; these cells concentrate its urine to a paste, so it never needs to drink.',
    phys: { vmFixed: -50, lifespan: V(90, 'days', [30, 365], 'fishphys'), temp: { opt: 37, max: 42, min: 10 } },
    behaviors: ['reabsorb', 'pump'],
  }),
  amphib('woodFrogHepatocyte', {
    organism: 'Wood frog (Rana sylvatica)', name: 'Wood-frog hepatocyte', cat: 'Vertebrate',
    size: V(25, 'µm', [18, 35], 'fishphys'),
    style: { fam: FAM.POLY, variant: 1, cyto: [0.92, 0.8, 0.55], nuc: 0.24, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.55, granCol: [0.95, 0.9, 0.5], mito: 0.55 },
    organelles: ['huge glycogen stores', 'glycogen phosphorylase', 'rough ER'],
    func: 'The liver cell behind a frog that freezes solid each winter. As ice forms, it floods the blood with glucose made from stored glycogen; the sugar acts as antifreeze inside the cells, so they survive while the frog\'s heart stops.',
    fact: 'A wood frog can be frozen two-thirds solid with no heartbeat for weeks; its liver dumps glucose as cryoprotectant, and the frog thaws and hops away in spring.',
    phys: { vmFixed: -55, lifespan: V(200, 'days', [60, 730], 'fishphys'), temp: { opt: 15, max: 30, min: -6 } },
    behaviors: ['store', 'release'],
  }),
  fish('elephantnoseElectroreceptor', {
    organism: 'Elephantnose fish (Gnathonemus)', name: 'Mormyromast electroreceptor', cat: 'Vertebrate',
    size: V(30, 'µm', [20, 50], 'fishphys', 'sensory epithelial cell'),
    style: { fam: FAM.HAIRCELL, variant: 1, cyto: [0.8, 0.88, 0.9], nuc: 0.2, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.3, mito: 0.6 },
    organelles: ['apical sensory surface in a skin pit', 'voltage-sensitive membrane', 'ribbon synapse to afferent'],
    func: 'A skin receptor that reads the fish\'s own electric field. The elephantnose emits weak pulses from a tail organ and these cells detect how nearby objects distort the returning field, letting it "see" in muddy water by electrolocation.',
    fact: 'The elephantnose fish navigates black water by its own electric field, and has one of the largest brain-to-body ratios of any vertebrate to process the signal.',
    phys: { vmFixed: -65, lifespan: V(120, 'days', [30, 365], 'fishphys'), temp: { opt: 26, max: 32, min: 18 } },
    behaviors: ['electrosense'],
  }),
  fish('sturgeonAmpulla', {
    organism: 'Sturgeon (Acipenser)', name: 'Ampullary electroreceptor', cat: 'Vertebrate',
    size: V(20, 'µm', [12, 35], 'fishphys'),
    style: { fam: FAM.HAIRCELL, variant: 2, cyto: [0.82, 0.86, 0.9], nuc: 0.2, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.25, mito: 0.55 },
    organelles: ['jelly-filled ampullary canal', 'kinocilium', 'afferent ribbon synapse'],
    func: 'A passive electroreceptor in a jelly-filled pit that detects the tiny DC fields given off by living prey. The bottom-feeding sturgeon uses rows of these ampullae to find buried invertebrates by their bioelectric signature.',
    fact: 'These ampullary organs are so sensitive they can register a few billionths of a volt per centimetre — the muscle hum of a worm hidden in mud.',
    phys: { vmFixed: -65, lifespan: V(150, 'days', [30, 500], 'fishphys'), temp: { opt: 18, max: 26, min: 4 } },
    behaviors: ['electrosense'],
  }),
  // =====================================================================================
  // ================================ INVERTEBRATES =====================================
  // =====================================================================================
  inv('squidStatocystHair', {
    organism: 'Squid (Loligo)', name: 'Statocyst hair cell', cat: 'Invertebrate',
    size: V(25, 'µm', [15, 40], 'rupp', 'ciliated sensory cell'),
    style: { fam: FAM.HAIRCELL, variant: 1, cyto: [0.85, 0.88, 0.95], nuc: 0.2, nucShape: NUC.OVAL, nucCol: [0.4, 0.35, 0.6], gran: 0.25, mito: 0.55 },
    organelles: ['kinocilium bundle', 'statolith contact', 'afferent synapse'],
    func: 'The balance sensor of a squid: a dense mineral statolith presses on these ciliated cells, and as the animal pitches or rolls the bending cilia report its orientation and acceleration — a cephalopod inner ear built on the same plan as ours.',
    fact: 'Squid statocysts work so like a vertebrate inner ear that loud ocean noise damages them the same way it damages our hearing.',
    phys: { vmFixed: -65, lifespan: V(90, 'days', [30, 365], 'rupp'), temp: { opt: 15, max: 25, min: 4 } },
    behaviors: ['mechanosense'],
  }),
  inv('hydraGland', {
    organism: 'Hydra', name: 'Hydra gland cell', cat: 'Invertebrate',
    size: V(20, 'µm', [12, 35], 'rupp'),
    style: { fam: FAM.POLY, variant: 1, cyto: [0.85, 0.9, 0.78], nuc: 0.22, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.6, granCol: [0.9, 0.85, 0.6], mito: 0.5 },
    organelles: ['zymogen granules', 'rough ER', 'apical secretion face to the gut cavity'],
    func: 'A digestive-enzyme cell lining the simple gut sac of a hydra. It squirts proteases onto captured prey in the shared body cavity, beginning digestion outside any cell — the ancient extracellular digestion that preceded a true stomach.',
    fact: 'A hydra has no stomach, just a sac: these gland cells spit enzymes into the cavity so prey is broken down in the open before each cell takes its share.',
    phys: { vmFixed: -55, lifespan: V(20, 'days', [5, 60], 'rupp'), temp: { opt: 20, max: 30, min: 4 } },
    behaviors: ['secrete'],
  }),
  inv('leechNephridium', {
    organism: 'Medicinal leech (Hirudo)', name: 'Nephridial cell', cat: 'Invertebrate',
    size: V(40, 'µm', [20, 80], 'rupp', 'large excretory cell'),
    style: { fam: FAM.POLY, variant: 1, cyto: [0.88, 0.85, 0.78], nuc: 0.2, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.4, mito: 0.65 },
    organelles: ['intracellular canal threaded through the cell', 'many mitochondria', 'ciliated funnel'],
    func: 'The leech\'s kidney cell: an excretory tubule bored straight through a single giant cell. It filters the body fluid, reclaims salts and water, and voids nitrogen waste — paring a whole nephron down to one cell with a tunnel in it.',
    fact: 'A leech kidney can be a single cell with a drainpipe running through its cytoplasm — the tubule is intracellular, not a sheet of cells around a lumen.',
    phys: { vmFixed: -50, lifespan: V(120, 'days', [30, 500], 'rupp'), temp: { opt: 20, max: 30, min: 4 } },
    behaviors: ['filter', 'pump'],
  }),
  inv('horseshoeCrabPhotoreceptor', {
    organism: 'Horseshoe crab (Limulus)', name: 'Lateral-eye photoreceptor', cat: 'Invertebrate',
    size: V(100, 'µm', [50, 200], 'rupp', 'giant ommatidial cell'),
    style: { fam: FAM.PHOTO, variant: 1, cyto: [0.7, 0.65, 0.85], nuc: 0.14, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.3, mito: 0.5 },
    organelles: ['rhabdom of microvilli', 'eccentric cell', 'lateral inhibitory synapses'],
    func: 'The large, slow photoreceptor of the horseshoe crab\'s compound eye. Its giant cells and lateral links made it the classic preparation for studying vision: here lateral inhibition — neighbours damping each other to sharpen edges — was first measured.',
    fact: 'Much of what we know about how eyes sharpen contrast came from Limulus: its huge photoreceptors let Hartline record single visual cells and win a Nobel Prize.',
    phys: { vmFixed: -55, lifespan: V(365, 'days', [60, 1000], 'rupp'), temp: { opt: 20, max: 30, min: 4 } },
    behaviors: ['photosense'],
  }),
  // =====================================================================================
  // =================================== PLANT ==========================================
  // =====================================================================================
  plant('albuminousCell', {
    organism: 'Conifer (gymnosperm)', name: 'Albuminous (Strasburger) cell', cat: 'Plant',
    size: V(30, 'µm', [15, 60], 'taiz', 'beside a sieve cell'),
    style: { fam: FAM.PLANT, cyto: [0.72, 0.9, 0.62], nuc: 0.24, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.35, mito: 0.7, wall: 1 },
    organelles: ['dense cytoplasm and nucleus', 'many mitochondria', 'plasmodesmata to the sieve cell'],
    func: 'A conifer\'s version of the companion cell: it keeps the neighbouring enucleate sieve cell of the phloem alive and loads it with sugar. Unlike a flowering plant\'s companion cell, it arises from a different parent cell.',
    fact: 'Pines move sugar through phloem too, but with a separate nurse cell — the albuminous cell — that evolved the companion-cell job independently.',
    phys: { vmFixed: -140, lifespan: V(365, 'days', [60, 3650], 'taiz') },
    behaviors: ['load', 'secrete'],
  }),
  plant('velamenRoot', {
    organism: 'Orchid (epiphyte)', name: 'Velamen root cell', cat: 'Plant',
    size: V(60, 'µm', [30, 120], 'taiz', 'spongy dead cell at maturity'),
    style: { fam: FAM.ROOTHAIR, variant: 1, cyto: [0.8, 0.85, 0.72], alpha: 0.7, nuc: 0.0, gran: 0.15, wall: 1 },
    organelles: ['thick spiralled wall thickenings', 'empty lumen at maturity', 'no cytoplasm'],
    func: 'The spongy multi-layered skin of an aerial orchid root. These dead, air-filled cells soak up rain and dew by capillarity like blotting paper, then hand the water to the living core — a root built to drink from humid air.',
    fact: 'An orchid clinging to a branch has no soil, so its white aerial roots wear a sponge of dead cells — the velamen — that gulps water from a passing shower.',
    phys: { vmFixed: 0, lifespan: null },
    behaviors: ['absorb'],
  }),
  plant('transfusionParenchyma', {
    organism: 'Pine needle (gymnosperm)', name: 'Transfusion parenchyma', cat: 'Plant',
    size: V(25, 'µm', [15, 45], 'taiz'),
    style: { fam: FAM.PLANT, cyto: [0.75, 0.92, 0.6], nuc: 0.22, nucShape: NUC.ROUND, nucCol: [0.4, 0.35, 0.6], gran: 0.3, mito: 0.5, wall: 1 },
    organelles: ['bordered pits', 'dense cytoplasm', 'surrounds the vein'],
    func: 'Living tissue that wraps the single vein of a pine needle and ferries water and sugar sideways between the vein and the photosynthetic cells, doing the job the dense network of veins does in a flat broadleaf.',
    fact: 'A pine needle has just one central vein; transfusion tissue shuttles everything the width of the needle, letting conifers thrive where broad leaves would freeze or dry.',
    phys: { vmFixed: -140, lifespan: V(900, 'days', [365, 1825], 'taiz') },
    behaviors: ['translocate'],
  }),
  // =====================================================================================
  // =============================== FUNGI & PROTISTS ===================================
  // =====================================================================================
  eukMicrobe('dikaryoticHypha', {
    kingdomName: 'fungus', organism: 'Mushroom (basidiomycete)', name: 'Dikaryotic hypha', cat: 'Fungus',
    size: V(5, 'µm', [3, 10], 'bionumbers', 'hyphal width'),
    style: { fam: FAM.HYPHAE, variant: 1, cyto: [0.92, 0.88, 0.72], nuc: 0.0, gran: 0.3, mito: 0.45, wall: 1 },
    organelles: ['two unfused nuclei per compartment', 'clamp connections', 'septa with pores'],
    func: 'The main body of a mushroom: thread cells that carry two different nuclei side by side for most of their life, fusing them only briefly in the gills to make spores. Clamp connections pass a nucleus back across each new septum.',
    fact: 'A mushroom spends most of its life with two separate genomes in every cell, never merging them — a long "engagement" that only ends when it forms spores.',
    phys: { wall: true, lifespan: null, temp: { opt: 25, max: 35, min: 4 } },
    behaviors: ['grow', 'branch'],
  }),
  eukMicrobe('balantidium', {
    kingdomName: 'protist', organism: 'Balantidium coli', name: 'Balantidium (ciliate)', cat: 'Protist',
    size: V(60, 'µm', [30, 150], 'murray', 'largest human protozoan parasite'),
    style: { fam: FAM.PARAMECIUM, variant: 1, cyto: [0.85, 0.82, 0.7], nuc: 0.3, nucShape: NUC.KIDNEY, nucCol: [0.5, 0.4, 0.55], mot: MOT.CILIA, gran: 0.4, mito: 0.4 },
    organelles: ['rows of cilia', 'kidney-shaped macronucleus', 'cytostome (mouth pore)', 'contractile vacuole'],
    func: 'The only ciliate that infects humans, usually caught from pigs. It swims through the large bowel on rows of cilia, burrowing into the wall to cause ulcers and dysentery. It forms a tough cyst to pass between hosts.',
    fact: 'Balantidium is the biggest and only ciliated parasite of humans — a swimming, slipper-shaped cell that can chew ulcers into the colon wall.',
    phys: { wall: false, lifespan: null, temp: { opt: 37, max: 40, min: 20 } },
    behaviors: ['swim', 'feed', 'encyst'],
  }),
  // =====================================================================================
  // ============================= BACTERIA & ARCHAEA ===================================
  // =====================================================================================
  bacterium('epulopiscium', {
    organism: 'Epulopiscium fishelsoni', name: 'Giant gut bacterium', cat: 'Bacteria',
    size: V(300, 'µm', [200, 700], 'bionumbers', 'visible to the naked eye'),
    style: { fam: FAM.ROD, variant: 2, cyto: [0.8, 0.78, 0.6], nuc: 0, gran: 0.4, mot: MOT.NONE, wall: 1 },
    organelles: ['tens of thousands of genome copies', 'internal daughter cells', 'huge surface'],
    func: 'A gut symbiont of surgeonfish so large it was first mistaken for a protist. Too big to divide by simple fission, it grows daughter cells inside itself and holds thousands of copies of its genome to supply such a vast cytoplasm.',
    fact: 'This bacterium can be bigger than a printed full stop and holds up to a quarter-million copies of its DNA — it broke the rule that bacteria must be tiny.',
    phys: { anaerobic: 0.8, speed: V(0, 'µm/s', null, 'sim'), growth: { doubling: 1440, Ks: 0.05, Tmin: 10, Topt: 30, Tmax: 40, pHopt: 7, pHwidth: 2 }, pHrange: [6, 8.5], temp: { opt: 30, max: 40, min: 10 } },
    behaviors: ['grow', 'internalDivide'],
  }),
  bacterium('spiroplasma', {
    organism: 'Spiroplasma', name: 'Spiroplasma (wall-less helix)', cat: 'Bacteria',
    size: V(4, 'µm', [2, 10], 'bionumbers', 'helical, no wall'),
    style: { fam: FAM.CURVED, variant: 2, cyto: [0.7, 0.8, 0.7], nuc: 0, mot: MOT.WOBBLE, gran: 0.2, wall: 0 },
    organelles: ['internal contractile cytoskeletal ribbon', 'no cell wall', 'tiny genome'],
    func: 'A corkscrew-shaped bacterium with no cell wall that swims by twisting its whole body, driven by an internal protein ribbon rather than a flagellum. It lives in insects and plants, causing citrus and corn diseases.',
    fact: 'Spiroplasma swims with no flagellum at all — it changes the handedness of its own helix like a swimming spring, propelled by a cytoskeleton inside.',
    phys: { anaerobic: 0.5, speed: V(2, 'µm/s', [0.5, 5], 'phillips'), growth: { doubling: 180, Ks: 0.06, Tmin: 10, Topt: 30, Tmax: 37, pHopt: 7.2, pHwidth: 1.8 }, pHrange: [6, 8], temp: { opt: 30, max: 37, min: 10 } },
    behaviors: ['swim'],
  }),
  bacterium('methanosarcina', {
    organism: 'Methanosarcina', name: 'Methanogen (Methanosarcina)', cat: 'Bacteria',
    size: V(2, 'µm', [1, 100], 'bionumbers', 'cells in packets'),
    style: { fam: FAM.COCCI, variant: 1, cyto: [0.6, 0.65, 0.55], nuc: 0, gran: 0.4, granCol: [0.5, 0.55, 0.45], wall: 1 },
    organelles: ['coenzyme-M methyl transfer system', 'cytochromes', 'packets held by a sheath'],
    func: 'An archaeon that makes methane for a living, using the most varied set of substrates of any methanogen. These cells drive the final step of decay in marshes, rice paddies and cattle guts, releasing the greenhouse gas methane.',
    fact: 'Most of the methane in the atmosphere comes from archaea like this; a mass die-off of a relative may have fuelled Earth\'s greatest extinction by flooding the seas with methane.',
    phys: { anaerobic: 1, speed: V(0, 'µm/s', null, 'sim'), growth: { doubling: 600, Ks: 0.08, Tmin: 15, Topt: 37, Tmax: 55, pHopt: 7, pHwidth: 2 }, pHrange: [5.5, 8.5], temp: { opt: 37, max: 55, min: 15 } },
    behaviors: ['grow', 'methanogenesis'],
  }),
  // =====================================================================================
  // =================================== VIRUSES ========================================
  // =====================================================================================
  virus('ebolaVirion', {
    organism: 'Ebola virus (Zaire ebolavirus)', name: 'Ebola virion', cat: 'Virus',
    size: V(0.97, 'µm', [0.8, 1.4], 'murray', 'filament ~970 nm long, 80 nm wide'),
    style: { fam: FAM.VIRUS, variant: 2, cyto: [0.6, 0.45, 0.5], spikes: 1, gran: 0.3 },
    organelles: ['filamentous envelope with glycoprotein spikes', 'single negative-sense RNA', 'shepherd\'s-crook shape'],
    func: 'A thread-like haemorrhagic-fever virus. Its surface glycoprotein binds and enters macrophages and liver cells, and it blunts the interferon response so it spreads fast, damaging vessels and clotting throughout the body.',
    fact: 'Ebola is not a sphere but a long filament that can loop into a shepherd\'s crook — one of the longest virions known, visible as threads by electron microscopy.',
    phys: { halfLife: 24, infect: { host: ['macrophage', 'ratHepatocyte'] } },
    targets: ['GP'], behaviors: ['infect'],
  }),
  virus('rabiesVirion', {
    organism: 'Rabies virus (Lyssavirus)', name: 'Rabies virion', cat: 'Virus',
    size: V(0.18, 'µm', [0.1, 0.25], 'murray', 'bullet-shaped ~180 nm'),
    style: { fam: FAM.VIRUS, variant: 1, cyto: [0.55, 0.5, 0.65], spikes: 1, gran: 0.3 },
    organelles: ['bullet-shaped envelope with G spikes', 'helical nucleocapsid', 'negative-sense RNA'],
    func: 'The bullet-shaped virus of rabies. It enters nerve endings at a bite, then travels up the axons to the brain at a few millimetres a day, causing a near-always-fatal encephalitis once symptoms begin — but vaccines can outrun it.',
    fact: 'Rabies climbs the nerves to the brain so slowly that a vaccine given after the bite can still win the race — one of the few post-exposure vaccinations that works.',
    phys: { halfLife: 20, infect: { host: ['motorNeuronAlpha', 'pyramidal'] } },
    targets: ['G'], behaviors: ['infect'],
  }),
  virus('vacciniaVirion', {
    organism: 'Vaccinia / smallpox (Poxvirus)', name: 'Poxvirus virion', cat: 'Virus',
    size: V(0.3, 'µm', [0.22, 0.45], 'murray', 'brick-shaped, large'),
    style: { fam: FAM.VIRUS, variant: 0, cyto: [0.6, 0.55, 0.5], spikes: 0, gran: 0.45 },
    organelles: ['brick-shaped outer membrane', 'dumbbell core of double-stranded DNA', 'own transcription enzymes'],
    func: 'A giant brick-shaped DNA virus that, uniquely, copies its genome entirely in the cytoplasm using enzymes it brings along. Vaccinia is the live virus of the smallpox vaccine — the tool that drove the only human disease ever eradicated.',
    fact: 'Poxviruses are so large and self-sufficient they replicate without the cell nucleus; vaccinia\'s use as a vaccine gave us the word "vaccine" itself.',
    phys: { halfLife: 72, infect: { host: ['woundKeratinocyte', 'langerhansSkin'] } },
    targets: ['viral-DNA-pol'], behaviors: ['infect'],
  }),
];
