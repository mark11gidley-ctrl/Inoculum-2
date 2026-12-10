// CHEMICAL LIBRARY — textbook reference data for the simulator.
// Concentrations are mol/L (M). D = diffusion coefficient in water (µm²/s, ~25-37 C).
// effects[]: { target, kind, ec50, n, emax, rate, cls, receptor, kingdoms, cond }
// Metabolic poisons are represented only by the cellular pathway they block, as in a pharmacology text.
const c = (id, name, cat, o) => ({ id, name, cat, D: 500, halfLife: Infinity, effects: [], ...o });

export const IONS_SALTS = [
  c('nacl', 'Sodium chloride (NaCl)', 'Ions & salts', {
    formula: 'NaCl', mw: 58.44, smiles: '[Na+].[Cl-]', D: 1610, src: 'pubchem',
    ions: { na: 1, cl: 1 }, osmI: 1.86,
    mechanism: 'Fully dissociates; raises extracellular Na+ and Cl- and the osmolarity of the medium (van t Hoff factor ~1.86 at physiological strength).',
    use: '0.9% w/v (154 mM) is isotonic saline. Hypertonic salt shrinks cells; sea water is ~470 mM NaCl.',
    hazard: 'Low hazard. Strongly hypertonic solutions dehydrate cells.',
  }),
  c('kcl', 'Potassium chloride (KCl)', 'Ions & salts', {
    formula: 'KCl', mw: 74.55, smiles: '[K+].[Cl-]', D: 1990, src: 'pubchem',
    ions: { k: 1, cl: 1 }, osmI: 1.86,
    mechanism: 'Raises extracellular K+, which shifts the K+ equilibrium potential toward zero and depolarises excitable cells (Nernst/GHK).',
    use: 'Classic demonstration that resting potential follows E_K. 40-140 mM depolarises neurons and muscle.',
    hazard: 'Depolarising; high extracellular K+ stops the heart (cardioplegia).',
  }),
  c('cacl2', 'Calcium chloride (CaCl2)', 'Ions & salts', {
    formula: 'CaCl2', mw: 110.98, smiles: '[Ca+2].[Cl-].[Cl-]', D: 1330, src: 'pubchem',
    ions: { ca: 1, cl: 2 }, osmI: 2.6,
    mechanism: 'Raises extracellular Ca2+, which stabilises membranes, supports cadherin adhesion and drives Ca2+ entry during excitation.',
    use: 'Normal plasma ionised Ca2+ is ~1.2 mM. Removing Ca2+ (see EDTA) detaches cultured cells.',
    hazard: 'Low hazard at physiological levels.',
  }),
  c('sucrose', 'Sucrose', 'Ions & salts', {
    formula: 'C12H22O11', mw: 342.3, D: 520, src: 'pubchem',
    smiles: 'OCC1OC(OC2(CO)OC(CO)C(O)C2O)C(O)C(O)C1O',
    osmI: 1,
    mechanism: 'Membrane-impermeant sugar: an ideal osmotic solute that stays outside animal cells, so it draws water out across the plasma membrane.',
    use: 'Osmotic control experiments and plasmolysis of plant cells; 0.3 M is roughly isotonic for animal cells.',
    hazard: 'None.',
  }),
  c('mannitol', 'Mannitol', 'Ions & salts', {
    formula: 'C6H14O6', mw: 182.17, D: 680, src: 'pubchem',
    smiles: 'OCC(O)C(O)C(O)C(O)CO', osmI: 1,
    mechanism: 'Impermeant sugar alcohol; an osmotic agent that pulls water out of cells and (clinically) out of brain tissue.',
    use: 'Osmotic shrinkage experiments; plant plasmolysis; clinically for raised intracranial pressure.',
    hazard: 'Low; large doses cause dehydration.',
  }),
];

export const BUFFERS = [
  c('hcl', 'Hydrochloric acid (HCl)', 'Buffers & indicators', {
    formula: 'HCl', mw: 36.46, smiles: 'Cl', D: 3300, src: 'pubchem',
    acid: 1, ions: { cl: 1 }, osmI: 1.8, neutralizes: 'naoh',
    mechanism: 'Strong acid: lowers pH of the medium. Cells are damaged outside their tolerated pH range (protein denaturation, loss of transport gradients).',
    use: 'Titrating medium pH; modelling gastric acid (pH 1.5-3.5).',
    hazard: 'Corrosive. In the simulator only the pH change on cells is modelled.',
  }),
  c('naoh', 'Sodium hydroxide (NaOH)', 'Buffers & indicators', {
    formula: 'NaOH', mw: 40.0, smiles: '[Na+].[OH-]', D: 2100, src: 'pubchem',
    acid: -1, ions: { na: 1 }, osmI: 1.8, neutralizes: 'hcl',
    mechanism: 'Strong base: raises pH. Alkaline pH saponifies lipids and denatures proteins.',
    use: 'Titrating medium pH back up; neutralising acid.',
    hazard: 'Corrosive. Modelled here only as a pH change.',
  }),
  c('pbs', 'Phosphate-buffered saline (PBS)', 'Buffers & indicators', {
    formula: 'NaCl + Na2HPO4/KH2PO4', mw: 0, D: 1500, src: 'sambrook',
    ions: { na: 0.15, cl: 0.14 }, buffer: 1, osmI: 1.8,
    mechanism: 'Isotonic salt solution with a 10 mM phosphate buffer (pKa 6.8/7.2) that resists pH change without CO2.',
    use: 'Washing cells and diluting samples outside an incubator; pH 7.4, ~290 mOsm/L.',
    hazard: 'None. Lacks nutrients, so it does not support growth for long.',
  }),
  c('bicarb', 'Sodium bicarbonate (NaHCO3)', 'Buffers & indicators', {
    formula: 'NaHCO3', mw: 84.01, smiles: '[Na+].OC([O-])=O', D: 1180, src: 'tietz',
    ions: { na: 1 }, buffer: 1.2, acid: -0.6, osmI: 1.8,
    mechanism: 'The main blood buffer: HCO3- + H+ <-> H2CO3 <-> CO2 + H2O. With a fixed pCO2 (5% CO2 incubator) it sets medium pH via Henderson-Hasselbalch (pKa 6.1).',
    use: 'Culture media contain 23-44 mM bicarbonate and need a CO2 incubator to hold pH 7.4.',
    hazard: 'Low.',
  }),
  c('phenolred', 'Phenol red (indicator)', 'Buffers & indicators', {
    formula: 'C19H14O5S', mw: 354.4, D: 450, src: 'sambrook',
    smiles: 'OC1=CC=C(C=C1)C1(OS(=O)(=O)C2=CC=CC=C12)C1=CC=C(O)C=C1',
    mechanism: 'pH indicator (transition pH 6.8-8.2): yellow when acidic, red-orange at pH 7.4, pink-purple when alkaline. It reports pH and does not change it.',
    use: 'Culture medium turning yellow means acid from cell metabolism or contamination.',
    hazard: 'None at indicator levels.', stainInfo: { color: [0.95, 0.3, 0.45], comp: 0, pHIndicator: true },
  }),
];

