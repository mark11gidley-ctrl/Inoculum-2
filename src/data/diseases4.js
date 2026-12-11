// DISEASES — expansion pack 4. Same shape as diseases.js / diseases3.js.
// Values from Robbins, Guyton & Hall, Janeway, Murray, WHO, Tietz reference ranges,
// Hall & Giaccia and Kandel.
import { forEachCell, countCells, ringSpawn } from '../sim/disease.js';

const L = (name, value, unit, normal, src, note) => ({ name, value, unit, normal, src, note });
const d = (id, name, cat, o) => ({ id, name, cat, ...o });

// ============================ GENETIC AND METABOLIC ============================
export const GENETIC4 = [
  d('alpha1at', 'α1-antitrypsin deficiency', 'Genetic', {
    gene: 'SERPINA1 (chr 14q32)', inherit: 'Autosomal co-dominant (PiZZ most severe)',
    cause: 'A misfolded protease inhibitor that polymerises inside the hepatocyte instead of being secreted.',
    mechanism: 'Two diseases from one mutation. The lung has no inhibitor, so neutrophil elastase digests alveolar elastin unopposed and emphysema develops from the bases up. The liver has too much — polymers jam the ER and injure the hepatocyte.',
    visible: 'Hepatocytes fill with PAS-positive globules; alveolar walls thin and break down.',
    timeline: 'Emphysema from the fourth decade, two decades earlier in a smoker; liver disease can appear in infancy.',
    symptoms: 'Breathlessness, basal emphysema, neonatal jaundice, cirrhosis in later life.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'hepatocyte', (c) => { c.flags.a1atPolymer = true; }); forEachCell(world, 'alveolarII', (c) => { c.flags.noInhibitor = true; }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (c.flags.a1atPolymer) c.hookDmg = (c.hookDmg || 0) + 3e-6;
      if (c.flags.noInhibitor) c.hookDmg = (c.hookDmg || 0) + 8e-6;
    },
    labs: () => [
      L('α1-antitrypsin', 0.28, 'g/L', '1.0–2.0', 'tietz', 'protective threshold ≈ 0.5 g/L'),
      L('FEV₁ (% predicted)', 48, '%', '>80', 'guyton'),
      L('ALT', 96, 'U/L', '10–40', 'tietz'),
    ],
  }),
  d('phenylketonuria', 'Phenylketonuria', 'Genetic', {
    gene: 'PAH (chr 12q23)', inherit: 'Autosomal recessive',
    cause: 'Loss of phenylalanine hydroxylase, so phenylalanine cannot be converted to tyrosine.',
    mechanism: 'Phenylalanine accumulates to twenty times normal and competes with the other large neutral amino acids for the single transporter into the brain, starving it of the precursors for dopamine and serotonin. The damage is entirely preventable by diet.',
    visible: 'Neurons show reduced dendritic branching and impaired myelination.',
    timeline: 'Normal at birth; irreversible intellectual disability develops over the first years if untreated.',
    symptoms: 'Untreated: developmental delay, seizures, a musty odour, fair skin and hair.',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'pyramidal', (c) => { c.flags.pku = true; }),
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.pku) c.hookDmg = (c.hookDmg || 0) + 4e-6; },
    labs: () => [
      L('Plasma phenylalanine', 1210, 'µmol/L', '35–90', 'tietz', 'treatment target 120–360'),
      L('Plasma tyrosine', 28, 'µmol/L', '40–90', 'tietz'),
    ],
  }),
  d('hereditaryHemochromatosis', 'Hereditary haemochromatosis', 'Genetic', {
    gene: 'HFE C282Y (chr 6p22)', inherit: 'Autosomal recessive',
    cause: 'Failure of hepcidin signalling, so the gut keeps absorbing iron no matter how much the body holds.',
    mechanism: 'Without hepcidin, ferroportin stays open on enterocytes and macrophages. Iron accumulates where there is no way to excrete it, and free iron drives Fenton chemistry — hydroxyl radicals in liver, pancreas, heart and pituitary.',
    visible: 'Hepatocytes and islet cells fill with granular iron; fibrosis follows.',
    timeline: 'Decades. Men present in their forties; women later, because menstruation removes iron.',
    symptoms: 'Fatigue, joint pain, bronze skin, diabetes, cirrhosis, cardiomyopathy, impotence.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'hepatocyte', (c) => { c.flags.ironLoad = true; }); forEachCell(world, 'betaCell', (c) => { c.flags.ironLoad = true; }); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.ironLoad) c.hookDmg = (c.hookDmg || 0) + 5e-6; },
    labs: () => [
      L('Transferrin saturation', 78, '%', '20–45', 'tietz', '>45% in women, >50% in men prompts testing'),
      L('Serum ferritin', 1840, 'µg/L', '30–300', 'tietz'),
      L('Liver iron concentration', 310, 'µmol/g dry', '<36', 'robbins'),
    ],
  }),
  d('wilsonDisease', 'Wilson disease', 'Genetic', {
    gene: 'ATP7B (chr 13q14)', inherit: 'Autosomal recessive',
    cause: 'A failed copper transporter, so copper cannot be loaded onto caeruloplasmin or excreted in bile.',
    mechanism: 'Copper accumulates in the hepatocyte until it spills into the blood as free copper, which then deposits in the basal ganglia and cornea. Free copper catalyses radical formation and poisons mitochondria.',
    visible: 'Hepatocyte mitochondria become grossly abnormal; basal ganglia neurons degenerate.',
    timeline: 'Liver disease from age 5–20, neurological and psychiatric features usually later.',
    symptoms: 'Hepatitis or cirrhosis, tremor, dystonia, dysarthria, psychiatric change, Kayser–Fleischer rings.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'hepatocyte', (c) => { c.flags.copperLoad = true; }); forEachCell(world, 'dopaNeuron', (c) => { c.flags.copperLoad = true; }); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.copperLoad) c.hookDmg = (c.hookDmg || 0) + 6e-6; },
    labs: () => [
      L('Serum caeruloplasmin', 0.07, 'g/L', '0.20–0.60', 'tietz'),
      L('24-h urinary copper', 320, 'µg/24 h', '<40', 'tietz'),
      L('Hepatic copper', 410, 'µg/g dry', '<50', 'robbins'),
    ],
  }),
  d('mitochondrialMELAS', 'MELAS (mitochondrial myopathy)', 'Genetic', {
    gene: 'MT-TL1 m.3243A>G (mitochondrial DNA)', inherit: 'Maternal, with heteroplasmy',
    cause: 'A mutant transfer RNA that cripples synthesis of the thirteen proteins encoded by mitochondrial DNA.',
    mechanism: 'Each cell holds thousands of mitochondrial genomes, so the phenotype depends on the proportion that are mutant. Past a threshold near 70–90%, respiration fails in the tissues with the highest demand — brain, muscle, cochlea, retina.',
    visible: 'Muscle fibres fill with abnormal mitochondria; small vessel walls accumulate them too.',
    timeline: 'Onset in childhood or early adult life, with stroke-like episodes that do not follow arterial territories.',
    symptoms: 'Stroke-like episodes, seizures, migraine, deafness, diabetes, exercise intolerance, short stature.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'skeletalMuscle', (c) => { c.flags.melas = true; }); forEachCell(world, 'pyramidal', (c) => { c.flags.melas = true; }); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.melas) { c.atpScale = 0.45; c.hookDmg = (c.hookDmg || 0) + 7e-6; } },
    labs: () => [
      L('Resting lactate', 5.8, 'mmol/L', '0.5–2.2', 'tietz'),
      L('CSF lactate', 4.1, 'mmol/L', '1.1–2.4', 'tietz'),
      L('Blood heteroplasmy', 42, '%', '0', 'robbins', 'urine and muscle are usually far higher'),
    ],
  }),
  d('lysosomalGaucher', 'Gaucher disease', 'Genetic', {
    gene: 'GBA1 (chr 1q22)', inherit: 'Autosomal recessive',
    cause: 'Loss of glucocerebrosidase, so a membrane lipid cannot be broken down in the lysosome.',
    mechanism: 'Macrophages clearing dead cells cannot digest the glucosylceramide in their membranes, so it fills their lysosomes. The engorged cells crowd out marrow, swell the spleen and erode bone.',
    visible: 'Macrophages become large and wrinkled-looking, packed with striated lysosomes.',
    timeline: 'Type 1 presents from childhood to late adult life; the neuronopathic forms are rapid and fatal in infancy.',
    symptoms: 'Massive splenomegaly, anaemia, low platelets, bone pain and fractures.',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'macrophage', (c) => { c.flags.gaucher = true; c.r *= 1.6; }),
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.gaucher) { c.phagoBlocked = true; c.hookDmg = (c.hookDmg || 0) + 2e-6; } },
    labs: () => [
      L('Platelets', 62, '×10⁹/L', '150–400', 'tietz'),
      L('Haemoglobin', 96, 'g/L', '130–175', 'tietz'),
      L('Chitotriosidase', 4800, 'nmol/mL/h', '<150', 'robbins', 'tracks macrophage burden'),
    ],
  }),
  d('osteogenesisImperfecta', 'Osteogenesis imperfecta', 'Genetic', {
    gene: 'COL1A1 / COL1A2', inherit: 'Autosomal dominant (most types)',
    cause: 'A faulty type I collagen chain that poisons the whole triple helix it joins.',
    mechanism: 'Because the helix needs three chains, one bad chain ruins three-quarters of the molecules — which is why a dominant-negative mutation is far worse than simply making less. Bone forms but is mechanically weak.',
    visible: 'Osteoblasts lay down thin, disordered collagen; trabeculae are sparse.',
    timeline: 'Fractures from birth or early childhood, often reducing after puberty.',
    symptoms: 'Repeated fractures, blue sclerae, hearing loss, short stature, loose joints.',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'osteoblast', (c) => { c.flags.badCollagen = true; }),
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.badCollagen) c.matrixQuality = 0.3; },
    labs: () => [
      L('Bone mineral density Z-score', -3.4, 'SD', '>−2.0', 'robbins'),
      L('Serum calcium', 2.38, 'mmol/L', '2.20–2.60', 'tietz', 'normal — this is a matrix disease, not a mineral one'),
    ],
  }),
];

