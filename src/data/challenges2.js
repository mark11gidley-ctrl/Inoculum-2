// Challenges and quizzes — expansion pack. `test(app)` is evaluated against live state.
const c = (id, skill, name, task, test, xp = 30, setup = null) => ({ id, skill, name, task, test, xp, setup });
const alive = (w, t) => w.cells.filter((x) => x.alive && x.type === t).length;
const any = (w, f) => w.cells.some((x) => x.alive && f(x, w.typeOf(x)));
const visited = (a, id) => !!(a.visited && a.visited.has(id));

export const CHALLENGES2 = [
  // --- pathways ---
  c('ch-path-glyco', 'cellbio', 'Follow the carbon', 'Open the glycolysis pathway and find the two ATP-consuming steps.', (a) => visited(a, 'path-glycolysis'), 20),
  c('ch-path-etc', 'cellbio', 'Chemiosmosis', 'Open the oxidative phosphorylation pathway.', (a) => visited(a, 'path-etc'), 25),
  c('ch-path-calvin', 'plant', 'Fixing carbon', 'Open the Calvin cycle and see why Rubisco is both essential and slow.', (a) => visited(a, 'path-calvin'), 25),
  c('ch-path-mapk', 'pathology', 'The cancer pathway', 'Open the RTK → RAS → MAPK pathway and find where KRAS mutations act.', (a) => visited(a, 'path-mapk'), 30),
  c('ch-path-apop', 'cellbio', 'Programmed death', 'Open the apoptosis pathway.', (a) => visited(a, 'path-apoptosis'), 25),
  c('ch-path-insulin', 'neuro', 'How insulin lowers glucose', 'Open the insulin signalling pathway and find the step that moves GLUT4.', (a) => visited(a, 'path-insulinsig'), 30),

  // --- ecology ---
  c('ch-eco-predprey', 'micro', 'Predator and prey', 'Run the Lotka–Volterra model and see the quarter-period lag.', (a) => visited(a, 'eco-predprey'), 25),
  c('ch-eco-washout', 'micro', 'Washout', 'Use the chemostat and push the dilution rate past the maximum growth rate.', (a) => visited(a, 'eco-chemostat'), 30),
  c('ch-eco-quorum', 'micro', 'Counting themselves', 'Run the quorum-sensing model and find the switching density.', (a) => visited(a, 'eco-quorum'), 30),
  c('ch-eco-resist', 'pharm', 'Selection, not creation', 'Use the resistance model to show that resistance only takes over under drug pressure.', (a) => visited(a, 'eco-resistance'), 35),
  c('ch-eco-nitrogen', 'plant', 'Cycling a tank', 'Run the nitrogen cycle and watch the nitrite spike follow the ammonia.', (a) => visited(a, 'eco-nitrogen'), 25),
  c('ch-eco-microbiome', 'micro', 'After the antibiotic', 'Use the microbiome model to produce a C. difficile bloom.', (a) => visited(a, 'eco-microbiome'), 35),

  // --- immunology ---
  c('ch-imm-timeline', 'immunology', 'Innate first', 'Open the infection timeline and compare a naive response with a primed one.', (a) => visited(a, 'imm-response'), 25),
  c('ch-imm-clonal', 'immunology', 'One cell in a hundred thousand', 'Open the clonal selection model.', (a) => visited(a, 'imm-clonal'), 25),
  c('ch-imm-affinity', 'immunology', 'Evolution in a lymph node', 'Run affinity maturation for at least six rounds.', (a) => visited(a, 'imm-affinity'), 35),
  c('ch-imm-vaccine', 'immunology', 'Prime and boost', 'Open the vaccination schedule and compare one dose with three.', (a) => visited(a, 'imm-vaccine'), 30),
  c('ch-imm-tolerance', 'immunology', 'Why you are not autoimmune', 'Open the tolerance model and break central tolerance.', (a) => visited(a, 'imm-tolerance'), 30),

  // --- new lab benches ---
  c('ch-lab-confocal', 'microscopy', 'Optical sectioning', 'Use the confocal microscope and close the pinhole below 1 Airy unit.', (a) => visited(a, 'confocal'), 25),
  c('ch-lab-superres', 'microscopy', 'Beating Abbe', 'Compare widefield with STORM in the super-resolution bench.', (a) => visited(a, 'superres'), 30),
  c('ch-lab-frap', 'cellbio', 'Membranes are fluid', 'Run a FRAP experiment and measure an immobile fraction.', (a) => visited(a, 'frap'), 30),
  c('ch-lab-qpcr', 'genetics', 'Quantify it', 'Run a qPCR standard curve at 90–110% efficiency.', (a) => visited(a, 'qpcr'), 30),
  c('ch-lab-seq', 'genetics', 'Read the bases', 'Open a Sanger trace and apply a known variant.', (a) => visited(a, 'sequencer'), 30),
  c('ch-lab-ms', 'genetics', 'Identify the protein', 'Digest a protein with trypsin in the mass spectrometer.', (a) => visited(a, 'massspec'), 35),
  c('ch-lab-mic', 'pharm', 'Find the MIC', 'Run a broth microdilution and read a minimum inhibitory concentration.', (a) => visited(a, 'mic'), 30),
  c('ch-lab-smear', 'neuro', 'Differential count', 'Perform a differential white cell count on a dish containing white cells.', (a) => visited(a, 'smear'), 25),
  c('ch-lab-ames', 'genetics', 'Is it mutagenic?', 'Run the Ames test with and without rat liver S9.', (a) => visited(a, 'ames'), 30),
  c('ch-lab-mea', 'neuro', 'QT prolongation', 'Use the microelectrode array and produce a hERG-block signal.', (a) => visited(a, 'ecgrig'), 35),
  c('ch-lab-epor', 'genetics', 'Transform them', 'Use the electroporator on E. coli.', (a) => visited(a, 'electroporator'), 25),
  c('ch-lab-cryo', 'cellbio', 'One degree a minute', 'Find the cooling rate that gives the best survival.', (a) => visited(a, 'cryostore'), 25),
  c('ch-lab-inject', 'genetics', 'Steady hands', 'Microinject a cell without lysing it.', (a) => visited(a, 'microinjection') && any(a.world, (x) => x.flags && (x.flags.injectedMRNA || x.flags.injectedNucleus || x.gfp > 0.5)), 40),

  // --- new cells and organisms ---
  c('ch-cell-hela', 'cellbio', 'Immortal line', 'Put HeLa cells in the dish and let them divide.', (a) => alive(a.world, 'hela') >= 3, 25),
  c('ch-cell-tardigrade', 'cellbio', 'Survives anything', 'Add a tardigrade storage cell and heat the dish above 50 °C.', (a) => alive(a.world, 'tardigrade') > 0 && a.world.env.temp > 50, 40),
  c('ch-cell-thermus', 'micro', 'Hot spring', 'Grow Thermus aquaticus at 70 °C.', (a) => alive(a.world, 'thermus') > 0 && a.world.env.temp >= 65, 35),
  c('ch-cell-halo', 'micro', 'Life in brine', 'Keep Halobacterium alive in a very salty medium.', (a) => alive(a.world, 'halobacterium') > 0 && a.world.env.osm > 2000, 40),
  c('ch-cell-deino', 'micro', 'Radiation-proof', 'Add Deinococcus radiodurans to the dish.', (a) => alive(a.world, 'deinococcus') > 0, 25),
  c('ch-cell-purkinje', 'neuro', 'Most connected neuron', 'Inspect a Purkinje neuron.', (a) => a.selected() && a.selected().type === 'purkinje', 25),
  c('ch-cell-mega', 'neuro', 'Platelet factory', 'Add a megakaryocyte and some platelets.', (a) => alive(a.world, 'megakaryocyte') > 0 && alive(a.world, 'platelet') > 0, 25),
  c('ch-cell-chlamy', 'plant', 'Swimming alga', 'Add Chlamydomonas and give it light.', (a) => alive(a.world, 'chlamydomonas') > 0 && a.world.env.light > 200, 25),
  c('ch-cell-diatom', 'plant', 'Glass house', 'Add a diatom to the dish.', (a) => alive(a.world, 'diatom') > 0, 20),
  c('ch-cell-c4', 'plant', 'Carbon pump', 'Add a C4 bundle-sheath cell alongside mesophyll cells.', (a) => alive(a.world, 'bundleSheath') > 0 && alive(a.world, 'palisade') > 0, 30),

  // --- new diseases and medicines ---
  c('ch-dis-g6pd', 'pathology', 'Oxidant stress', 'Apply G6PD deficiency, then add hydrogen peroxide and watch haemolysis.', (a) => a.disease.has('g6pd') && a.world.env.mean('h2o2') > 0, 40),
  c('ch-dis-cdiff', 'pathology', 'After the antibiotic', 'Apply C. difficile colitis and see the enterocytes round up.', (a) => a.disease.has('cdiffcolitis'), 30),
  c('ch-dis-hpylori', 'pathology', 'The ulcer bug', 'Apply the Helicobacter peptic ulcer and treat it with omeprazole.', (a) => a.disease.has('pepticulcer') && a.world.env.mean('omeprazole') > 0, 40),
  c('ch-dis-graves', 'pathology', 'Receptor switched on', 'Apply Graves disease and look at the follicular cells.', (a) => a.disease.has('graves'), 30),
  c('ch-dis-osteo', 'pathology', 'Stop the osteoclasts', 'Apply osteoporosis and block resorption with denosumab.', (a) => a.disease.has('osteoporosis') && a.world.env.mean('denosumab') > 0, 45),
  c('ch-dis-stroke', 'pathology', 'Time is brain', 'Apply an ischaemic stroke and restore oxygen before the neurons are lost.', (a) => a.disease.has('stroke') && a.world.env.o2 > 60 && alive(a.world, 'pyramidal') > 0, 45),
  c('ch-dis-myeloma', 'pathology', 'One clone', 'Apply multiple myeloma and treat it with bortezomib.', (a) => a.disease.has('myeloma') && a.world.env.mean('bortezomib') > 0, 45),
  c('ch-dis-sle', 'pathology', 'Immune complexes', 'Apply lupus and suppress it with ciclosporin or prednisone.', (a) => a.disease.has('sle') && (a.world.env.mean('ciclosporin') > 0 || a.world.env.mean('prednisone') > 0), 40),
  c('ch-dis-asthma', 'pathology', 'Open the airway', 'Apply asthma and relieve the bronchoconstriction with salbutamol.', (a) => a.disease.has('asthma') && a.world.env.mean('salbutamol') > 0, 40),
  c('ch-dis-chlorosis', 'plant', 'Yellow leaves', 'Apply iron chlorosis to a leaf.', (a) => a.disease.has('ironchlorosis'), 25),
  c('ch-dis-finrot', 'plant', 'Check the water', 'Apply fin rot and read the ammonia in the laboratory panel.', (a) => a.disease.has('finrot') && visited(a, 'labs'), 30),

  // --- pharmacology ---
  c('ch-med-vre', 'pharm', 'Vancomycin fails', 'Treat VRE with vancomycin and show that it survives.', (a) => alive(a.world, 'vre') > 0 && a.world.env.mean('vancomycin') > 1e-6, 40),
  c('ch-med-colistin', 'pharm', 'Last resort', 'Kill a carbapenem-resistant organism with colistin.', (a) => a.world.env.mean('colistin') > 0 && alive(a.world, 'klebsiella') === 0 && a.world.deaths > 0, 45),
  c('ch-med-metro', 'pharm', 'Only in anaerobes', 'Use metronidazole on an anaerobe and show it spares aerobes.', (a) => a.world.env.mean('metronidazole') > 0 && alive(a.world, 'ecoli') > 0, 40),
  c('ch-med-aciclovir', 'pharm', 'Activated by the virus', 'Treat a herpes infection with aciclovir.', (a) => a.disease.has('coldsore') && a.world.env.mean('aciclovir') > 0, 40),
  c('ch-med-terbinafine', 'pharm', 'Squalene builds up', 'Treat a dermatophyte with terbinafine.', (a) => a.world.env.mean('terbinafine') > 0 && alive(a.world, 'dermatophyte') >= 0 && a.chemsAddedCount > 0, 35),
  c('ch-med-rituximab', 'pharm', 'Target CD20', 'Give rituximab and remove the B cells while plasma cells survive.', (a) => a.world.env.mean('rituximab') > 0 && alive(a.world, 'bcell') === 0 && alive(a.world, 'plasmaCell') > 0, 50),
  c('ch-med-rocuronium', 'pharm', 'Paralysis without anaesthesia', 'Block the neuromuscular junction with rocuronium.', (a) => a.world.env.mean('rocuronium') > 0 && alive(a.world, 'skeletalMuscle') > 0, 35),
  c('ch-med-sildenafil', 'pharm', 'Blue vision', 'Give sildenafil with photoreceptors in the dish and find the PDE6 side effect.', (a) => a.world.env.mean('sildenafil') > 0 && (alive(a.world, 'rod') > 0 || alive(a.world, 'cone') > 0), 40),
  c('ch-med-cotrim', 'pharm', 'Two steps in series', 'Use co-trimoxazole, which blocks two consecutive folate enzymes.', (a) => a.world.env.mean('cotrimoxazole') > 0, 30),
  c('ch-med-levo', 'pharm', 'Replace the hormone', 'Treat hypothyroidism with levothyroxine.', (a) => a.disease.has('hypothyroid') && a.world.env.mean('levothyroxine') > 0, 40),
];