export const NUTRIENTS = [
  c('glucose', 'Glucose', 'Nutrients & metabolites', {
    formula: 'C6H12O6', mw: 180.16, D: 670, src: 'bionumbers',
    smiles: 'OCC1OC(O)C(O)C(O)C1O', glucose: 1, osmI: 1,
    mechanism: 'Taken up by GLUT transporters and burned by glycolysis (2 ATP) plus oxidative phosphorylation (~30 ATP total per glucose with O2).',
    use: 'Normal fasting blood glucose 3.9-5.6 mM (70-100 mg/dL); RPMI-1640 holds 11.1 mM.',
    hazard: 'None; chronic high glucose glycates proteins (HbA1c).',
  }),
  c('aminoacids', 'Amino acid mix', 'Nutrients & metabolites', {
    formula: 'mixed', mw: 0, D: 700, src: 'alberts', osmI: 1,
    mechanism: 'Substrates for protein synthesis; glutamine is also a major carbon and nitrogen source for cultured cells.',
    use: 'All culture media contain essential amino acids; glutamine 2 mM is typical.',
    hazard: 'None.',
  }),
  c('fattyacid', 'Fatty acids (palmitate)', 'Nutrients & metabolites', {
    formula: 'C16H32O2', mw: 256.42, D: 450, src: 'pubchem',
    smiles: 'CCCCCCCCCCCCCCCC(=O)O',
    mechanism: 'Beta-oxidised in mitochondria to acetyl-CoA; a dense fuel (~106 ATP per palmitate) used by heart and muscle.',
    use: 'Fuel source when glucose is scarce; stored in adipocyte lipid droplets.',
    hazard: 'Chronic excess is lipotoxic to beta cells.',
    effects: [{ target: 'mito', kind: 'none' }],
  }),
  c('atp', 'ATP (extracellular)', 'Nutrients & metabolites', {
    formula: 'C10H16N5O13P3', mw: 507.18, D: 350, src: 'pubchem',
    mechanism: 'Inside cells ATP is the energy currency; released outside it is a signal acting on P2X/P2Y purinergic receptors (platelet P2Y1, immune activation).',
    use: 'Intracellular ATP is 1-10 mM. Added outside, it signals rather than feeds the cell.',
    hazard: 'Low.',
    effects: [{ target: 'P2Y12', kind: 'agonist', receptor: 'P2Y1', ec50: 1e-5 }],
  }),
  c('lactate', 'Lactate', 'Nutrients & metabolites', {
    formula: 'C3H6O3', mw: 90.08, D: 1000, src: 'guyton',
    smiles: 'CC(O)C(=O)O', acid: 0.6, osmI: 1,
    mechanism: 'End product of anaerobic glycolysis; regenerates NAD+ so glycolysis can continue without O2. Accumulation acidifies the medium.',
    use: 'Normal blood lactate 0.5-2.2 mM; >4 mM signals shock or severe hypoxia.',
    hazard: 'Lactic acidosis at high levels.',
  }),
  c('ethanol', 'Ethanol', 'Nutrients & metabolites', {
    formula: 'C2H6O', mw: 46.07, D: 1240, src: 'pubchem', smiles: 'CCO', osmI: 1,
    mechanism: 'Small, membrane-permeant alcohol. At low levels it is metabolised by alcohol dehydrogenase; at high levels it disorders membrane lipids and denatures proteins.',
    use: 'Yeast fermentation product (tolerated to ~12-15% v/v). See 70% ethanol under lab reagents for disinfection.',
    hazard: 'Cytotoxic above a few percent.',
    effects: [{ target: 'membrane-lipid', kind: 'lyse', ec50: 1.5, n: 3, rate: 0.02 }],
  }),
];

