// LAB TOOLS, PART 3 — instruments, benches and assays. Metadata only; bench behaviour
// lives in the UI modules. Sources: Alberts, Sambrook, CLSI, Tietz, Robbins, Janeway,
// Murray, Guyton & Hall, Hille, Taiz, Phillips.
const t = (id, name, cat, glyph, o) => ({ id, name, cat, glyph, ...o });

export const TOOLS3 = [
  // ---------------------------------------------------------------- microscopy and imaging
  t('lightsheet', 'Light-sheet microscope', 'Microscopy', '📄', {
    sub: 'Illuminates one plane at a time',
    desc: 'A thin sheet of light enters from the side and only the plane being imaged is lit, so the rest of the specimen is never exposed. A whole embryo can be filmed for days.',
    detail: 'Photodamage falls roughly with the number of planes, because a confocal illuminates the entire depth for every slice while this illuminates one. The trade is a sheet thickness of 1–5 µm, so axial resolution is worse than confocal at the centre of the field.',
    src: 'alberts',
  }),
  t('cryoem', 'Cryo-electron microscope', 'Microscopy', '❄', {
    sub: 'Near-atomic structures of unfixed molecules',
    desc: 'Samples are plunge-frozen so fast that water becomes glass rather than ice, then imaged at liquid-nitrogen temperature. Thousands of noisy particle images are averaged into a three-dimensional map.',
    detail: 'Direct electron detectors took typical resolution from about 10 Å to better than 3 Å after 2013 — the "resolution revolution". The limit is now usually sample heterogeneity, not the microscope.',
    src: 'alberts',
  }),
  t('tem', 'Transmission electron microscope', 'Microscopy', '🔭',
    {
      sub: 'Thin sections at nanometre resolution',
      desc: 'Electrons pass through a section under 100 nm thick, stained with heavy metals. Everything known about organelle ultrastructure before the 1990s came from this.',
      detail: 'Resolution of about 0.2 nm, but only on dead, fixed, dehydrated, metal-stained material, and only in two dimensions unless sections are serially reconstructed. Every image is of something that was killed to be seen.',
      src: 'alberts',
    }),
  t('sem', 'Scanning electron microscope', 'Microscopy', '🗻', {
    sub: 'Surface topography in three dimensions',
    desc: 'A focused beam is rastered across a metal-coated surface and the scattered electrons build a picture of its shape. This is how cilia, microvilli and biofilms are seen.',
    detail: 'Depth of field is hundreds of times that of a light microscope, which is why the images look sculptural. Sputter coating with gold or platinum is needed to stop charge building up on a non-conductive specimen.',
    src: 'alberts',
  }),
  t('atomicforce', 'Atomic force microscope', 'Microscopy', '🪶', {
    sub: 'Images and measures stiffness by touch',
    desc: 'A sharp tip on a flexible cantilever is dragged across the surface, and the deflection is read by a laser. It can work on a living cell in liquid, which no electron microscope can.',
    detail: 'Also a force machine: pulling on a single molecule gives unfolding forces of 10–300 pN, and indenting a cell gives a Young\'s modulus — about 1 kPa for a soft cell, 100 kPa for cartilage.',
    src: 'phillips',
  }),
  t('tirf', 'TIRF microscope', 'Microscopy', '🌅', {
    sub: 'Lights only the first 100 nm above the glass',
    desc: 'Light hitting the coverslip past the critical angle reflects completely, but leaves an evanescent field that decays within about 100 nm — so only molecules at the membrane are excited.',
    detail: 'The signal-to-background is high enough to see single molecules. It is the standard way to watch vesicle fusion, focal adhesion assembly and receptor diffusion in the plasma membrane.',
    src: 'alberts',
  }),
  t('fretrig', 'FRET / FLIM bench', 'Microscopy', '🤝', {
    sub: 'Measures distances of 1–10 nm between molecules',
    desc: 'An excited donor hands energy directly to a nearby acceptor, with an efficiency that falls as the sixth power of distance. Two proteins either touch or they do not.',
    detail: 'The Förster distance R₀ for CFP–YFP is about 4.9 nm, and efficiency is 50% there. Measuring donor lifetime instead of intensity (FLIM) removes the concentration artefacts that make ratiometric FRET so easy to misread.',
    src: 'alberts',
  }),
  t('calciumimaging', 'Calcium imaging rig', 'Microscopy', '🌊', {
    sub: 'Films calcium waves and spiking in real time',
    desc: 'A genetically encoded or chemical indicator brightens when calcium binds, so network activity in hundreds of neurons can be watched at once.',
    detail: 'GCaMP6f rises within 50 ms but decays over hundreds of milliseconds, so it reports bursts well and single spikes poorly. Resting calcium is around 100 nM and peaks near 1 µM — a tenfold brightness change.',
    src: 'kandel',
  }),
  t('holotomography', 'Holotomographic imager', 'Microscopy', '💠', {
    sub: 'Label-free three-dimensional refractive index',
    desc: 'Measures how much the specimen slows light, which is directly proportional to its dry mass. Nothing has to be stained, so the cell is left entirely alone.',
    detail: 'Refractive index increments are about 0.19 mL/g for protein, so a map of index is a map of protein concentration. Lipid droplets stand out at 1.47–1.49 against a cytoplasm near 1.36.',
    src: 'phillips',
  }),

  // ---------------------------------------------------------------- electrophysiology and biophysics
  t('multielectrode', 'Multi-electrode array', 'Electrophysiology', '🕸', {
    sub: 'Records from a whole network at once',
    desc: 'A grid of 60 to several thousand electrodes under a cultured network records spikes from many neurons or cardiomyocytes for weeks, without ever impaling a cell.',
    detail: 'Extracellular spikes are 50–500 µV against noise of about 10 µV, so sorting them into units is the hard part. Field potentials give conduction velocity across the culture directly.',
    src: 'kandel',
  }),
  t('voltageclamp', 'Two-electrode voltage clamp', 'Electrophysiology', '🪝', {
    sub: 'Holds voltage and measures whole-cell current',
    desc: 'One electrode measures membrane potential and the other injects however much current is needed to hold it, so the current is read directly against a command voltage.',
    detail: 'The method Hodgkin and Huxley used on the squid axon in 1952. Expressing a channel in a Xenopus oocyte and clamping it is still the standard way to characterise a new channel\'s gating.',
    src: 'hille',
  }),
  t('singlechannel', 'Single-channel recording bench', 'Electrophysiology', '🚪', {
    sub: 'Watches one molecule open and shut',
    desc: 'A tight patch over a membrane containing one channel shows square steps of current — the clearest evidence in biology that a protein has discrete conformations.',
    detail: 'A single channel passes 1–20 pA, about 10⁷ ions per second. Open and shut dwell times are exponentially distributed, which is how rate constants for a gating scheme are extracted.',
    src: 'hille',
  }),
  t('opticaltweezers', 'Optical tweezers', 'Biophysics', '🔬', {
    sub: 'Holds and pulls single molecules with light',
    desc: 'A tightly focused laser traps a micron bead in its intensity gradient. Attach DNA or a motor protein to the bead and forces of piconewtons can be applied and measured.',
    detail: 'Trap stiffness is typically 0.01–1 pN/nm, giving a resolution near 0.1 pN. This is how kinesin\'s 8 nm steps and RNA polymerase\'s base-by-base movement were measured.',
    src: 'phillips',
  }),
  t('magnetictweezers', 'Magnetic tweezers', 'Biophysics', '🧲', {
    sub: 'Applies force and twist to a single DNA molecule',
    desc: 'A magnetic bead tethered by one DNA molecule can be pulled and, uniquely, rotated — so supercoiling can be applied turn by turn.',
    detail: 'Force is set by magnet position and is constant regardless of bead movement, unlike an optical trap. Watching the tether shorten as it supercoils is how topoisomerase was caught working one cycle at a time.',
    src: 'phillips',
  }),
  t('rheometer', 'Microrheometer', 'Biophysics', '🍯', {
    sub: 'Measures how stiff and how liquid a cell is',
    desc: 'Tracks the thermal jiggling of embedded beads, or drives them, to separate elastic from viscous behaviour across a range of frequencies.',
    detail: 'Cytoplasm behaves as a weak power-law gel: the modulus rises as frequency to roughly 0.2, which is unlike any simple liquid or solid. This is why a cell both holds its shape and flows.',
    src: 'phillips',
  }),
  t('impedanceanalyser', 'Cell impedance analyser', 'Biophysics', '📉', {
    sub: 'Label-free monitoring of attachment and barrier function',
    desc: 'Measures the electrical impedance of a cell layer on an electrode. Cells spreading raise it; cells dying or a barrier leaking drop it, continuously and without any dye.',
    detail: 'Transepithelial resistance runs from under 50 Ω·cm² in leaky proximal tubule to over 2000 Ω·cm² in tight bladder epithelium. A fall precedes any visible change by hours.',
    src: 'guyton',
  }),
  t('oxygraph', 'High-resolution respirometer', 'Biophysics', '💨', {
    sub: 'Oxygen consumption of live cells or mitochondria',
    desc: 'A sealed chamber with a polarographic oxygen sensor measures respiration while inhibitors are injected in sequence, separating each contribution.',
    detail: 'The standard protocol: basal rate, then oligomycin for leak, then an uncoupler for maximal capacity, then rotenone and antimycin for the non-mitochondrial residue. Spare capacity is the gap between basal and maximal.',
    src: 'alberts',
  }),

  // ---------------------------------------------------------------- molecular and genomic
  t('digitalpcr', 'Digital PCR platform', 'Molecular biology', '🔢', {
    sub: 'Absolute counting without a standard curve',
    desc: 'The sample is split into twenty thousand droplets, each either containing a template or not. Counting positive droplets and applying Poisson statistics gives an absolute concentration.',
    detail: 'It can find one mutant molecule among ten thousand normal ones, which is why it is used for circulating tumour DNA and for transplant rejection monitoring.',
    src: 'sambrook',
  }),
  t('sanger', 'Sanger sequencer', 'Molecular biology', '🔤', {
    sub: 'The gold standard for one sequence at a time',
    desc: 'Chain-terminating dideoxy nucleotides give a ladder of fragments, separated by capillary electrophoresis and read as four coloured traces.',
    detail: 'Read lengths of 800–1000 bases with accuracy above 99.9%, still better per-base than short-read sequencing. It is what confirms any clinically important variant found by a newer method.',
    src: 'sambrook',
  }),
  t('nanopore', 'Nanopore sequencer', 'Molecular biology', '🕳', {
    sub: 'Reads DNA by threading it through a protein pore',
    desc: 'A single strand ratchets through a pore and the ionic current dips in a pattern specific to the bases inside. Reads can be hundreds of kilobases long.',
    detail: 'Long reads resolve structural variants and repeat expansions that short reads cannot, and base modifications are read directly because they change the current. Per-base accuracy is lower, around 99%.',
    src: 'sambrook',
  }),
  t('scrnaseq', 'Single-cell RNA-seq platform', 'Genomics', '🫧', {
    sub: 'A transcriptome per cell, for thousands of cells',
    desc: 'Each cell is captured in a droplet with a barcoded bead, so every transcript carries the identity of the cell it came from. Cell types are then found rather than assumed.',
    detail: 'Typically 1000–5000 genes detected per cell, far from the 10,000 actually expressed — the data are sparse by nature, which is why dropout modelling matters. Doublet rate rises with loading density.',
    src: 'alberts',
  }),
  t('spatialtranscriptomics', 'Spatial transcriptomics bench', 'Genomics', '🗺', {
    sub: 'Gene expression with its position kept',
    desc: 'Capture spots or in-situ probes record where each transcript was in the tissue, which single-cell dissociation throws away.',
    detail: 'Spot-based methods give 2–10 cells per spot at 55 µm; imaging-based methods reach single molecules but cover a few hundred genes. Resolution and panel breadth trade against each other.',
    src: 'alberts',
  }),
  t('atacseq', 'ATAC-seq bench', 'Genomics', '🔓', {
    sub: 'Maps which parts of the genome are open',
    desc: 'A hyperactive transposase inserts sequencing adaptors only where the chromatin is accessible, so regulatory elements in use are read out directly.',
    detail: 'Works from as few as 500 cells. Fragment length distribution itself is informative: sub-100 bp fragments come from open regions, and peaks at ~200 bp multiples mark nucleosomes.',
    src: 'alberts',
  }),
  t('chipseq', 'ChIP-seq bench', 'Genomics', '📌', {
    sub: 'Finds where a protein sits on the genome',
    desc: 'Cross-link, fragment, pull down with an antibody, and sequence what came with it. The result is a genome-wide map of binding sites for one factor.',
    detail: 'Antibody quality dominates everything else, and an input control is mandatory because open chromatin fragments more easily and creates false peaks. Needs 10⁶–10⁷ cells, which is why CUT&RUN has replaced it for small samples.',
    src: 'alberts',
  }),
  t('crisprbench', 'CRISPR editing bench', 'Molecular biology', '✂', {
    sub: 'Knockouts, knock-ins, base and prime editing',
    desc: 'A guide RNA directs Cas9 to a matching 20-base site next to a PAM, where it cuts both strands. Repair by the cell\'s own error-prone pathway disrupts the gene.',
    detail: 'Knock-in by homology-directed repair works only in dividing cells and at a few percent efficiency. Base editors change a single letter without cutting, and prime editors write short defined sequences — both avoiding the random indels of a double-strand break.',
    src: 'alberts',
  }),
  t('crisprscreen', 'Pooled CRISPR screen bench', 'Genomics', '🎰', {
    sub: 'Tests every gene in the genome at once',
    desc: 'A library of guides, one gene per cell, is put under selection. Sequencing the guides before and after shows which genes were needed to survive it.',
    detail: 'Needs 500–1000 cells per guide to keep the counts statistically sound, so a genome-wide library means 10⁸ cells. Essential genes drop out in any screen, which is why a non-targeting control set is included.',
    src: 'alberts',
  }),
  t('insitu', 'In-situ hybridisation bench', 'Molecular biology', '🧵', {
    sub: 'Sees where an RNA is, one molecule at a time',
    desc: 'Labelled probes bind a specific transcript in fixed tissue. With enough short probes tiling one message, each molecule appears as a single bright dot.',
    detail: 'Single-molecule FISH counts transcripts absolutely, which revealed that transcription is bursty: identical cells differ severalfold in copy number with no difference in state.',
    src: 'alberts',
  }),
  t('maldiImaging', 'MALDI imaging mass spectrometer', 'Analytical', '🖼', {
    sub: 'Chemical maps of a tissue section',
    desc: 'A laser is rastered across the section and a mass spectrum is taken at every point, so the distribution of lipids, metabolites or a drug is mapped without any label.',
    detail: 'Spatial resolution of 10–50 µm, which is cellular but not sub-cellular. It is how a drug is shown to have actually reached the inside of a tumour rather than only its blood supply.',
    src: 'tietz',
  }),
  t('nmrBench', 'NMR spectrometer', 'Analytical', '🧭', {
    sub: 'Structure and dynamics in solution',
    desc: 'Nuclear spins in a strong field report on their neighbours, giving atomic structure of a protein in solution — and uniquely, how fast each part moves.',
    detail: 'Practical for proteins up to about 30 kDa. Its real advantage over crystallography is motion: it measures exchange and flexibility on timescales from picoseconds to seconds.',
    src: 'alberts',
  }),
  t('hplc', 'HPLC / LC-MS bench', 'Analytical', '🧪', {
    sub: 'Separates and quantifies small molecules',
    desc: 'A mixture is pushed through a packed column where components move at different speeds, then detected as each comes off. The basis of nearly all drug level measurement.',
    detail: 'Reversed-phase columns separate by hydrophobicity and cover most drugs and metabolites. Coupled to mass spectrometry it reaches picomolar sensitivity with identity confirmed by mass, not just retention time.',
    src: 'tietz',
  }),

  // ---------------------------------------------------------------- cell culture and assays
  t('flowsorter', 'Fluorescence-activated cell sorter', 'Cell handling', '🔀', {
    sub: 'Physically separates cells by what they express',
    desc: 'Cells pass a laser one at a time in a stream, and droplets containing wanted cells are electrostatically deflected into a tube. Tens of thousands per second.',
    detail: 'Sorting is a shear-stress event, so post-sort viability matters and is checked. Modern instruments read 20 or more parameters, so gating strategy decides the answer as much as the staining does.',
    src: 'janeway',
  }),
  t('masscytometry', 'Mass cytometer (CyTOF)', 'Cell handling', '🎇', {
    sub: 'Forty markers per cell with no spectral overlap',
    desc: 'Antibodies carry rare metal isotopes instead of dyes, and each cell is vaporised and read by mass spectrometry — so channels cannot bleed into each other.',
    detail: 'Around 40 parameters simultaneously against about 18 for good flow cytometry, at the cost of destroying the cell and running at only 500 events per second.',
    src: 'janeway',
  }),
  t('organoidbench', 'Organoid culture bench', 'Cell culture', '🫐', {
    sub: 'Self-organising mini-organs from stem cells',
    desc: 'Stem cells in a laminin-rich gel with the right growth factors build structures with the crypts, villi or layers of the real organ, without being told to.',
    detail: 'Intestinal organoids need Wnt, R-spondin, Noggin and EGF, and self-organise into crypt-villus domains. The main limits are no blood supply, so a necrotic core past ~400 µm, and batch variation in the gel.',
    src: 'alberts',
  }),
  t('organchip', 'Organ-on-chip platform', 'Cell culture', '🪪', {
    sub: 'Flow, stretch and two tissues across a membrane',
    desc: 'Microfluidic channels carry medium past cells at physiological shear, with a second cell type on the other side of a porous membrane and cyclic stretch where the organ moves.',
    detail: 'Lung chips reproduce breathing motion at 10% strain and 0.2 Hz, which changes nanoparticle uptake severalfold compared with static culture. Shear of 1–10 dyn/cm² is what makes endothelium align and behave.',
    src: 'alberts',
  }),
  t('bioprinter', '3D bioprinter', 'Cell culture', '🖨', {
    sub: 'Deposits cells and matrix in a designed pattern',
    desc: 'A cell-laden hydrogel is extruded layer by layer to build tissue with a chosen architecture, including channels for perfusion.',
    detail: 'Cells survive shear during extrusion only within a narrow window of nozzle size and pressure; viability typically 80–95%. Nothing thicker than about 200 µm survives without printed vasculature.',
    src: 'alberts',
  }),
  t('bioreactor', 'Stirred-tank bioreactor', 'Cell culture', '🛢', {
    sub: 'Controlled growth at litre scale',
    desc: 'Temperature, pH, dissolved oxygen and feed are held constant while cells grow in suspension — how every therapeutic antibody is actually made.',
    detail: 'Oxygen transfer is the limit at scale: cells need 0.2–0.5 mmol per litre per hour, and sparging hard enough to deliver it shears them. Fed-batch keeps glucose low to avoid lactate and ammonia accumulating.',
    src: 'monod',
  }),
  t('chemostat', 'Chemostat', 'Microbiology', '♻', {
    sub: 'Holds a population in steady state indefinitely',
    desc: 'Fresh medium flows in and culture flows out at the same rate, so growth rate equals dilution rate and is set by the operator rather than the organism.',
    detail: 'At steady state the limiting nutrient settles at the concentration that makes µ = D, which Monod kinetics predicts exactly. Above the critical dilution rate the culture washes out. It is the cleanest way to run evolution experiments at a fixed growth rate.',
    src: 'monod',
  }),
  t('mictest', 'MIC and antibiogram bench', 'Microbiology', '🧫', {
    sub: 'Broth microdilution and disc diffusion',
    desc: 'A doubling dilution series gives the lowest concentration that stops visible growth. Breakpoints then translate that number into susceptible, intermediate or resistant.',
    detail: 'A standard inoculum of 5 × 10⁵ CFU/mL matters: ten times more shifts the MIC of a β-lactam severalfold. Breakpoints are not biology but policy, set against achievable drug concentrations at the site of infection.',
    src: 'clsi',
  }),
  t('timekill', 'Time-kill curve bench', 'Microbiology', '⏱', {
    sub: 'Separates bactericidal from bacteriostatic',
    desc: 'Counts viable organisms over 24 hours at several multiples of the MIC, which shows whether a drug kills, merely stops growth, or kills faster at higher dose.',
    detail: 'A 3-log drop at 24 hours defines bactericidal. β-lactams kill at a rate that plateaus once concentration exceeds about four times the MIC; aminoglycosides keep killing faster as concentration rises, which is why they are dosed once daily.',
    src: 'clsi',
  }),
  t('biofilmassay', 'Biofilm assay bench', 'Microbiology', '🧽', {
    sub: 'Crystal violet, flow cell and viability staining',
    desc: 'Grows a biofilm on a surface, then stains the biomass or counts survivors. Antibiotic concentrations needed can be a thousandfold higher than for the same organism free-living.',
    detail: 'Tolerance here is not resistance: the genotype is unchanged, and the cells are protected by slow growth, the matrix and persister formation. That is why it reverses on dispersal.',
    src: 'murray',
  }),
  t('scratchassay', 'Scratch / wound-healing assay', 'Assays', '🩹', {
    sub: 'Measures collective cell migration',
    desc: 'A defined gap is made in a confluent layer and the closure rate measured. Simple, cheap, and the standard first test of anything affecting migration.',
    detail: 'Closure mixes migration with proliferation, so it is run in low serum or with a division blocker if migration alone is the question. Keratinocyte sheets close a 500 µm gap in 12–24 hours.',
    src: 'alberts',
  }),
  t('transwell', 'Transwell migration & invasion assay', 'Assays', '🪟', {
    sub: 'Chemotaxis across a porous membrane',
    desc: 'Cells cross a membrane towards a chemoattractant below; coating it with matrix gel turns migration into invasion, because the cell must now digest its way through.',
    detail: 'Pore size is chosen by cell: 3 µm for leukocytes, 8 µm for tumour cells. A gradient is needed, so a plain high concentration on both sides gives no migration — which is the usual reason an assay fails.',
    src: 'robbins',
  }),
  t('spheroidassay', 'Tumour spheroid assay', 'Assays', '🔮', {
    sub: 'Three-dimensional growth with real gradients',
    desc: 'Cells aggregate into a sphere that develops its own oxygen, nutrient and pH gradients, with a proliferating rim and a necrotic core past about 500 µm.',
    detail: 'Drug sensitivity is routinely tenfold lower than in flat culture, because penetration, hypoxia and cell–cell contact all protect. It is the cheapest way to avoid the flat-culture overestimate.',
    src: 'hallgiaccia',
  }),
  t('clonogenic', 'Clonogenic survival assay', 'Assays', '🌱', {
    sub: 'The gold standard for radiation and cytotoxicity',
    desc: 'Counts how many single cells can still form a colony of at least 50 cells. It measures reproductive death, which is what matters, rather than immediate membrane failure.',
    detail: 'Survival curves fit the linear-quadratic model, S = exp(−αD − βD²), and the α/β ratio — about 10 Gy for tumours, 3 Gy for late-responding normal tissue — is why radiotherapy is fractionated.',
    src: 'hallgiaccia',
  }),
  t('comet', 'Comet assay (single-cell gel electrophoresis)', 'Assays', '☄', {
    sub: 'DNA strand breaks in individual cells',
    desc: 'Cells embedded in agarose are lysed and electrophoresed; broken DNA migrates out of the nucleus into a tail whose length reports the damage.',
    detail: 'Alkaline conditions detect single- and double-strand breaks plus alkali-labile sites; neutral conditions detect double-strand breaks alone. Sensitive to a few hundred breaks per cell.',
    src: 'hallgiaccia',
  }),
  t('westernblot', 'Western blot bench', 'Assays', '🪧', {
    sub: 'Size and amount of a specific protein',
    desc: 'Proteins separated by SDS-PAGE are transferred to a membrane and probed with antibody, so both molecular weight and abundance are seen together.',
    detail: 'Semi-quantitative at best: a twofold change is near the limit of what it can honestly claim. A loading control must itself be unaffected by the treatment, which housekeeping proteins often are not.',
    src: 'sambrook',
  }),
  t('seahorse', 'Metabolic flux analyser', 'Assays', '🐎', {
    sub: 'Glycolysis and respiration in the same well',
    desc: 'Measures oxygen consumption and extracellular acidification simultaneously in a live monolayer while injecting inhibitors in sequence.',
    detail: 'Oxygen consumption reports mitochondrial respiration; acidification reports lactate from glycolysis. The ratio shows the Warburg shift directly, and spare respiratory capacity predicts how a cell copes with stress.',
    src: 'alberts',
  }),
  t('patchseq', 'Patch-seq rig', 'Electrophysiology', '🧬', {
    sub: 'Firing pattern, shape and transcriptome of one neuron',
    desc: 'The cell is recorded, filled with dye, then its contents aspirated for sequencing — so electrical type, morphology and gene expression come from the same neuron.',
    detail: 'It is how cortical cell types defined by transcriptomics were matched to the firing classes known for decades. Yield is low because RNA degrades during a long recording.',
    src: 'kandel',
  }),
  t('bloodgas', 'Blood gas analyser', 'Clinical', '🩸', {
    sub: 'pH, pCO₂, pO₂, bicarbonate and lactate',
    desc: 'Measures the three numbers that define acid–base status in under a minute, and calculates the rest from the Henderson–Hasselbalch equation.',
    detail: 'Arterial pH 7.35–7.45, pCO₂ 4.7–6.0 kPa, bicarbonate 22–26 mmol/L. Anion gap separates lactic and ketoacidosis from bicarbonate loss; the delta ratio finds a second disorder hiding behind the first.',
    src: 'tietz',
  }),
  t('osmometer', 'Osmometer', 'Clinical', '🌡', {
    sub: 'Total solute concentration by freezing point',
    desc: 'Measures how far a solution\'s freezing point is depressed, which depends only on the number of particles — so it reports real osmolality rather than a calculation.',
    detail: 'One osmole per kilogram lowers freezing point by 1.86 °C. The gap between measured and calculated osmolality reveals unmeasured solutes, which is how toxic alcohol ingestion is detected within minutes.',
    src: 'tietz',
  }),
  t('coagulometer', 'Coagulation analyser', 'Clinical', '🧷', {
    sub: 'PT, APTT, fibrinogen and anti-Xa',
    desc: 'Times clot formation after triggering either arm of the cascade, which localises a bleeding disorder to a pathway before any factor is assayed.',
    detail: 'Prolonged PT with normal APTT points to factor VII or early warfarin effect; the reverse points to the intrinsic factors or heparin. A mixing study separates factor deficiency from an inhibitor.',
    src: 'tietz',
  }),
  t('elastography', 'Tissue elastography bench', 'Clinical', '📊', {
    sub: 'Stiffness as a measure of fibrosis',
    desc: 'A mechanical push generates a shear wave whose speed depends on stiffness, which has largely replaced liver biopsy for staging fibrosis.',
    detail: 'Normal liver is 2–6 kPa and cirrhosis above 12–15 kPa. Congestion, inflammation and a recent meal all raise it without fibrosis, which is why the reading is taken fasted.',
    src: 'robbins',
  }),
  t('plantphenotyper', 'Plant phenotyping chamber', 'Plant science', '🌿', {
    sub: 'Gas exchange, fluorescence and growth under set conditions',
    desc: 'Controls light, humidity, temperature and carbon dioxide while measuring photosynthesis, transpiration and chlorophyll fluorescence on the same leaf.',
    detail: 'Fv/Fm near 0.83 indicates healthy photosystem II; any stress lowers it before the leaf looks different. A–Ci curves separate carboxylation capacity from stomatal limitation.',
    src: 'taiz',
  }),
  t('pressurechamber', 'Pressure chamber (plant water potential)', 'Plant science', '💧', {
    sub: 'Measures the tension in the xylem',
    desc: 'A cut shoot is sealed in a chamber and pressurised until sap returns to the cut surface. The pressure needed equals the tension the plant was under.',
    detail: 'Well-watered leaves run at −0.3 to −1.0 MPa; drought-stressed can pass −3 MPa, and desert shrubs −6 MPa. It is direct evidence that water in a plant is under tension, not pushed.',
    src: 'taiz',
  }),
];