export const QUIZZES2 = [
  { skill: 'cellbio', q: 'Why does FADH₂ yield less ATP than NADH?', opts: ['It carries fewer electrons', 'It enters at complex II, which pumps no protons', 'It is destroyed faster', 'It cannot cross the membrane'], a: 1, why: 'Complex II does not pump protons, so electrons from FADH₂ skip the first pumping site. That is the whole difference: about 1.5 ATP versus 2.5.' },
  { skill: 'cellbio', q: 'What does a FRAP plateau below 100% tell you?', opts: ['The laser was too weak', 'Some molecules are immobile', 'The cell died', 'Diffusion is faster than expected'], a: 1, why: 'Molecules anchored to the cytoskeleton or trapped in a complex never diffuse back into the bleached spot, so recovery stops short of the original intensity.' },
  { skill: 'cellbio', q: 'Which molecule triggers apoptosis when it leaves the mitochondrion?', opts: ['ATP synthase', 'Cytochrome c', 'Ubiquinone', 'Calcium'], a: 1, why: 'Cytochrome c carries electrons inside the intermembrane space; released into the cytosol it assembles the apoptosome with APAF-1 and caspase-9.' },
  { skill: 'cellbio', q: 'A cell is switched from glucose to galactose medium. What does that test?', opts: ['Glycolysis', 'Mitochondrial function', 'Membrane integrity', 'Protein synthesis'], a: 1, why: 'Galactose yields almost no net ATP from glycolysis, so the cell must respire. Cells with defective mitochondria die within days.' },
  { skill: 'chemistry', q: 'Why does the pKa of Tris buffer matter in the cold room?', opts: ['It does not change', 'It shifts about −0.03 per °C, so it becomes more alkaline when cold', 'It becomes acidic when cold', 'It stops buffering below 10 °C'], a: 1, why: 'A Tris buffer set to pH 7.4 at 25 °C is nearer pH 8.0 at 4 °C. Set the pH at the temperature you will use it.' },
  { skill: 'chemistry', q: 'What makes DMSO dangerous to handle carelessly?', opts: ['It is explosive', 'It carries dissolved substances through skin', 'It is radioactive', 'It freezes instantly'], a: 1, why: 'It crosses membranes freely and takes solutes with it — which is why you never handle it with contaminated gloves.' },
  { skill: 'micro', q: 'Why does penicillin do nothing against Mycoplasma?', opts: ['It is a virus', 'It has no peptidoglycan wall', 'It lives inside cells', 'It makes β-lactamase'], a: 1, why: 'Mycoplasma has no cell wall at all, so there is no transpeptidase for the drug to inhibit. This is intrinsic, not acquired, resistance.' },
  { skill: 'micro', q: 'How does VRE resist vancomycin?', opts: ['It pumps the drug out', 'It changes D-Ala-D-Ala to D-Ala-D-Lac', 'It destroys the drug with an enzyme', 'It hides inside cells'], a: 1, why: 'Vancomycin binds the substrate rather than an enzyme. Replacing the terminal alanine with lactate loses one hydrogen bond and about 1000-fold of affinity.' },
  { skill: 'micro', q: 'Why does refrigeration select for Listeria?', opts: ['It grows at 4 °C', 'It needs ice crystals', 'It cannot grow at 37 °C', 'It is a fungus'], a: 0, why: 'Listeria grows slowly at refrigerator temperature while most competitors stop — which is why ready-to-eat chilled foods are the classic source.' },
  { skill: 'micro', q: 'What is the practical meaning of a 3.32-cycle shift in qPCR?', opts: ['A doubling', 'A ten-fold difference in template', 'Failed amplification', 'Primer dimers'], a: 1, why: 'log₂(10) = 3.32, so with perfect doubling each ten-fold change in starting material shifts the Cq by about 3.3 cycles.' },
  { skill: 'immunology', q: 'Why does a second vaccine dose work better than the first?', opts: ['More antigen is given', 'Memory cells respond faster with higher-affinity IgG', 'The needle is bigger', 'The first dose is destroyed'], a: 1, why: 'Memory B and T cells are already expanded and class-switched, so the response starts in 1–3 days instead of 5–7, and the antibody is of far higher affinity.' },
  { skill: 'immunology', q: 'What does AID do in a germinal centre?', opts: ['Kills B cells', 'Mutates the antibody variable genes', 'Presents antigen', 'Makes complement'], a: 1, why: 'Activation-induced cytidine deaminase deliberately introduces mutations about a million-fold above the background rate, giving the variation that selection then acts on.' },
  { skill: 'immunology', q: 'Why are rituximab-treated patients still protected by old vaccines?', opts: ['The drug does not work', 'Plasma cells lack CD20 and survive', 'Antibodies are stored in the liver', 'Memory T cells make antibody'], a: 1, why: 'Rituximab targets CD20, which plasma cells have lost. Existing antibody titres are therefore maintained while the B-cell compartment is depleted.' },
  { skill: 'immunology', q: 'What causes the autoimmunity in IPEX syndrome?', opts: ['No thymus', 'No FOXP3 regulatory T cells', 'No antibodies', 'No complement'], a: 1, why: 'FOXP3 mutations remove regulatory T cells, so peripheral tolerance fails and multi-organ autoimmunity appears within months of birth.' },
  { skill: 'pharm', q: 'Why is omeprazole given before food?', opts: ['It tastes better', 'It needs acid-activated pumps to be working', 'Food destroys it', 'It irritates the stomach'], a: 1, why: 'It is a prodrug activated in the acid canaliculus and it only binds actively pumping proton pumps — so it must be present when a meal stimulates them.' },
  { skill: 'pharm', q: 'Why does gentamicin fail against anaerobes?', opts: ['They have no ribosomes', 'Its uptake needs oxygen-driven transport', 'They make β-lactamase', 'It is destroyed by bile'], a: 1, why: 'Aminoglycoside entry depends on an oxygen-dependent electron transport step. Without it the drug never reaches the ribosome.' },
  { skill: 'pharm', q: 'Why does aciclovir barely affect uninfected cells?', opts: ['It is diluted', 'Only the viral thymidine kinase activates it', 'It is too large', 'It binds plasma proteins'], a: 1, why: 'Human kinases phosphorylate it very poorly, so the active triphosphate forms almost exclusively inside infected cells.' },
  { skill: 'pharm', q: 'What does a prolonged field potential duration on a microelectrode array predict?', opts: ['Infection', 'Drug-induced QT prolongation', 'Low glucose', 'Cell death'], a: 1, why: 'A lengthened repolarisation usually means hERG (IKr) block, which in a patient is QT prolongation and a risk of torsades de pointes.' },
  { skill: 'pathology', q: 'In the adenoma–carcinoma sequence, which gene is lost first?', opts: ['TP53', 'APC', 'KRAS', 'SMAD4'], a: 1, why: 'APC loss releases β-catenin and starts the adenoma; KRAS, SMAD4 and TP53 follow over the next decade.' },
  { skill: 'pathology', q: 'Why does multiple myeloma break bone?', opts: ['The tumour eats it directly', 'Plasma cells drive osteoclasts through RANKL while osteoblasts are suppressed', 'Calcium is low', 'Vitamin D is high'], a: 1, why: 'Resorption is uncoupled from formation, so lytic lesions appear with no repair — which is why the bone scan is often normal and plain films are used.' },
  { skill: 'pathology', q: 'In G6PD deficiency, what actually damages the red cell?', opts: ['Low ATP', 'Oxidised haemoglobin forming Heinz bodies', 'Excess iron', 'Immune attack'], a: 1, why: 'Without NADPH, glutathione cannot be regenerated; oxidised haemoglobin precipitates and the spleen removes it, taking membrane with it.' },
  { skill: 'pathology', q: 'Why does a stroke penumbra matter?', opts: ['It is already dead', 'It is tissue that can still be saved by reperfusion', 'It causes bleeding', 'It is the clot itself'], a: 1, why: 'The core dies within minutes, but the penumbra survives on collateral flow for hours — which is the tissue thrombolysis and thrombectomy are trying to rescue.' },
  { skill: 'neuro', q: 'How does the parietal cell maintain stomach acid?', opts: ['By making HCl in a vesicle', 'With an H⁺/K⁺-ATPase against a million-fold gradient', 'By passive diffusion', 'By secreting pepsin'], a: 1, why: 'It is the steepest ion gradient in the body — pH 7.2 inside the cell, pH 0.8 in the lumen — and it costs a large fraction of the cell\'s ATP.' },
  { skill: 'neuro', q: 'Why is thyroid hormone stored outside the cell?', opts: ['It is toxic inside', 'Colloid holds months of supply as thyroglobulin', 'It cannot cross membranes', 'It is made by bacteria'], a: 1, why: 'The follicle lumen holds a large extracellular reservoir, which is unique among endocrine glands and is why hormone levels change slowly.' },
  { skill: 'plant', q: 'What problem do C4 plants solve?', opts: ['Too much water', 'Photorespiration', 'Too little light', 'Low nitrogen'], a: 1, why: 'They concentrate CO₂ around Rubisco in bundle-sheath cells, so the oxygenase reaction — which wastes up to a quarter of fixed carbon at 25 °C — is suppressed.' },
  { skill: 'plant', q: 'Why does iron chlorosis affect the youngest leaves first?', opts: ['They are thinner', 'Iron is immobile in the phloem', 'They get more light', 'They have fewer chloroplasts'], a: 1, why: 'The plant cannot move iron out of old leaves, so new growth suffers first — the opposite pattern to nitrogen deficiency.' },
  { skill: 'genetics', q: 'What does a mass difference of 71.04 Da between fragment ions mean?', opts: ['Glycine', 'Alanine', 'Water loss', 'A phosphate'], a: 1, why: 'That is the alanine residue mass. Reading consecutive differences in a tandem spectrum gives the peptide sequence directly.' },
  { skill: 'genetics', q: 'Why does the Ames test include rat liver S9?', opts: ['To feed the bacteria', 'Because many compounds are only mutagenic after liver metabolism', 'To sterilise the plate', 'To buffer the agar'], a: 1, why: 'Bacteria have no cytochrome P450 system. Without S9 the assay misses pro-mutagens that the liver activates.' },
  { skill: 'microscopy', q: 'What does the confocal pinhole actually do?', opts: ['Magnifies the image', 'Rejects out-of-focus light', 'Increases laser power', 'Filters wavelengths'], a: 1, why: 'It sits at a plane conjugate to the focus, so light from other depths is blocked — giving an optical section rather than a projection.' },
  { skill: 'microscopy', q: 'How does STORM beat the diffraction limit?', opts: ['Shorter wavelengths', 'Localising single molecules that blink one at a time', 'Stronger lenses', 'Electron beams'], a: 1, why: 'Diffraction limits where two simultaneous emitters can be separated. If only one molecule emits at a time, its centre can be fitted to about 20 nm.' },
];