export const HORMONES = [
  c('insulin', 'Insulin', 'Hormones', {
    formula: 'C257H383N65O77S6', mw: 5808, D: 150, halfLife: 300, src: 'guyton',
    mechanism: 'Binds the insulin receptor tyrosine kinase; moves GLUT4 vesicles to the membrane of muscle and fat cells, so glucose uptake rises and blood glucose falls. Also stops hepatic glucose output.',
    use: 'Fasting plasma insulin ~30-170 pM; therapeutic doses are in units (1 U ~ 34.7 ug).',
    hazard: 'Too much causes hypoglycaemia.',
    effects: [{ target: 'insulinR', kind: 'agonist', receptor: 'insulinR', ec50: 1e-10 }],
  }),
  c('glucagon', 'Glucagon', 'Hormones', {
    formula: 'C153H225N43O49S', mw: 3483, D: 170, halfLife: 360, src: 'guyton',
    mechanism: 'Gs-coupled receptor on hepatocytes raises cAMP, driving glycogen breakdown and gluconeogenesis, so blood glucose rises.',
    use: 'The counter-regulatory partner of insulin; given for severe hypoglycaemia.',
    hazard: 'Hyperglycaemia, nausea.',
    effects: [{ target: 'glucagonR', kind: 'agonist', receptor: 'glucagonR', ec50: 1e-10 }],
  }),
  c('adrenaline', 'Adrenaline (epinephrine)', 'Hormones', {
    formula: 'C9H13NO3', mw: 183.2, D: 600, halfLife: 120, src: 'gg',
    smiles: 'CNCC(O)c1ccc(O)c(O)c1',
    mechanism: 'Non-selective adrenoceptor agonist: beta1 speeds and strengthens the heart, beta2 relaxes airway smooth muscle, alpha1 constricts vessels. In fish melanophores alpha2 aggregates pigment.',
    use: 'Fight-or-flight hormone; first-line drug in anaphylaxis.',
    hazard: 'Tachycardia, hypertension, arrhythmia.',
    effects: [
      { target: 'betaAdrenergic', kind: 'agonist', receptor: 'betaAdrenergic', ec50: 3e-8 },
      { target: 'alpha1', kind: 'agonist', receptor: 'alpha1', ec50: 1e-7 },
      { target: 'alpha2', kind: 'agonist', receptor: 'alpha2', ec50: 5e-8 },
      { target: 'MC1R', kind: 'agonist', receptor: 'alpha2', ec50: 5e-8, kingdoms: ['animal'] },
    ],
  }),
  c('cortisol', 'Cortisol', 'Hormones', {
    formula: 'C21H30O5', mw: 362.5, D: 480, halfLife: 5400, src: 'guyton',
    mechanism: 'Steroid that enters cells and acts on the glucocorticoid receptor (GR), changing transcription: raises blood glucose, suppresses immune cells, breaks down protein.',
    use: 'Morning plasma cortisol 140-690 nM; the model for prednisone.',
    hazard: 'Chronic excess causes Cushing syndrome, immunosuppression, thin skin, osteoporosis.',
    effects: [{ target: 'GR', kind: 'agonist', receptor: 'GR', ec50: 2e-8 }],
  }),
  c('thyroxine', 'Thyroxine (T4)', 'Hormones', {
    formula: 'C15H11I4NO4', mw: 776.87, D: 300, halfLife: 604800, src: 'guyton',
    mechanism: 'Converted to T3, which binds nuclear thyroid receptors (TR) and raises transcription of metabolic genes, Na+/K+-ATPase among them, so basal metabolic rate and O2 use rise.',
    use: 'Plasma free T4 ~12-22 pM; half-life about 7 days.',
    hazard: 'Excess causes tachycardia, heat intolerance, weight loss.',
    effects: [{ target: 'TR', kind: 'agonist', receptor: 'TR', ec50: 1e-11 }],
  }),
  c('egf', 'Epidermal growth factor (EGF)', 'Hormones', {
    formula: 'C270H410N72O83S7', mw: 6222, D: 140, halfLife: 3600, src: 'alberts',
    mechanism: 'Binds EGFR, a receptor tyrosine kinase; the RAS-MAPK cascade pushes cells from G0 into the cell cycle and speeds wound closure.',
    use: 'Added to serum-free media at 10-100 ng/mL to drive proliferation.',
    hazard: 'Constitutive EGFR signalling drives several cancers.',
    effects: [{ target: 'EGFR', kind: 'agonist', receptor: 'EGFR', ec50: 2e-10 }],
  }),
];