// ============================ INFECTIOUS ============================
export const INFECTIOUS4 = [
  d('tuberculosisActive', 'Active pulmonary tuberculosis', 'Infectious', {
    agent: 'Mycobacterium tuberculosis',
    cause: 'Inhaled bacilli taken up by alveolar macrophages that cannot kill them.',
    mechanism: 'The bacillus blocks phagosome–lysosome fusion and grows inside the cell meant to destroy it. T cells wall it off in a granuloma, and the centre dies into caseous necrosis. The cavity that forms opens into an airway, which is how it spreads.',
    visible: 'Macrophages fuse into giant cells around a necrotic centre, ringed by lymphocytes.',
    timeline: 'Weeks of cough before diagnosis; treatment takes six months because the bacilli divide every 24 hours and some barely at all.',
    symptoms: 'Cough over three weeks, haemoptysis, night sweats, weight loss, fever.',
    src: 'who',
    onApply: ({ world }, s) => { ringSpawn(world, 'mtb', world.size / 2, world.size / 2, 240, s.n ?? 30); forEachCell(world, 'alveolarMacrophage', (c) => { c.flags.tbInfected = true; }); },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (!c.flags.tbInfected) return;
      c.phagoBlocked = true;
      const burden = countCells(w, 'mtb');
      c.hookDmg = (c.hookDmg || 0) + 3e-6 * Math.min(3, burden / 30);
    },
    labs: () => [
      L('ESR', 68, 'mm/h', '<20', 'tietz'),
      L('Sputum smear', 2, 'grade 0–3', '0', 'who', '≥1 means highly infectious'),
      L('CD4 count', 540, 'cells/µL', '500–1500', 'janeway', 'low counts cause atypical disease'),
    ],
  }),
  d('sepsisGramNegative', 'Gram-negative sepsis', 'Infectious', {
    agent: 'Escherichia coli and other Gram-negative rods',
    cause: 'Lipopolysaccharide in the bloodstream triggering TLR4 on every monocyte and endothelial cell at once.',
    mechanism: 'The response, not the organism, causes the damage: TNF and IL-1 make endothelium leak and clot at the same time, nitric oxide collapses vascular tone, and mitochondria stop using the oxygen that is still arriving.',
    visible: 'Endothelial junctions open, neutrophils plug capillaries, and microthrombi form.',
    timeline: 'Hours. Each hour of delayed antibiotic raises mortality by several percent.',
    symptoms: 'Fever or hypothermia, confusion, low blood pressure, fast breathing, mottled skin, low urine output.',
    src: 'robbins',
    onApply: ({ world }, s) => { ringSpawn(world, 'ecoli', world.size / 2, world.size / 2, 300, s.n ?? 60); forEachCell(world, 'endothelial', (c) => { c.flags.leaky = true; }); },
    cellHook: (c, type, Lc, fx, dt, w) => {
      const burden = countCells(w, 'ecoli');
      if (c.flags.leaky && burden > 10) { c.permeable = true; c.hookDmg = (c.hookDmg || 0) + 1e-5 * Math.min(3, burden / 60); }
    },
    labs: () => [
      L('Lactate', 4.6, 'mmol/L', '0.5–2.2', 'tietz', '>2 defines septic shock with vasopressors'),
      L('White cell count', 19.4, '×10⁹/L', '4.0–11.0', 'tietz'),
      L('Procalcitonin', 18, 'µg/L', '<0.1', 'tietz'),
      L('Mean arterial pressure', 58, 'mmHg', '70–100', 'guyton'),
    ],
  }),
  d('cdiffColitis', 'Clostridioides difficile colitis', 'Infectious', {
    agent: 'Clostridioides difficile',
    cause: 'Antibiotics removing the commensal flora that normally keeps its spores from germinating.',
    mechanism: 'Toxins A and B glucosylate Rho GTPases, so the colonocyte cytoskeleton collapses and tight junctions open. The dead epithelium, fibrin and neutrophils form the pseudomembrane that gives it its old name.',
    visible: 'Colonocytes round up and detach; yellow plaques of fibrin and neutrophils cover the mucosa.',
    timeline: 'Days to weeks after antibiotics; recurrence in a quarter of patients because spores survive.',
    symptoms: 'Watery diarrhoea, cramping, fever; in severe cases ileus and colonic dilation.',
    src: 'murray',
    onApply: ({ world }, s) => { ringSpawn(world, 'clostridioides', world.size / 2, world.size / 2, 280, s.n ?? 40); forEachCell(world, 'enterocyte', (c) => { c.flags.toxinTarget = true; }); },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (!c.flags.toxinTarget) return;
      const burden = countCells(w, 'clostridioides');
      if (burden > 5) { c.actinLoss = true; c.hookDmg = (c.hookDmg || 0) + 8e-6 * Math.min(3, burden / 40); }
    },
    labs: () => [
      L('White cell count', 22.8, '×10⁹/L', '4.0–11.0', 'tietz', '>15 marks severe disease'),
      L('Albumin', 24, 'g/L', '35–50', 'tietz'),
      L('Creatinine', 148, 'µmol/L', '60–110', 'tietz'),
    ],
  }),
  d('candidemia', 'Invasive candidiasis', 'Infectious', {
    agent: 'Candida albicans and C. auris',
    cause: 'A line or gut translocation letting yeast into the bloodstream, usually in someone already critically ill.',
    mechanism: 'Candida switches from yeast to hyphae, which pierce epithelium and endothelium mechanically, and builds biofilm on any plastic surface. Inside biofilm it tolerates antifungals a thousandfold better.',
    visible: 'Yeast cells elongate into invading hyphae that cross cell layers directly.',
    timeline: 'Days; mortality near 40%, and it falls sharply if the line is removed early.',
    symptoms: 'Fever unresponsive to antibiotics, hypotension, endophthalmitis, skin lesions.',
    src: 'murray',
    onApply: ({ world }, s) => { ringSpawn(world, 'candida', world.size / 2, world.size / 2, 260, s.n ?? 35); forEachCell(world, 'endothelial', (c) => { c.flags.hyphaTarget = true; }); },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (!c.flags.hyphaTarget) return;
      const burden = countCells(w, 'candida');
      if (burden > 8) c.hookDmg = (c.hookDmg || 0) + 7e-6 * Math.min(3, burden / 35);
    },
    labs: () => [
      L('β-D-glucan', 184, 'pg/mL', '<60', 'murray'),
      L('Blood culture time to positive', 36, 'h', 'negative', 'clsi'),
      L('Platelets', 88, '×10⁹/L', '150–400', 'tietz'),
    ],
  }),
  d('malariaFalciparum', 'Falciparum malaria', 'Infectious', {
    agent: 'Plasmodium falciparum',
    cause: 'Parasites invading red cells and remodelling their surface.',
    mechanism: 'The parasite puts its own adhesion protein on the red cell, which then sticks to capillary endothelium and vanishes from the circulating blood — so the peripheral count understates the burden. Sequestration in the brain and placenta causes the severe syndromes.',
    visible: 'Red cells develop knobs and adhere to endothelium; capillaries pack with infected cells.',
    timeline: 'Fever 10–15 days after the bite; severe disease can develop within 24 hours.',
    symptoms: 'Fever, rigors, headache, jaundice, confusion or coma, dark urine, anaemia.',
    src: 'who',
    onApply: ({ world }, s) => { ringSpawn(world, 'plasmodiumRing', world.size / 2, world.size / 2, 300, s.n ?? 50); forEachCell(world, 'rbc', (c) => { c.flags.parasitised = Math.random() < 0.08; }); },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (!c.flags.parasitised) return;
      c.sticky = true;
      c.hookDmg = (c.hookDmg || 0) + 1.2e-5;
    },
    labs: () => [
      L('Parasitaemia', 8.4, '% of red cells', '0', 'who', '>5% defines severe malaria'),
      L('Haemoglobin', 68, 'g/L', '130–175', 'tietz'),
      L('Lactate', 5.2, 'mmol/L', '0.5–2.2', 'tietz'),
      L('Glucose', 2.6, 'mmol/L', '3.9–5.6', 'tietz', 'hypoglycaemia is common and treatable'),
    ],
  }),
  d('endocarditis', 'Infective endocarditis', 'Infectious', {
    agent: 'Staphylococcus aureus, viridans streptococci, enterococci',
    cause: 'Bacteria settling on a valve surface already damaged or roughened.',
    mechanism: 'Platelets and fibrin build a vegetation around the organisms, which hides them from neutrophils and from antibiotics — so weeks of high-dose intravenous treatment are needed. Pieces break off and embolise.',
    visible: 'Fibrin and platelets pile into a vegetation with bacteria living inside it.',
    timeline: 'Acute staphylococcal disease over days; subacute streptococcal disease over weeks to months.',
    symptoms: 'Fever, new murmur, splinter haemorrhages, splenomegaly, stroke or limb embolism.',
    src: 'murray',
    onApply: ({ world }, s) => { ringSpawn(world, 'staph', world.size / 2, world.size / 2, 200, s.n ?? 30); forEachCell(world, 'platelet', (c) => { c.flags.vegetation = true; }); },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (c.flags.vegetation) { c.sticky = true; c.drugShield = 0.8; }
    },
    labs: () => [
      L('Blood cultures positive', 3, 'of 3 sets', '0', 'clsi'),
      L('CRP', 142, 'mg/L', '<5', 'tietz'),
      L('Rheumatoid factor', 48, 'IU/mL', '<20', 'tietz', 'a minor Duke criterion'),
    ],
  }),
];