export const NEUROTRANSMITTERS = [
  c('ach', 'Acetylcholine (ACh)', 'Neurotransmitters', {
    formula: 'C7H16NO2+', mw: 146.21, D: 600, halfLife: 2, src: 'kandel',
    smiles: 'CC(=O)OCC[N+](C)(C)C',
    mechanism: 'Opens the nicotinic ACh receptor (a cation channel) at the neuromuscular junction, depolarising the fibre and triggering contraction; muscarinic M3 receptors contract smooth muscle and drive secretion. Broken down in milliseconds by acetylcholinesterase.',
    use: 'Transmitter at every neuromuscular junction and all autonomic ganglia.',
    hazard: 'Excess causes cramping, bronchospasm and bradycardia.',
    effects: [
      { target: 'nAChR', kind: 'agonist', receptor: 'nAChR', ec50: 1e-6 },
      { target: 'M3', kind: 'agonist', receptor: 'M3', ec50: 3e-7 },
    ],
  }),
  c('dopamine', 'Dopamine', 'Neurotransmitters', {
    formula: 'C8H11NO2', mw: 153.18, D: 600, halfLife: 60, src: 'kandel',
    smiles: 'NCCc1ccc(O)c(O)c1',
    mechanism: 'Acts on D1-D5 G-protein-coupled receptors; D2 autoreceptors lower the firing of dopaminergic neurons. Loss of substantia nigra dopamine neurons causes Parkinson disease.',
    use: 'Reward, movement control, prolactin inhibition.',
    hazard: 'Too much D2 signalling is linked to psychosis.',
    effects: [{ target: 'D2', kind: 'agonist', receptor: 'D2', ec50: 1e-7 }],
  }),
  c('serotonin', 'Serotonin (5-HT)', 'Neurotransmitters', {
    formula: 'C10H12N2O', mw: 176.22, D: 600, halfLife: 120, src: 'kandel',
    smiles: 'NCCc1c[nH]c2ccc(O)cc12',
    mechanism: 'Acts on 5-HT receptors (mostly GPCRs, 5-HT3 is a channel); most body serotonin is in gut enterochromaffin cells and platelets.',
    use: 'Mood, gut motility, platelet aggregation, vasoconstriction.',
    hazard: 'Serotonin syndrome when several serotonergic drugs are combined.',
    effects: [{ target: 'protein', kind: 'agonist', receptor: '5HT', ec50: 1e-7, kingdoms: ['animal'] }],
  }),
  c('gaba', 'GABA', 'Neurotransmitters', {
    formula: 'C4H9NO2', mw: 103.12, D: 760, halfLife: 60, src: 'kandel',
    smiles: 'NCCCC(=O)O',
    mechanism: 'Opens GABA-A chloride channels; Cl- entry hyperpolarises the neuron, so it is the main inhibitory transmitter of the brain.',
    use: 'Target of benzodiazepines, barbiturates and many anaesthetics.',
    hazard: 'Excess inhibition causes sedation and respiratory depression.',
    effects: [{ target: 'Nav', kind: 'agonist', receptor: 'GABA-A', ec50: 3e-6, kingdoms: ['animal'] }],
  }),
  c('glutamate', 'Glutamate', 'Neurotransmitters', {
    formula: 'C5H9NO4', mw: 147.13, D: 760, halfLife: 30, src: 'kandel',
    smiles: 'NC(CCC(=O)O)C(=O)O',
    mechanism: 'Opens AMPA/NMDA ionotropic receptors (iGluR), letting Na+ and Ca2+ in; the main excitatory transmitter. Astrocytes clear it through GLT-1.',
    use: 'Synaptic transmission and plasticity (LTP).',
    hazard: 'Excitotoxicity: sustained Ca2+ entry kills neurons after stroke.',
    effects: [{ target: 'Nav', kind: 'agonist', receptor: 'iGluR', ec50: 2e-6, kingdoms: ['animal'] }],
  }),
  c('histamine', 'Histamine', 'Neurotransmitters', {
    formula: 'C5H9N3', mw: 111.15, D: 700, halfLife: 300, src: 'gg',
    smiles: 'NCCc1c[nH]cn1',
    mechanism: 'Released from mast cell and basophil granules; H1 receptors make endothelium leaky and contract bronchial smooth muscle, producing the wheal, flare and wheeze of allergy.',
    use: 'Allergy mediator; H2 receptors drive gastric acid secretion.',
    hazard: 'Massive release causes anaphylaxis.',
    effects: [{ target: 'H1', kind: 'agonist', receptor: 'H1', ec50: 1e-7 }],
  }),
];

export const PLANT_HORMONES = [
  c('auxin', 'Auxin (IAA)', 'Plant hormones', {
    formula: 'C10H9NO2', mw: 175.18, D: 600, halfLife: 7200, src: 'taiz',
    smiles: 'OC(=O)Cc1c[nH]c2ccccc12',
    mechanism: 'Binds TIR1/AFB, which degrades Aux/IAA repressors and switches on growth genes; polar transport by PIN carriers makes the gradients behind phototropism and gravitropism.',
    use: 'Cell elongation, root initiation in cuttings, apical dominance.',
    hazard: 'Synthetic auxins at high dose are herbicides (uncontrolled growth).',
    effects: [{ target: 'auxinR', kind: 'agonist', receptor: 'auxinR', ec50: 1e-7, kingdoms: ['plant'] }],
  }),
  c('gibberellin', 'Gibberellin (GA3)', 'Plant hormones', {
    formula: 'C19H22O6', mw: 346.37, D: 500, halfLife: 7200, src: 'taiz',
    mechanism: 'Binds GID1, degrading DELLA repressors; drives stem elongation, seed germination and alpha-amylase production in the aleurone.',
    use: 'Breaking seed dormancy; the "Green Revolution" wheat genes are GA-insensitive DELLAs.',
    hazard: 'Excess gives spindly, weak stems.',
    effects: [{ target: 'cellulose-wall', kind: 'agonist', receptor: 'GA', ec50: 1e-7, kingdoms: ['plant'] }],
  }),
  c('aba', 'Abscisic acid (ABA)', 'Plant hormones', {
    formula: 'C15H20O4', mw: 264.32, D: 520, halfLife: 5400, src: 'taiz',
    mechanism: 'Drought hormone: PYR/PYL receptors inhibit PP2C phosphatases, SnRK2 kinases open guard-cell anion channels, K+ and water leave and the stoma closes.',
    use: 'Classic demonstration of stomatal closure within minutes.',
    hazard: 'None to animals.',
    effects: [{ target: 'ABA-receptor', kind: 'agonist', receptor: 'ABA', ec50: 1e-7, kingdoms: ['plant'] }],
  }),
  c('ethylene', 'Ethylene', 'Plant hormones', {
    formula: 'C2H4', mw: 28.05, smiles: 'C=C', D: 1500, halfLife: 3600, src: 'taiz',
    mechanism: 'Gaseous hormone sensed by ETR1 receptors in the ER; triggers fruit ripening, leaf abscission and the triple response in seedlings.',
    use: 'One ripe banana ripens the others. Commercially applied to tomatoes and bananas.',
    hazard: 'Flammable gas; harmless to cells at signalling levels.',
    effects: [{ target: 'ethyleneR', kind: 'agonist', receptor: 'ethyleneR', ec50: 1e-8, kingdoms: ['plant'] }],
  }),
  c('cytokinin', 'Cytokinin (zeatin)', 'Plant hormones', {
    formula: 'C10H13N5O', mw: 219.24, D: 550, halfLife: 7200, src: 'taiz',
    mechanism: 'Binds AHK receptor histidine kinases; promotes cell division and shoot formation, delays leaf senescence. The auxin:cytokinin ratio decides root vs shoot in tissue culture.',
    use: 'Plant tissue culture and micropropagation.',
    hazard: 'None to animals.',
    effects: [{ target: 'cytokininR', kind: 'agonist', receptor: 'cytokininR', ec50: 1e-7, kingdoms: ['plant'] }],
  }),
];

export const CYTOSKELETON = [
  c('colchicine', 'Colchicine', 'Cytoskeleton drugs', {
    formula: 'C22H25NO6', mw: 399.44, D: 420, halfLife: 72000, src: 'gg',
    mechanism: 'Binds free tubulin dimers and blocks their addition to microtubules, so the mitotic spindle collapses and cells arrest in metaphase. Also blocks neutrophil migration, which is why it works in gout.',
    use: 'Karyotyping (arrests cells in metaphase for chromosome spreads); gout treatment.',
    hazard: 'Narrow therapeutic index; overdose causes multi-organ failure.',
    effects: [{ target: 'tubulin', kind: 'tubulinDepoly', ec50: 1e-7 }],
  }),
  c('taxol', 'Paclitaxel (Taxol)', 'Cytoskeleton drugs', {
    formula: 'C47H51NO14', mw: 853.9, D: 300, halfLife: 72000, src: 'gg',
    mechanism: 'Opposite trick: it stabilises microtubules so they cannot depolymerise, freezing the spindle and triggering the spindle-assembly checkpoint and apoptosis.',
    use: 'Breast, ovarian and lung cancer chemotherapy; also a cell-biology tool.',
    hazard: 'Neuropathy, neutropenia, hair loss - it also hits fast-dividing healthy cells.',
    effects: [{ target: 'tubulin', kind: 'tubulinStab', ec50: 1e-8 }],
  }),
  c('cytochalasin', 'Cytochalasin D', 'Cytoskeleton drugs', {
    formula: 'C30H37NO6', mw: 507.6, D: 380, halfLife: 36000, src: 'alberts',
    mechanism: 'Caps the barbed (+) end of actin filaments, so the actin network cannot grow. Cells stop crawling, lose stress fibres and fail cytokinesis - giving binucleate cells.',
    use: 'Standard tool to show that actin drives motility and the cleavage furrow.',
    hazard: 'Research chemical, cytotoxic.',
    effects: [{ target: 'actin', kind: 'actin', ec50: 2e-7 }],
  }),
];

// Classic pharmacology probes of bioenergetics and excitability. Each is listed only by the
// pathway step it blocks, as in Goodman & Gilman - no handling, sourcing or preparation information.
export const INHIBITORS = [
  c('cyanide', 'Cyanide (complex IV inhibitor)', 'Metabolic inhibitors', {
    formula: 'CN-', mw: 26.02, D: 2000, halfLife: 3600, src: 'gg', restricted: true,
    mechanism: 'Binds the ferric heme a3 of cytochrome c oxidase (complex IV), so the electron transport chain stops. Oxidative phosphorylation halts and cells must rely on glycolysis; cells with no mitochondria (red blood cells) are unaffected.',
    use: 'Textbook demonstration that neurons and heart depend on oxidative phosphorylation while red cells do not.',
    hazard: 'Highly toxic in reality - this simulator models only the block of complex IV in a dish.',
    effects: [{ target: 'mito', kind: 'complexIV', ec50: 1e-5 }],
  }),
  c('rotenone', 'Rotenone (complex I inhibitor)', 'Metabolic inhibitors', {
    formula: 'C23H22O6', mw: 394.42, D: 400, halfLife: 86400, src: 'gg', restricted: true,
    mechanism: 'Blocks electron transfer from complex I (NADH dehydrogenase) to ubiquinone. NADH cannot be reoxidised, so the chain stalls and reactive oxygen species rise; dopaminergic neurons are especially vulnerable.',
    use: 'Used experimentally to model Parkinson disease in the laboratory.',
    hazard: 'Toxic; a pesticide. Mechanism only is modelled here.',
    effects: [{ target: 'complexI', kind: 'complexI', ec50: 5e-8 }, { target: 'mito', kind: 'complexI', ec50: 2e-7 }],
  }),
  c('oligomycin', 'Oligomycin (ATP synthase inhibitor)', 'Metabolic inhibitors', {
    formula: 'C45H74O11', mw: 791.1, D: 300, halfLife: 86400, src: 'alberts',
    mechanism: 'Plugs the Fo proton channel of ATP synthase. Protons cannot flow back, so ATP synthesis stops and the proton-motive force builds up - the classic proof that the gradient drives ATP synthesis.',
    use: 'Standard reagent in Seahorse respirometry to measure ATP-linked respiration.',
    hazard: 'Cytotoxic research chemical.',
    effects: [{ target: 'mito', kind: 'atpSynthase', ec50: 1e-7 }],
  }),
  c('dnp', 'DNP (uncoupler)', 'Metabolic inhibitors', {
    formula: 'C6H4N2O5', mw: 184.11, D: 500, halfLife: 43200, src: 'gg', restricted: true,
    mechanism: 'A protonophore: it carries H+ across the inner mitochondrial membrane, collapsing the gradient. Electron transport races but makes no ATP - the energy leaves as heat.',
    use: 'Shows chemiosmotic coupling; brown fat does the same thing physiologically with UCP1.',
    hazard: 'Caused fatal hyperthermia when sold as a weight-loss drug in the 1930s; banned for human use.',
    effects: [{ target: 'mito', kind: 'uncouple', ec50: 3e-5 }],
  }),
  c('ttx', 'Tetrodotoxin (Nav blocker)', 'Metabolic inhibitors', {
    formula: 'C11H17N3O8', mw: 319.27, D: 400, halfLife: 86400, src: 'hille', restricted: true,
    mechanism: 'Plugs the outer pore of voltage-gated Na+ channels with sub-nanomolar affinity. No Na+ influx means no action potential, though the resting potential is unchanged.',
    use: 'The reagent that proved Na+ channels carry the action-potential upstroke; found in pufferfish.',
    hazard: 'Potent neurotoxin; modelled here only as a Na+-channel block.',
    effects: [{ target: 'Nav', kind: 'naBlock', ec50: 3e-9 }],
  }),
  c('ouabain', 'Ouabain (Na+/K+-ATPase inhibitor)', 'Metabolic inhibitors', {
    formula: 'C29H44O12', mw: 584.65, D: 350, halfLife: 86400, src: 'gg',
    mechanism: 'Binds the extracellular face of the Na+/K+ pump and locks it. Na+ builds up inside, the gradient runs down, the Na+/Ca2+ exchanger slows and intracellular Ca2+ rises - the same mechanism as digoxin.',
    use: 'Standard tool for measuring how much of a cell energy budget the pump consumes.',
    hazard: 'Cardiotoxic; related to the clinical drug digoxin.',
    effects: [{ target: 'NaK-ATPase', kind: 'pumpBlock', ec50: 1e-7 }],
  }),
  c('amanitin', 'alpha-Amanitin (RNA Pol II inhibitor)', 'Metabolic inhibitors', {
    formula: 'C39H54N10O14S', mw: 918.97, D: 300, halfLife: 86400, src: 'alberts', restricted: true,
    mechanism: 'Binds the bridge helix of RNA polymerase II, slowing translocation to almost zero. mRNA synthesis stops; existing proteins run out over hours to days, so hepatocytes die first.',
    use: 'Used in the laboratory to distinguish RNA polymerase I, II and III activities.',
    hazard: 'The lethal toxin of death-cap mushrooms; only its transcription block is modelled.',
    effects: [{ target: 'RNApolII', kind: 'transcription', ec50: 1e-8 }],
  }),
  c('botulinum', 'Botulinum toxin (SNARE protease)', 'Metabolic inhibitors', {
    formula: 'protein', mw: 150000, D: 80, halfLife: 604800, src: 'gg', restricted: true,
    mechanism: 'A zinc protease that cleaves SNARE proteins (SNAP-25, syntaxin or VAMP) in motor nerve terminals, so acetylcholine vesicles cannot fuse. The muscle gets no signal and stays flaccid until new terminals sprout.',
    use: 'Clinically for dystonia, spasticity, migraine and cosmetics, in picogram doses.',
    hazard: 'Extremely potent; modelled here only as a block of vesicle release at the synapse.',
    effects: [{ target: 'SNARE', kind: 'snare', ec50: 1e-12 }],
  }),
];