// ============================ SYSTEMIC ============================
export const SYSTEMIC4 = [
  d('ardsSystemic', 'Acute respiratory distress syndrome', 'Systemic', {
    cause: 'Diffuse alveolar injury from sepsis, aspiration, trauma or pancreatitis.',
    mechanism: 'Neutrophils and cytokines destroy the alveolar–capillary barrier, so protein-rich fluid floods alveoli that then collapse. Surfactant is inactivated by the plasma protein, which makes collapse self-reinforcing.',
    visible: 'Type 1 alveolar cells slough, hyaline membranes line the alveoli, neutrophils fill the spaces.',
    timeline: 'Within a week of the insult; fibroproliferation begins after about 7–10 days.',
    symptoms: 'Rapidly worsening breathlessness, low oxygen despite high inspired fractions, stiff lungs.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'alveolarType1', (c) => { c.flags.ardsInjury = true; }); forEachCell(world, 'alveolarII', (c) => { c.flags.surfactantLoss = true; }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (c.flags.ardsInjury) c.hookDmg = (c.hookDmg || 0) + 1.4e-5;
      if (c.flags.surfactantLoss) c.secretion = 0.2;
    },
    labs: () => [
      L('PaO₂/FiO₂ ratio', 120, 'mmHg', '>400', 'guyton', '≤100 is severe ARDS'),
      L('Static compliance', 24, 'mL/cmH₂O', '50–100', 'guyton'),
      L('Plateau pressure', 31, 'cmH₂O', '<30', 'guyton'),
    ],
  }),
  d('ckdProgression', 'Chronic kidney disease', 'Systemic', {
    cause: 'Any sustained loss of nephrons — most often diabetes or hypertension.',
    mechanism: 'Surviving glomeruli hyperfilter to compensate, which damages them in turn, so loss continues even after the original cause is removed. Phosphate retention and low calcitriol then drive bone and vascular disease.',
    visible: 'Glomeruli sclerose, podocytes detach, tubules atrophy and the interstitium fibroses.',
    timeline: 'Years. Progression is measured as the annual fall in eGFR, normally about 1 mL/min/1.73 m².',
    symptoms: 'Often silent until late: fatigue, itch, nausea, breathlessness, bone pain.',
    src: 'guyton',
    onApply: ({ world }) => { forEachCell(world, 'podocyte', (c) => { c.flags.hyperfiltering = true; }); forEachCell(world, 'proximalTubule', (c) => { c.flags.atrophy = true; }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (c.flags.hyperfiltering) c.hookDmg = (c.hookDmg || 0) + 4e-6;
      if (c.flags.atrophy) c.hookDmg = (c.hookDmg || 0) + 2e-6;
    },
    labs: () => [
      L('eGFR', 28, 'mL/min/1.73 m²', '>90', 'tietz', 'stage G4'),
      L('Urine albumin:creatinine', 186, 'mg/mmol', '<3', 'tietz'),
      L('Phosphate', 1.84, 'mmol/L', '0.80–1.50', 'tietz'),
      L('PTH', 38, 'pmol/L', '1.6–6.9', 'tietz'),
      L('Haemoglobin', 94, 'g/L', '130–175', 'tietz', 'erythropoietin deficiency'),
    ],
  }),
  d('heartFailureHFrEF', 'Heart failure with reduced ejection fraction', 'Systemic', {
    cause: 'Myocardial loss or sustained overload — most often infarction, hypertension or a cardiomyopathy.',
    mechanism: 'Reduced output activates the sympathetic and renin–angiotensin systems, which raise filling pressure and contractility in the short term and destroy the myocardium over years. Every drug that helps blocks one of those compensations.',
    visible: 'Cardiomyocytes elongate, sarcomeres disorganise, interstitial fibrosis spreads.',
    timeline: 'Years, punctuated by acute decompensations.',
    symptoms: 'Breathlessness on exertion and lying flat, swollen legs, fatigue, waking breathless at night.',
    src: 'guyton',
    onApply: ({ world }) => forEachCell(world, 'cardiomyocyte', (c) => { c.flags.failing = true; }),
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.failing) { c.contractility = 0.45; c.hookDmg = (c.hookDmg || 0) + 3e-6; } },
    labs: () => [
      L('Ejection fraction', 28, '%', '>50', 'guyton'),
      L('NT-proBNP', 4200, 'ng/L', '<125', 'tietz'),
      L('Sodium', 131, 'mmol/L', '135–145', 'tietz', 'low sodium predicts worse outcome'),
    ],
  }),
  d('cirrhosisPortal', 'Cirrhosis with portal hypertension', 'Systemic', {
    cause: 'Chronic liver injury of any cause — alcohol, viral hepatitis, fatty liver, autoimmune disease.',
    mechanism: 'Activated stellate cells lay down collagen that both strangles the sinusoids and separates hepatocytes from blood. Resistance rises, portal pressure follows, and collaterals open at the oesophagus where they bleed.',
    visible: 'Stellate cells become myofibroblasts; bands of collagen enclose nodules of regenerating hepatocytes.',
    timeline: 'Decades to compensated cirrhosis, then a few years to decompensation.',
    symptoms: 'Ascites, variceal bleeding, confusion, jaundice, easy bruising, muscle wasting.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'hepaticStellateActivated', (c) => { c.flags.fibrogenic = true; }); forEachCell(world, 'hepatocyte', (c) => { c.flags.isolated = true; }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (c.flags.fibrogenic) c.matrixOutput = 3;
      if (c.flags.isolated) { c.o2Supply = 0.5; c.hookDmg = (c.hookDmg || 0) + 3e-6; }
    },
    labs: () => [
      L('Platelets', 74, '×10⁹/L', '150–400', 'tietz', 'the earliest sign of portal hypertension'),
      L('Albumin', 26, 'g/L', '35–50', 'tietz'),
      L('INR', 1.8, 'ratio', '0.9–1.2', 'tietz'),
      L('Bilirubin', 68, 'µmol/L', '<21', 'tietz'),
      L('Hepatic venous pressure gradient', 16, 'mmHg', '<5', 'robbins', 'varices bleed above 12'),
    ],
  }),
  d('diabeticKetoacidosis', 'Diabetic ketoacidosis', 'Systemic', {
    cause: 'Absolute insulin deficiency with rising counter-regulatory hormones.',
    mechanism: 'Without insulin, fat is broken down unopposed and the liver converts the fatty acids to ketoacids faster than tissues use them. Glucose rises, drags water into the urine, and the resulting dehydration makes everything worse.',
    visible: 'Cells shrink as extracellular osmolality rises; neurons are at risk when it is corrected too fast.',
    timeline: 'Hours to a day or two; it resolves over 12–24 hours with fluid, insulin and potassium.',
    symptoms: 'Thirst, polyuria, vomiting, abdominal pain, deep sighing breathing, ketotic breath, drowsiness.',
    src: 'guyton',
    onApply: ({ world }) => { world.env.m.glucose = 32; world.env.m.pH = 7.08; forEachCell(world, 'betaCell', (c) => { c.flags.insulinAbsent = true; }); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.insulinAbsent) c.secretion = 0; },
    labs: () => [
      L('Glucose', 32, 'mmol/L', '3.9–5.6', 'tietz'),
      L('Arterial pH', 7.08, '', '7.35–7.45', 'tietz'),
      L('Bicarbonate', 7, 'mmol/L', '22–26', 'tietz'),
      L('β-hydroxybutyrate', 6.8, 'mmol/L', '<0.6', 'tietz'),
      L('Potassium', 5.4, 'mmol/L', '3.5–5.0', 'tietz', 'high in blood while the body is depleted'),
    ],
  }),
  d('multipleSclerosis', 'Multiple sclerosis', 'Systemic', {
    cause: 'Autoimmune attack on central nervous system myelin, with genetic and environmental contributions.',
    mechanism: 'T and B cells cross the blood–brain barrier and strip myelin from axons. A demyelinated axon conducts slowly or not at all, and once the axon itself is lost the disability becomes permanent.',
    visible: 'Oligodendrocytes die and myelin sheaths break up; microglia clear the debris; astrocytes scar.',
    timeline: 'Relapses lasting weeks with partial recovery, often becoming progressive after 10–20 years.',
    symptoms: 'Optic neuritis, numbness, weakness, double vision, imbalance, fatigue, heat sensitivity.',
    src: 'kandel',
    onApply: ({ world }) => { forEachCell(world, 'oligodendrocyte', (c) => { c.flags.demyelinating = true; }); forEachCell(world, 'microgliaActivated', (c) => { c.flags.clearing = true; }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (c.flags.demyelinating) c.hookDmg = (c.hookDmg || 0) + 9e-6;
      if (c.flags.clearing) c.phagoRate = 2.5;
    },
    labs: () => [
      L('CSF oligoclonal bands', 5, 'bands', '0', 'kandel', 'present in over 90%'),
      L('CSF white cells', 12, 'cells/µL', '<5', 'tietz'),
      L('Visual evoked potential latency', 138, 'ms', '<115', 'kandel'),
    ],
  }),
  d('rheumatoidArthritis', 'Rheumatoid arthritis', 'Systemic', {
    cause: 'Autoimmunity to citrullinated proteins in a genetically susceptible person, strongly worsened by smoking.',
    mechanism: 'The synovium becomes an invading tissue: fibroblasts proliferate, macrophages pour out TNF and IL-6, and the pannus erodes cartilage and bone from the joint margin inward.',
    visible: 'Synoviocytes pile up many layers deep, infiltrated by lymphocytes; osteoclasts cut into bone at the margin.',
    timeline: 'Weeks to months of symptoms; erosions can appear within the first two years, which is why treatment is started early.',
    symptoms: 'Symmetrical small joint pain and swelling, morning stiffness over an hour, fatigue, nodules.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'synoviocyteB', (c) => { c.flags.pannus = true; }); forEachCell(world, 'chondrocyte', (c) => { c.flags.eroding = true; }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (c.flags.pannus) c.divideBoost = 2;
      if (c.flags.eroding) c.hookDmg = (c.hookDmg || 0) + 6e-6;
    },
    labs: () => [
      L('Anti-CCP antibody', 184, 'U/mL', '<20', 'tietz', 'the most specific test'),
      L('CRP', 48, 'mg/L', '<5', 'tietz'),
      L('ESR', 54, 'mm/h', '<20', 'tietz'),
      L('Haemoglobin', 108, 'g/L', '130–175', 'tietz', 'anaemia of chronic disease'),
    ],
  }),
  d('radiationInjury', 'Acute radiation syndrome', 'Systemic', {
    cause: 'Whole-body exposure to penetrating ionising radiation.',
    mechanism: 'Dividing cells die first, so the syndrome follows the body\'s proliferation rates: marrow above 1 Gy, gut above 6 Gy, and the central nervous system above 20 Gy. Most of the DNA damage is caused by radicals from water, not by direct hits.',
    visible: 'Stem cell compartments empty; crypts and marrow are depleted while differentiated cells persist a while.',
    timeline: 'Nausea within hours, a deceptive latent period of days, then marrow failure at 2–4 weeks.',
    symptoms: 'Vomiting, then fever and bleeding from marrow failure; at higher doses, intractable diarrhoea.',
    src: 'hallgiaccia',
    onApply: ({ world }) => { forEachCell(world, 'hematopoieticStem', (c) => { c.flags.irradiated = true; }); forEachCell(world, 'intestinalStem', (c) => { c.flags.irradiated = true; }); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.irradiated) { c.divideBlocked = true; c.hookDmg = (c.hookDmg || 0) + 1.6e-5; } },
    labs: () => [
      L('Absolute lymphocyte count at 48 h', 0.4, '×10⁹/L', '1.0–4.0', 'hallgiaccia', 'the best early dose estimate'),
      L('Platelets at day 14', 42, '×10⁹/L', '150–400', 'tietz'),
      L('Estimated whole-body dose', 4.5, 'Gy', '0', 'hallgiaccia', 'LD50/60 without care is about 4 Gy'),
    ],
  }),
];

export const DISEASES4 = [...GENETIC4, ...INFECTIOUS4, ...SYSTEMIC4];