export const LAB_REAGENTS = [
  c('trypsin', 'Trypsin', 'Lab reagents', {
    formula: 'protein', mw: 23300, D: 120, halfLife: 3600, src: 'sambrook',
    mechanism: 'Serine protease that cuts after lysine and arginine, clipping the extracellular domains of cadherins and integrins so adherent cells round up and detach.',
    use: '0.05-0.25% trypsin-EDTA for 2-5 min at 37 C to passage adherent cell lines; stop with serum.',
    hazard: 'Over-digestion damages surface receptors and kills cells.',
    effects: [{ target: 'protein', kind: 'detach', ec50: 2e-6, kingdoms: ['animal'] }],
  }),
  c('edta', 'EDTA', 'Lab reagents', {
    formula: 'C10H16N2O8', mw: 292.24, D: 600, halfLife: Infinity, src: 'sambrook',
    smiles: 'OC(=O)CN(CC(=O)O)CCN(CC(=O)O)CC(=O)O',
    mechanism: 'Chelates divalent cations. Without Ca2+, cadherin junctions fall apart and integrins let go; it also stops Ca2+-dependent enzymes, which is why blood tubes with EDTA do not clot.',
    use: 'Cell dissociation with trypsin; purple-top blood tubes for full blood counts.',
    hazard: 'Prolonged exposure starves cells of Ca2+ and Mg2+.',
    effects: [{ target: 'protein', kind: 'detach', ec50: 5e-4, kingdoms: ['animal'] }],
  }),
  c('triton', 'Triton X-100', 'Lab reagents', {
    formula: 'C14H22O(C2H4O)n', mw: 625, D: 400, halfLife: Infinity, src: 'sambrook',
    mechanism: 'Non-ionic detergent: above its critical micelle concentration it dissolves membrane lipids into mixed micelles, so the plasma membrane is perforated and the cytoplasm leaks out.',
    use: '0.1-0.5% permeabilises fixed cells for intracellular antibody staining; 1% lyses cells outright.',
    hazard: 'Lyses any cell with a lipid membrane, including yours.',
    effects: [{ target: 'membrane-lipid', kind: 'lyse', ec50: 1.6e-4, n: 2, rate: 0.08 }],
  }),
  c('ethanol70', 'Ethanol 70%', 'Lab reagents', {
    formula: 'C2H6O (70% v/v)', mw: 46.07, D: 1240, halfLife: 600, src: 'block',
    mechanism: 'Denatures proteins and disorders membranes. 70% works better than absolute ethanol because water lets it penetrate before proteins coagulate on the surface.',
    use: 'Surface and skin disinfection; ineffective against bacterial endospores.',
    hazard: 'Flammable; kills bacteria, fungi and enveloped viruses in 30-60 s.',
    effects: [
      { target: 'membrane-lipid', kind: 'lyse', ec50: 4.0, n: 4, rate: 0.12 },
      { target: 'protein', kind: 'kill', ec50: 4.0, n: 4, rate: 0.02, kingdoms: ['bacteria', 'fungus', 'protist', 'archaea'] },
    ],
  }),
  c('bleach', 'Bleach (sodium hypochlorite)', 'Lab reagents', {
    formula: 'NaOCl', mw: 74.44, D: 1500, halfLife: 1800, src: 'block',
    acid: -0.3, ions: { na: 1, cl: 1 },
    mechanism: 'Hypochlorous acid oxidises thiol groups and iron-sulfur centres in proteins and damages nucleic acids, killing cells and spores alike. Neutrophils use the same chemistry through myeloperoxidase.',
    use: '1:10 household bleach decontaminates spills; sporicidal, unlike alcohol.',
    hazard: 'Corrosive; never mix with acids or ammonia.',
    effects: [
      { target: 'protein', kind: 'kill', ec50: 1e-3, n: 2, rate: 0.03 },
      { target: 'membrane-lipid', kind: 'lyse', ec50: 5e-3, n: 2, rate: 0.02 },
    ],
  }),
  c('h2o2', 'Hydrogen peroxide', 'Lab reagents', {
    formula: 'H2O2', mw: 34.01, smiles: 'OO', D: 1700, halfLife: 900, src: 'block',
    mechanism: 'Generates hydroxyl radicals through Fenton chemistry, which oxidise lipids, proteins and DNA. Catalase and peroxidases defend cells, so catalase-positive organisms resist low doses.',
    use: '3% as an antiseptic; micromolar doses as an oxidative-stress stimulus in research.',
    hazard: 'Oxidising; damages tissue at high strength.',
    effects: [
      { target: 'DNA', kind: 'dnaDamage', ec50: 1e-4 },
      { target: 'protein', kind: 'kill', ec50: 3e-3, n: 2, rate: 0.01 },
      { target: 'bact-DNA', kind: 'kill', ec50: 1e-3, n: 2, rate: 0.02 },
    ],
  }),
  c('formaldehyde', 'Formaldehyde (4% PFA)', 'Lab reagents', {
    formula: 'CH2O', mw: 30.03, smiles: 'C=O', D: 1500, halfLife: Infinity, src: 'sambrook',
    mechanism: 'Cross-links primary amines (lysine side chains) into methylene bridges, locking proteins in place. The cell stops dead but keeps its shape and antigens - the basis of fixation.',
    use: '4% paraformaldehyde for 10-15 min fixes cells for microscopy; formalin for histology.',
    hazard: 'Irritant and a carcinogen; always used in a fume hood.',
    effects: [{ target: 'protein', kind: 'fix', ec50: 0.3, n: 3 }],
  }),
];

// Stains. stainInfo.comp: 0 whole cell, 1 nucleus, 2 mitochondria, 3 granules/vacuole/chloroplast, 4 wall/membrane.
// stainInfo.channel sets a fluorescence channel (dapi, mito, gfp, pi).
export const STAINS = [
  c('trypanblue', 'Trypan blue', 'Stains', {
    formula: 'C34H24N6Na4O14S4', mw: 872.88, D: 300, halfLife: Infinity, src: 'sambrook',
    mechanism: 'A large azo dye that cannot cross an intact plasma membrane. Only cells with a broken membrane take it up, so blue cells are dead - the dye-exclusion test.',
    use: 'Counting viability on a haemocytometer; >90% unstained is a healthy culture.',
    hazard: 'Possible carcinogen; handle with gloves.',
    stainInfo: { color: [0.18, 0.28, 0.75], comp: 0 }, effects: [{ target: 'protein', kind: 'stain', ec50: 1e-5, cond: 'dead' }],
  }),
  c('pi', 'Propidium iodide (PI)', 'Stains', {
    formula: 'C27H34I2N4', mw: 668.4, D: 350, halfLife: Infinity, src: 'sambrook',
    mechanism: 'Membrane-impermeant intercalator: it slides between DNA base pairs and its fluorescence rises about 30-fold. Dead cells glow red; it also measures DNA content for cell-cycle analysis.',
    use: 'Flow-cytometry viability and DNA histograms (G1/S/G2 peaks).',
    hazard: 'Mutagenic (DNA binder).',
    stainInfo: { color: [0.95, 0.15, 0.35], comp: 1, channel: 'pi' }, effects: [{ target: 'DNA', kind: 'stain', ec50: 1e-6, cond: 'dead' }],
  }),
  c('methyleneblue', 'Methylene blue', 'Stains', {
    formula: 'C16H18ClN3S', mw: 319.85, D: 400, halfLife: Infinity, src: 'murray',
    mechanism: 'A basic (cationic) dye that binds acidic nucleic acids, so nuclei and bacterial cells stain deep blue. Living yeast reduce it to colourless leucomethylene blue, which is itself a viability test.',
    use: 'Simple stain for cheek cells, onion skin and bacterial smears.',
    hazard: 'Low; stains everything it touches.',
    stainInfo: { color: [0.2, 0.35, 0.85], comp: 1 }, effects: [{ target: 'DNA', kind: 'stain', ec50: 1e-5 }, { target: 'bact-DNA', kind: 'stain', ec50: 1e-5 }],
  }),
  c('iodine', 'Iodine (Lugol)', 'Stains', {
    formula: 'I2/KI', mw: 253.81, D: 1300, halfLife: Infinity, src: 'taiz',
    mechanism: 'Triiodide slips into the helix of amylose and turns blue-black; it also stains plant nuclei and cell walls pale yellow-brown.',
    use: 'Starch test in potato cells and leaves; also the mordant in Gram staining.',
    hazard: 'Irritant; stains skin.',
    stainInfo: { color: [0.15, 0.12, 0.3], comp: 3 }, effects: [{ target: 'starch', kind: 'stain', ec50: 1e-4 }, { target: 'cellulose-wall', kind: 'stain', ec50: 1e-3, emax: 0.4 }],
  }),
  c('gramstain', 'Gram stain (crystal violet set)', 'Stains', {
    formula: 'C25H30ClN3 + I2/KI + safranin', mw: 407.98, D: 400, halfLife: Infinity, src: 'murray',
    mechanism: 'Crystal violet-iodine complexes are trapped by thick peptidoglycan in Gram-positive walls and survive the alcohol wash (purple). Gram-negative walls are thin, lose the complex and take the safranin counterstain (pink). Mycobacteria resist both because of mycolic acid.',
    use: 'The first test run on almost any clinical isolate; it guides the initial antibiotic choice.',
    hazard: 'Low.',
    stainInfo: { color: [0.45, 0.2, 0.7], comp: 0, gram: true },
    effects: [{ target: 'peptidoglycan', kind: 'stain', ec50: 1e-5, kingdoms: ['bacteria'] }],
  }),
  c('dapi', 'DAPI', 'Stains', {
    formula: 'C16H15N5', mw: 277.33, D: 450, halfLife: Infinity, src: 'sambrook',
    mechanism: 'Binds the minor groove at AT-rich DNA and fluoresces blue (ex 358 nm, em 461 nm) about 20-fold more brightly when bound. Semi-permeant, so it labels live and fixed nuclei.',
    use: 'Universal nuclear counterstain in fluorescence microscopy; also shows mitochondrial nucleoids.',
    hazard: 'DNA binder; treat as mutagenic.',
    stainInfo: { color: [0.35, 0.5, 1], comp: 1, channel: 'dapi' },
    effects: [{ target: 'DNA', kind: 'stain', ec50: 1e-7 }, { target: 'bact-DNA', kind: 'stain', ec50: 1e-7 }],
  }),
  c('mitotracker', 'MitoTracker', 'Stains', {
    formula: 'rosamine dye', mw: 531.5, D: 400, halfLife: Infinity, src: 'sambrook',
    mechanism: 'A cationic dye drawn into mitochondria by their negative membrane potential (about -150 mV), then anchored by thiol reaction. Loss of staining means the membrane potential has collapsed.',
    use: 'Live imaging of the mitochondrial network; apoptosis and uncoupler assays.',
    hazard: 'Low; phototoxic under strong illumination.',
    stainInfo: { color: [1, 0.4, 0.2], comp: 2, channel: 'mito' },
    effects: [{ target: 'mito', kind: 'stain', ec50: 1e-7, cond: 'live' }],
  }),
  c('janusgreen', 'Janus green B', 'Stains', {
    formula: 'C30H31ClN6', mw: 511.06, D: 400, halfLife: Infinity, src: 'alberts',
    mechanism: 'A redox dye kept blue-green in mitochondria by cytochrome oxidase and reduced to colourless pink elsewhere; the historic way of making mitochondria visible in living cells.',
    use: 'The classical mitochondrial vital stain (1900s), still used in teaching labs.',
    hazard: 'Low.',
    stainInfo: { color: [0.25, 0.65, 0.55], comp: 2 }, effects: [{ target: 'mito', kind: 'stain', ec50: 1e-5, cond: 'live' }],
  }),
  c('sudan3', 'Sudan III', 'Stains', {
    formula: 'C22H16N4O', mw: 352.39, D: 350, halfLife: Infinity, src: 'alberts',
    mechanism: 'A fat-soluble (lysochrome) dye that simply dissolves into lipid droplets and stains them red-orange; it does not bind any specific molecule.',
    use: 'Showing fat droplets in adipocytes, liver (steatosis) and seeds.',
    hazard: 'Low.',
    stainInfo: { color: [0.95, 0.35, 0.1], comp: 3 }, effects: [{ target: 'membrane-lipid', kind: 'stain', ec50: 1e-5, emax: 0.8 }],
  }),
  c('he', 'Haematoxylin & eosin (H&E)', 'Stains', {
    formula: 'C16H14O6 + C20H6Br4Na2O5', mw: 302.28, D: 350, halfLife: Infinity, src: 'robbins',
    mechanism: 'Haematoxylin is basic and binds acidic nuclear chromatin (blue-purple); eosin is acidic and binds basic cytoplasmic proteins (pink). The contrast between the two is the basis of histopathology.',
    use: 'The default stain on virtually every tissue section cut in a hospital.',
    hazard: 'Low.',
    stainInfo: { color: [0.45, 0.25, 0.6], comp: 0 }, effects: [{ target: 'protein', kind: 'stain', ec50: 1e-5 }],
  }),
  c('gfp', 'GFP expression (reporter)', 'Stains', {
    formula: 'protein (238 aa)', mw: 26900, D: 90, halfLife: Infinity, src: 'alberts',
    mechanism: 'Green fluorescent protein from Aequorea victoria folds into a beta-barrel and makes its own chromophore, so a cell that transcribes the gene glows green (ex 488 nm, em 509 nm) with no added substrate.',
    use: 'Reporter for gene expression and protein localisation; Nobel Prize in Chemistry 2008.',
    hazard: 'None; it is a protein the cell makes itself.',
    stainInfo: { color: [0.3, 1, 0.4], comp: 0, channel: 'gfp' }, effects: [{ target: 'protein', kind: 'stain', ec50: 1e-7, cond: 'live' }],
  }),
];

export const CHEMICALS = [
  ...IONS_SALTS, ...BUFFERS, ...NUTRIENTS, ...HORMONES, ...NEUROTRANSMITTERS,
  ...PLANT_HORMONES, ...CYTOSKELETON, ...INHIBITORS, ...LAB_REAGENTS, ...STAINS,
];
