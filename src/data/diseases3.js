// DISEASES — expansion pack. Same shape as diseases.js/diseases2.js.
// Values from Robbins, Guyton & Hall, Harrison's, Janeway, Murray, WHO and Tietz reference ranges.
import { forEachCell, countCells, ringSpawn } from '../sim/disease.js';

const L = (name, value, unit, normal, src, note) => ({ name, value, unit, normal, src, note });
const d = (id, name, cat, o) => ({ id, name, cat, ...o });

// ============================ GENETIC ============================
export const GENETIC3 = [
  d('g6pd', 'G6PD deficiency', 'Genetic', {
    gene: 'G6PD (chr Xq28)', inherit: 'X-linked recessive',
    cause: 'Reduced glucose-6-phosphate dehydrogenase activity, the only source of NADPH in a red cell.',
    mechanism: 'Without NADPH, glutathione cannot be kept reduced. An oxidant drug, infection or fava beans then oxidises haemoglobin into Heinz bodies, the spleen bites them out, and the cells haemolyse.',
    visible: 'Red cells develop dark Heinz-body inclusions and are destroyed in waves after an oxidant challenge.',
    timeline: 'Haemolysis starts 1–3 days after exposure and settles in about a week as young cells replace old.',
    symptoms: 'Sudden jaundice, dark urine, back pain, pallor; neonatal jaundice.',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'rbc', (c) => { c.flags.g6pd = true; }),
    cellHook: (c, type, Lc, fx, dt) => {
      if (type.id !== 'rbc' || !c.flags.g6pd) return;
      const oxidant = (Lc.chems && (Lc.chems.h2o2 || 0) * 2e4 + (Lc.chems.methyleneblue || 0) * 5e3) || 0;
      if (oxidant > 0.02) c.hookDmg = (c.hookDmg || 0) + Math.min(4e-4, oxidant * 3e-4);
    },
    labs: () => [
      L('G6PD activity', 2.1, 'U/g Hb', '7–20', 'tietz', 'measure after the crisis — young cells give a falsely normal result'),
      L('Haemoglobin', 8.4, 'g/dL', '13.5–17.5', 'tietz'),
      L('Reticulocytes', 9.5, '%', '0.5–2.5', 'tietz'),
      L('Unconjugated bilirubin', 68, 'µmol/L', '<17', 'tietz'),
      L('Haptoglobin', 0.05, 'g/L', '0.3–2.0', 'tietz', 'consumed by free haemoglobin'),
    ],
  }),
  d('spherocytosis', 'Hereditary spherocytosis', 'Genetic', {
    gene: 'ANK1, SPTB, SLC4A1 (band 3)', inherit: 'usually autosomal dominant',
    cause: 'A defect in the proteins that tether the spectrin cytoskeleton to the red cell membrane.',
    mechanism: 'The membrane sheds in small vesicles each time the cell squeezes through the spleen, so surface area falls while volume stays. The cell becomes a sphere, loses deformability and is destroyed in the splenic cords.',
    visible: 'Red cells become small spheres with no central pallor and lyse at mild osmotic stress.',
    timeline: 'Lifelong; crises follow parvovirus B19 infection, which halts red cell production for a week.',
    symptoms: 'Anaemia, jaundice, splenomegaly, pigment gallstones.',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'rbc', (c) => { c.flags.spherocyte = true; c.sizeF = 0.9; c.lyseF = 0.78; c.lifespanS = Math.min(c.lifespanS, 18 * 86400); }),
    labs: () => [
      L('Haemoglobin', 10.5, 'g/dL', '13.5–17.5', 'tietz'),
      L('MCHC', 37.5, 'g/dL', '32–36', 'tietz', 'high MCHC is the clue'),
      L('Osmotic fragility (50% lysis)', 0.62, '% NaCl', '0.40–0.45', 'tietz'),
      L('Reticulocytes', 8.2, '%', '0.5–2.5', 'tietz'),
      L('EMA binding', 62, '% of normal', '>80', 'robbins', 'flow cytometry test of band 3'),
    ],
  }),
  d('pku', 'Phenylketonuria (PKU)', 'Genetic', {
    gene: 'PAH (chr 12q23.2)', inherit: 'autosomal recessive',
    cause: 'Phenylalanine hydroxylase cannot convert phenylalanine to tyrosine.',
    mechanism: 'Phenylalanine accumulates to 20 times normal and competes with other large neutral amino acids for the LAT1 transporter at the blood–brain barrier, starving the brain of tyrosine and tryptophan. Myelination fails and intellectual disability follows — entirely preventably.',
    visible: 'Neurons and oligodendrocytes under amino-acid stress; melanocytes make less pigment.',
    timeline: 'Normal at birth; irreversible damage over the first months without a low-phenylalanine diet.',
    symptoms: 'Developmental delay, seizures, musty odour, fair skin and hair — or nothing at all if treated from birth.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'melanocyte', (c) => { c.flags.lowPigment = true; }); forEachCell(world, 'oligodendrocyte', (c) => { c.flags.pkuStress = true; }); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.pkuStress) c.hookDmg = (c.hookDmg || 0) + 8e-7; },
    labs: () => [
      L('Plasma phenylalanine', 1250, 'µmol/L', '30–120', 'tietz', 'treatment target 120–360'),
      L('Plasma tyrosine', 28, 'µmol/L', '40–90', 'tietz'),
      L('Phe:Tyr ratio', 44, 'ratio', '<3', 'tietz', 'the newborn-screening discriminator'),
    ],
  }),
  d('huntington', 'Huntington disease', 'Genetic', {
    gene: 'HTT (chr 4p16.3), CAG repeat expansion', inherit: 'autosomal dominant',
    cause: 'More than about 39 CAG repeats, giving huntingtin an extended polyglutamine tract.',
    mechanism: 'The mutant protein aggregates and disrupts transcription, axonal transport and mitochondria. Medium spiny neurons of the striatum die first; the repeat lengthens between generations, so onset gets earlier down a family (anticipation).',
    visible: 'Striatal neurons accumulate inclusions and are progressively lost.',
    timeline: 'Onset typically 30–50 years, then 15–20 years of decline. Repeat length predicts onset age.',
    symptoms: 'Chorea, loss of coordination, personality change, depression, dementia.',
    src: 'robbins',
    onApply: ({ world }, s) => forEachCell(world, 'dopaNeuron', (c) => { c.flags.htt = true; c.flags.cag = s.cag ?? 45; }),
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.htt) c.hookDmg = (c.hookDmg || 0) + 2e-6 * ((c.flags.cag - 36) / 10); },
    labs: () => [
      L('CAG repeat length', 45, 'repeats', '<27 normal; 36–39 reduced penetrance', 'robbins'),
      L('Caudate volume', 62, '% of normal', '100', 'robbins', 'falls years before symptoms'),
    ],
  }),
  d('taysachs', 'Tay–Sachs disease', 'Genetic', {
    gene: 'HEXA (chr 15q23)', inherit: 'autosomal recessive',
    cause: 'Absent β-hexosaminidase A, the enzyme that degrades GM2 ganglioside.',
    mechanism: 'GM2 builds up inside lysosomes of neurons, which swell with storage material until the cell dies. The retina has no overlying ganglion cells at the fovea, so the choroid shows through as the cherry-red spot.',
    visible: 'Neurons swell with ballooned lysosomes and are lost.',
    timeline: 'Normal for 3–6 months, then relentless regression; death usually by age 4 in the infantile form.',
    symptoms: 'Loss of milestones, exaggerated startle, blindness, seizures, cherry-red macular spot.',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'motorNeuron', (c) => { c.flags.gm2 = true; }),
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.gm2) { c.sizeF = Math.min(1.5, (c.sizeF || 1) + dt * 2e-6); c.hookDmg = (c.hookDmg || 0) + 2.5e-6; } },
    labs: () => [
      L('Hexosaminidase A', 0.4, '% of total Hex', '50–70', 'tietz'),
      L('Total hexosaminidase', 118, '% of normal', '100', 'tietz', 'Hex B rises to compensate'),
    ],
  }),
  d('marfan', 'Marfan syndrome', 'Genetic', {
    gene: 'FBN1 (chr 15q21.1)', inherit: 'autosomal dominant',
    cause: 'Defective fibrillin-1, the scaffold protein of elastic microfibrils.',
    mechanism: 'Weak microfibrils both fail mechanically and release excess TGF-β, which they normally sequester. The aortic media degenerates, the lens zonules stretch and long bones overgrow.',
    visible: 'Fibroblasts lay down disorganised elastic fibres; smooth muscle in the vessel wall is lost.',
    timeline: 'Lifelong; aortic root dilates progressively, with dissection risk rising sharply above 5 cm.',
    symptoms: 'Tall stature, long fingers, lens dislocation, scoliosis, aortic root dilatation.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'fibroblast', (c) => { c.flags.fbn1 = true; }); forEachCell(world, 'smoothMuscle', (c) => { c.flags.mediaWeak = true; }); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.mediaWeak) c.hookDmg = (c.hookDmg || 0) + 1e-6 * (1 - (fx.antagonist.betaAdrenergic || 0) * 0.5); },
    labs: () => [
      L('Aortic root diameter', 46, 'mm', '<40', 'robbins', 'surgery usually considered at 50 mm'),
      L('Systemic score (Ghent)', 8, 'points', '<7 excludes', 'robbins'),
    ],
  }),
];

// ============================ INFECTIOUS ============================
export const INFECTIOUS3 = [
  d('pepticulcer', 'Peptic ulcer (Helicobacter pylori)', 'Infectious', {
    cause: 'Helicobacter pylori colonising the gastric mucus layer.',
    mechanism: 'Urease neutralises acid around the organism so it survives; CagA injected into epithelial cells disrupts junctions and drives inflammation. Acid then reaches unprotected mucosa and erodes it.',
    visible: 'Spiral bacteria swim through the mucus; parietal cells keep pumping acid into a damaged epithelium.',
    timeline: 'Decades of silent gastritis; ulcers heal in 4–8 weeks once the organism is eradicated.',
    symptoms: 'Burning epigastric pain, nausea, bleeding or perforation in severe cases.',
    src: 'murray',
    onApply: ({ world }, s) => ringSpawn(world, 'hpylori', world.size / 2, world.size / 2, 320, s.n ?? 40),
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (type.id !== 'parietal' && type.id !== 'chiefCell') return;
      const bugs = countCells(w, 'hpylori');
      if (bugs > 5) c.hookDmg = (c.hookDmg || 0) + 4e-6 * Math.min(3, bugs / 40) * (1 - (fx.antagonist.HKATPase || 0) * 0.7);
    },
    labs: () => [
      L('Urea breath test', 18, 'δ‰', '<4', 'murray', 'the non-invasive test of active infection'),
      L('Stool antigen', 1, 'positive/negative', 'negative', 'murray'),
      L('Haemoglobin', 11.8, 'g/dL', '13.5–17.5', 'tietz', 'chronic blood loss'),
    ],
  }),
  d('cdiffcolitis', 'Clostridioides difficile colitis', 'Infectious', {
    cause: 'C. difficile overgrowth after antibiotics remove the protective gut flora.',
    mechanism: 'Toxins A and B glucosylate Rho GTPases in colonocytes. The actin cytoskeleton collapses, tight junctions open, cells round up and die, and the sloughed debris forms the yellow pseudomembranes.',
    visible: 'Enterocytes round up and detach; commensal lactobacilli are gone.',
    timeline: 'Days to weeks after antibiotics; recurrence in 20–25% after the first episode.',
    symptoms: 'Watery diarrhoea, cramps, fever, raised white count; toxic megacolon if severe.',
    src: 'murray',
    onApply: ({ world }, s) => { forEachCell(world, 'lactobacillus', (c) => { c.alive = false; }); ringSpawn(world, 'cdiff', world.size / 2, world.size / 2, 350, s.n ?? 30); },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (type.id !== 'enterocyte' && type.id !== 'goblet') return;
      const bugs = countCells(w, 'cdiff');
      if (bugs > 3) { c.hookDmg = (c.hookDmg || 0) + 1.2e-5 * Math.min(3, bugs / 30); c.flags.rounded = true; }
    },
    labs: () => [
      L('Stool toxin PCR', 1, 'positive/negative', 'negative', 'murray'),
      L('White cell count', 19.5, '×10⁹/L', '4.0–11.0', 'tietz', '>15 marks severe disease'),
      L('Creatinine', 148, 'µmol/L', '60–110', 'tietz'),
      L('Albumin', 27, 'g/L', '35–50', 'tietz', 'protein-losing colopathy'),
    ],
  }),
  d('uti', 'Urinary tract infection', 'Infectious', {
    cause: 'Uropathogenic E. coli ascending from the perineum into the bladder.',
    mechanism: 'Type 1 pili bind mannose on the urothelium, the bacteria invade and form intracellular communities that resist flushing and antibiotics. Inflammation gives frequency, urgency and dysuria.',
    visible: 'Rod-shaped bacteria multiply among shed urothelial cells with neutrophils arriving.',
    timeline: 'Symptoms within a day or two; uncomplicated cystitis responds to 3 days of treatment.',
    symptoms: 'Burning on passing urine, frequency, urgency, suprapubic pain; fever and loin pain if the kidney is involved.',
    src: 'murray',
    onApply: ({ world }, s) => { ringSpawn(world, 'ecoli', world.size / 2, world.size / 2, 300, s.n ?? 50); ringSpawn(world, 'neutrophil', world.size / 2, world.size / 2, 420, 8); },
    labs: () => [
      L('Urine leukocyte esterase', 1, 'positive/negative', 'negative', 'tietz'),
      L('Urine nitrite', 1, 'positive/negative', 'negative', 'tietz', 'Gram-negatives reduce nitrate'),
      L('Urine white cells', 85, 'per µL', '<10', 'tietz'),
      L('Urine culture', 100000, 'CFU/mL', '<10 000', 'murray', '≥10⁵ CFU/mL is significant'),
    ],
  }),
  d('lyme', 'Lyme disease', 'Infectious', {
    cause: 'Borrelia burgdorferi transmitted by an Ixodes tick bite.',
    mechanism: 'Spirochetes spread through connective tissue, producing the expanding erythema migrans rash, then disseminate to joints, heart and nervous system. Much of the damage is the immune response to persisting antigen.',
    visible: 'Long corkscrew bacteria move through tissue ahead of the immune cells.',
    timeline: 'Rash 3–30 days after the bite; carditis and neuropathy weeks later; arthritis months later.',
    symptoms: 'Target-shaped rash, fever, facial palsy, heart block, large-joint arthritis.',
    src: 'murray',
    onApply: ({ world }, s) => ringSpawn(world, 'borrelia', world.size / 2, world.size / 2, 300, s.n ?? 20),
    labs: () => [
      L('Lyme ELISA', 1, 'positive/negative', 'negative', 'cdc', 'confirm with immunoblot'),
      L('IgG immunoblot bands', 6, 'of 10', '<5 negative', 'cdc'),
      L('ESR', 34, 'mm/h', '<20', 'tietz'),
    ],
  }),
  d('viralgastro', 'Viral gastroenteritis (norovirus)', 'Infectious', {
    cause: 'Norovirus, spread by vomit aerosols, contaminated food and surfaces.',
    mechanism: 'Infects enterocytes at the villus tips, blunting the villi and impairing absorption while NSP-like effects drive secretion. Under 20 virions are an infectious dose.',
    visible: 'Enterocytes at the villus tip die and detach; the dish empties of absorptive cells.',
    timeline: 'Incubation 12–48 h, illness 24–60 h, shedding for weeks afterwards.',
    symptoms: 'Sudden vomiting, watery diarrhoea, cramps, low-grade fever.',
    src: 'murray',
    onApply: ({ world, reg }, s) => ringSpawn(world, 'norovirus', world.size / 2, world.size / 2, 260, s.n ?? 120),
    labs: () => [
      L('Stool norovirus PCR', 1, 'positive/negative', 'negative', 'cdc'),
      L('Sodium', 133, 'mmol/L', '135–145', 'tietz'),
      L('Urea', 9.8, 'mmol/L', '2.5–7.0', 'tietz', 'pre-renal from dehydration'),
    ],
  }),
  d('coldsore', 'Herpes labialis (cold sore)', 'Infectious', {
    cause: 'Reactivation of herpes simplex virus 1 from the trigeminal ganglion.',
    mechanism: 'Latent viral genomes sit as episomes in sensory neurons. Stress, ultraviolet light or fever restart lytic transcription; virions travel down the axon and destroy keratinocytes, giving the vesicle.',
    visible: 'Keratinocytes balloon and fuse into multinucleated cells, then lyse.',
    timeline: 'Tingling for hours, vesicles for 2–3 days, crusting and healing by day 8–10.',
    symptoms: 'Burning and tingling, then a cluster of painful vesicles on the lip border.',
    src: 'murray',
    onApply: ({ world }, s) => ringSpawn(world, 'hsv1', world.size / 2, world.size / 2, 220, s.n ?? 150),
    labs: () => [
      L('HSV-1 PCR from swab', 1, 'positive/negative', 'negative', 'murray'),
      L('HSV-1 IgG', 1, 'positive/negative', 'positive in ~65% of adults', 'cdc'),
    ],
  }),
  d('cryptomeningitis', 'Cryptococcal meningitis', 'Infectious', {
    cause: 'Cryptococcus neoformans, almost always with CD4 counts below 100 cells/µL.',
    mechanism: 'The polysaccharide capsule blocks phagocytosis and complement. Yeasts multiply in the subarachnoid space and block cerebrospinal fluid outflow, so pressure rises — which is what kills, as much as the infection.',
    visible: 'Thickly encapsulated yeasts multiply while macrophages fail to engulf them.',
    timeline: 'Subacute over 1–2 weeks; induction treatment runs 2 weeks, with repeated lumbar punctures for pressure.',
    symptoms: 'Headache, fever, confusion, visual loss; neck stiffness is often absent.',
    src: 'murray',
    onApply: ({ world }, s) => { ringSpawn(world, 'cryptococcus', world.size / 2, world.size / 2, 300, s.n ?? 25); ringSpawn(world, 'macrophage', world.size / 2, world.size / 2, 380, 6); },
    labs: () => [
      L('CSF cryptococcal antigen', 1024, 'titre', 'negative', 'murray', 'titre tracks fungal burden'),
      L('CSF opening pressure', 34, 'cm H₂O', '<20', 'robbins', 'drainage improves survival'),
      L('CD4 count', 42, 'cells/µL', '500–1500', 'janeway'),
      L('CSF white cells', 12, 'per µL', '<5', 'tietz', 'strikingly few, because immunity is absent'),
    ],
  }),
  d('aspergillosis', 'Invasive aspergillosis', 'Infectious', {
    cause: 'Inhaled Aspergillus fumigatus conidia in a neutropenic or transplant patient.',
    mechanism: 'Without neutrophils, conidia germinate into hyphae that grow straight through alveolar walls into blood vessels, causing thrombosis and infarction of the lung — the halo and air-crescent signs on CT.',
    visible: 'Branching hyphae spread between alveolar cells while almost no neutrophils arrive.',
    timeline: 'Days to weeks of neutropenia; mortality 30–50% even with treatment.',
    symptoms: 'Fever unresponsive to antibiotics, pleuritic chest pain, haemoptysis, breathlessness.',
    src: 'murray',
    onApply: ({ world }, s) => { forEachCell(world, 'neutrophil', (c) => { c.alive = false; }); ringSpawn(world, 'aspergillus', world.size / 2, world.size / 2, 280, s.n ?? 20); },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (type.id !== 'alveolarI' && type.id !== 'alveolarII' && type.id !== 'endothelial') return;
      const fungi = countCells(w, 'aspergillus');
      if (fungi > 2) c.hookDmg = (c.hookDmg || 0) + 8e-6 * Math.min(3, fungi / 20);
    },
    labs: () => [
      L('Serum galactomannan', 1.8, 'index', '<0.5', 'murray'),
      L('Neutrophils', 0.2, '×10⁹/L', '2.0–7.5', 'tietz', 'the risk factor itself'),
      L('β-D-glucan', 210, 'pg/mL', '<60', 'murray'),
    ],
  }),
  d('toxoplasmosis', 'Toxoplasmosis', 'Infectious', {
    cause: 'Toxoplasma gondii from undercooked meat, cat faeces or transplacental spread.',
    mechanism: 'Tachyzoites invade any nucleated cell and replicate in a vacuole that resists lysosomal fusion. Immunity converts them to dormant tissue cysts; if immunity fails, they reactivate — typically as brain abscesses.',
    visible: 'Crescent-shaped parasites divide inside host cells until the cell bursts.',
    timeline: 'Primary infection is usually silent; reactivation occurs when CD4 counts fall below 100/µL.',
    symptoms: 'Glands and fatigue in primary infection; headache, focal deficits and seizures on reactivation; severe fetal damage in congenital infection.',
    src: 'murray',
    onApply: ({ world }, s) => ringSpawn(world, 'toxoplasma', world.size / 2, world.size / 2, 260, s.n ?? 30),
    labs: () => [
      L('Toxoplasma IgG', 1, 'positive/negative', 'negative', 'murray'),
      L('Toxoplasma IgM', 0, 'positive/negative', 'negative', 'murray', 'positive only in recent infection'),
      L('CD4 count', 68, 'cells/µL', '500–1500', 'janeway'),
    ],
  }),
  d('giardiasis', 'Giardiasis', 'Infectious', {
    cause: 'Giardia lamblia cysts swallowed in contaminated water.',
    mechanism: 'Trophozoites attach to the duodenal lining with a ventral disc, shortening microvilli and causing a diffuse brush-border enzyme deficiency. Fat and lactose are then malabsorbed.',
    visible: 'Pear-shaped flagellates swim and attach over the epithelium.',
    timeline: 'Incubation 1–2 weeks; untreated illness can persist for months.',
    symptoms: 'Greasy, foul diarrhoea, bloating, weight loss, lactose intolerance after the infection clears.',
    src: 'murray',
    onApply: ({ world }, s) => ringSpawn(world, 'giardia', world.size / 2, world.size / 2, 300, s.n ?? 35),
    cellHook: (c, type, Lc, fx, dt, w) => { if (type.id === 'enterocyte' && countCells(w, 'giardia') > 5) c.hookDmg = (c.hookDmg || 0) + 2e-6; },
    labs: () => [
      L('Stool antigen (EIA)', 1, 'positive/negative', 'negative', 'murray'),
      L('Faecal fat', 14, 'g/24 h', '<7', 'tietz', 'malabsorption'),
      L('Albumin', 33, 'g/L', '35–50', 'tietz'),
    ],
  }),
];

// ============================ CANCER, METABOLIC, NEURO, ORGAN ============================
export const SYSTEMIC3 = [
  d('colorectal', 'Colorectal cancer (adenoma–carcinoma sequence)', 'Cancer', {
    gene: 'APC → KRAS → SMAD4 → TP53', inherit: 'mostly sporadic; FAP and Lynch are inherited',
    cause: 'Stepwise mutation of a colonic crypt stem cell over 10–20 years.',
    mechanism: 'Losing APC releases β-catenin, so the crypt makes an adenoma. KRAS then drives growth, SMAD4 loss removes TGF-β restraint and TP53 loss permits invasion. Each step adds a capability; none alone is enough.',
    visible: 'Crypt cells divide out of their niche, pile up and lose their orderly arrangement.',
    timeline: 'Adenoma to carcinoma takes about a decade — the window colonoscopy exploits.',
    symptoms: 'Change in bowel habit, rectal bleeding, iron-deficiency anaemia, obstruction.',
    src: 'hallgiaccia',
    onApply: ({ world }, s) => { const n = s.n ?? 12; ringSpawn(world, 'stemCell', world.size / 2, world.size / 2, 150, n, { flags: { apcLoss: true, krasMut: true } }); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags && c.flags.apcLoss) { c.divBoost = 2.4; c.flags.ignoreContact = true; } },
    labs: () => [
      L('Faecal immunochemical test', 142, 'µg Hb/g', '<10', 'tietz'),
      L('Haemoglobin', 10.2, 'g/dL', '13.5–17.5', 'tietz'),
      L('CEA', 18.4, 'µg/L', '<5', 'tietz', 'for monitoring, not diagnosis'),
      L('Ferritin', 9, 'ng/mL', '30–300', 'tietz'),
    ],
  }),
  d('myeloma', 'Multiple myeloma', 'Cancer', {
    gene: 'IGH translocations, MYC, del(17p)', inherit: 'acquired',
    cause: 'A single plasma-cell clone expands in the bone marrow.',
    mechanism: 'The clone secretes one identical immunoglobulin (the paraprotein) and drives osteoclasts through RANKL while suppressing osteoblasts, so bone is destroyed without repair. Light chains damage the kidney and normal antibody production collapses.',
    visible: 'Plasma cells crowd the marrow; osteoclasts multiply and eat into bone.',
    timeline: 'Preceded for years by MGUS, which progresses at about 1% per year.',
    symptoms: 'Bone pain, fractures, anaemia, infections, renal failure, hypercalcaemia (the CRAB features).',
    src: 'hallgiaccia',
    onApply: ({ world }, s) => { ringSpawn(world, 'plasmaCell', world.size / 2, world.size / 2, 200, s.n ?? 25, { flags: { clonal: true } }); ringSpawn(world, 'osteoclast', world.size / 2, world.size / 2, 320, 8); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (c.flags && c.flags.clonal) c.divBoost = 1.8;
      if (type.id === 'osteocyte' || type.id === 'osteoblast') c.hookDmg = (c.hookDmg || 0) + 3e-6 * (1 - (fx.antagonist.RANK || 0));
    },
    labs: () => [
      L('Serum paraprotein (IgG)', 42, 'g/L', 'none', 'tietz'),
      L('Free light chain ratio', 86, 'κ:λ', '0.26–1.65', 'tietz'),
      L('Calcium (corrected)', 2.92, 'mmol/L', '2.20–2.60', 'tietz'),
      L('Creatinine', 198, 'µmol/L', '60–110', 'tietz'),
      L('Haemoglobin', 9.1, 'g/dL', '13.5–17.5', 'tietz'),
      L('Marrow plasma cells', 48, '%', '<5', 'robbins'),
    ],
  }),
  d('all', 'Acute lymphoblastic leukaemia', 'Cancer', {
    gene: 'ETV6-RUNX1, BCR-ABL1 and others', inherit: 'acquired',
    cause: 'A lymphoid precursor acquires mutations that block maturation while keeping it dividing.',
    mechanism: 'Blasts fill the marrow and crowd out normal haematopoiesis, so the patient becomes anaemic, neutropenic and thrombocytopenic despite a high white cell count. Blasts also seed the central nervous system, which is why treatment includes intrathecal therapy.',
    visible: 'Undifferentiated blasts take over the dish, replacing mature cells.',
    timeline: 'Weeks. With modern protocols, childhood cure rates now exceed 90%.',
    symptoms: 'Pallor, bruising, infections, bone pain, lymphadenopathy.',
    src: 'hallgiaccia',
    onApply: ({ world }, s) => { ringSpawn(world, 'stemCell', world.size / 2, world.size / 2, 180, s.n ?? 30, { flags: { blast: true } }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (c.flags && c.flags.blast) { c.divBoost = 3; c.flags.noDifferentiate = true; }
      else if (type.id === 'rbc' || type.id === 'platelet') c.hookDmg = (c.hookDmg || 0) + 1.5e-6; // marrow crowding
    },
    labs: () => [
      L('White cell count', 68, '×10⁹/L', '4.0–11.0', 'tietz'),
      L('Blasts in marrow', 86, '%', '<5', 'robbins', '≥20% defines acute leukaemia'),
      L('Haemoglobin', 7.4, 'g/dL', '13.5–17.5', 'tietz'),
      L('Platelets', 22, '×10⁹/L', '150–400', 'tietz'),
      L('LDH', 980, 'U/L', '120–250', 'tietz'),
    ],
  }),
  d('hypothyroid', 'Hypothyroidism (Hashimoto)', 'Metabolic & immune', {
    cause: 'Autoimmune destruction of thyroid follicular cells (anti-TPO antibodies).',
    mechanism: 'Lymphocytes infiltrate the gland and kill follicular cells, so T4 output falls. Pituitary TSH rises in compensation, and the low T3 signal slows transcription of metabolic genes throughout the body.',
    visible: 'Follicular cells are attacked by lymphocytes; hormone-making cells disappear.',
    timeline: 'Years of subclinical disease (high TSH, normal T4) before overt hypothyroidism.',
    symptoms: 'Fatigue, cold intolerance, weight gain, constipation, dry skin, slow pulse, goitre.',
    src: 'guyton',
    onApply: ({ world }) => { forEachCell(world, 'thyroidFollicular', (c) => { c.flags.autoimmune = true; }); ringSpawn(world, 'cd8', world.size / 2, world.size / 2, 300, 10); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.autoimmune) c.hookDmg = (c.hookDmg || 0) + 5e-6 * (1 - (fx.agonist.GR || 0) * 0.5); },
    labs: () => [
      L('TSH', 28.4, 'mIU/L', '0.4–4.0', 'tietz'),
      L('Free T4', 7.2, 'pmol/L', '9–25', 'tietz'),
      L('Anti-TPO antibodies', 640, 'IU/mL', '<35', 'tietz'),
      L('Cholesterol', 7.1, 'mmol/L', '<5.0', 'tietz', 'falls with replacement'),
      L('Creatine kinase', 320, 'U/L', '40–320', 'tietz'),
    ],
  }),
  d('graves', 'Graves disease (hyperthyroidism)', 'Metabolic & immune', {
    cause: 'Autoantibodies that stimulate the TSH receptor.',
    mechanism: 'The antibody is an agonist: it switches the TSH receptor on permanently, and because it is not controlled by feedback, the gland grows and pours out hormone while pituitary TSH is suppressed to nothing. The same receptor on orbital fibroblasts causes eye disease.',
    visible: 'Follicular cells are permanently stimulated — tall, active and dividing.',
    timeline: 'Weeks to months; antithyroid drugs take 4–8 weeks to restore normal levels.',
    symptoms: 'Weight loss with good appetite, heat intolerance, tremor, palpitations, bulging eyes.',
    src: 'guyton',
    onApply: ({ world }) => forEachCell(world, 'thyroidFollicular', (c) => { c.flags.stimulated = true; c.divBoost = 1.6; c.sizeF = 1.2; }),
    labs: () => [
      L('TSH', 0.01, 'mIU/L', '0.4–4.0', 'tietz', 'suppressed'),
      L('Free T4', 42, 'pmol/L', '9–25', 'tietz'),
      L('Free T3', 18, 'pmol/L', '3.1–6.8', 'tietz'),
      L('TSH-receptor antibody', 14.2, 'IU/L', '<1.75', 'tietz', 'diagnostic'),
      L('Resting heart rate', 118, 'bpm', '60–100', 'guyton'),
    ],
  }),
  d('addison', 'Addison disease (adrenal insufficiency)', 'Metabolic & immune', {
    cause: 'Autoimmune destruction of the adrenal cortex (or tuberculosis worldwide).',
    mechanism: 'Loss of cortisol removes the permissive effect on vascular tone and gluconeogenesis; loss of aldosterone causes sodium loss and potassium retention. ACTH rises and its precursor fragments pigment the skin.',
    visible: 'Cortical cells with their cholesterol droplets are destroyed.',
    timeline: 'Insidious over months; an Addisonian crisis can develop within hours of illness or surgery.',
    symptoms: 'Fatigue, weight loss, dizziness on standing, salt craving, skin and buccal pigmentation.',
    src: 'guyton',
    onApply: ({ world }) => forEachCell(world, 'cortisolCell', (c) => { c.flags.autoimmune = true; }),
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.autoimmune && c.type === 'cortisolCell') c.hookDmg = (c.hookDmg || 0) + 6e-6; },
    labs: () => [
      L('9 a.m. cortisol', 86, 'nmol/L', '>350 excludes', 'tietz'),
      L('ACTH', 480, 'ng/L', '7.2–63', 'tietz', 'high in primary disease'),
      L('Sodium', 128, 'mmol/L', '135–145', 'tietz'),
      L('Potassium', 5.8, 'mmol/L', '3.5–5.0', 'tietz'),
      L('Glucose', 3.1, 'mmol/L', '3.9–5.5', 'tietz'),
    ],
  }),
  d('gout', 'Gout', 'Metabolic & immune', {
    cause: 'Monosodium urate crystals forming in a joint when plasma urate is persistently high.',
    mechanism: 'Crystals are swallowed by macrophages and rupture the phagosome, activating the NLRP3 inflammasome. Caspase-1 then releases IL-1β, which recruits a flood of neutrophils — the attack is an inflammasome event, not an infection.',
    visible: 'Needle-shaped crystals surrounded by neutrophils and activated macrophages.',
    timeline: 'Attacks peak within 12–24 h and settle over 7–10 days.',
    symptoms: 'Sudden, exquisitely painful red swollen joint, classically the big toe, often starting at night.',
    src: 'robbins',
    onApply: ({ world }, s) => { ringSpawn(world, 'neutrophil', world.size / 2, world.size / 2, 260, s.n ?? 25); ringSpawn(world, 'macrophage', world.size / 2, world.size / 2, 200, 6); world.immune.inflamed = true; },
    cellHook: (c, type, Lc, fx, dt) => { if (type.id === 'chondrocyte') c.hookDmg = (c.hookDmg || 0) + 2e-6 * (1 - Math.max(fx.agonist.GR || 0, fx.antagonist.COX1 || 0, fx.antagonist.COX2 || 0)); },
    labs: () => [
      L('Serum urate', 0.62, 'mmol/L', '0.20–0.42', 'tietz', 'may be normal during an attack'),
      L('Joint fluid crystals', 1, 'present/absent', 'absent', 'robbins', 'negatively birefringent needles'),
      L('Joint fluid white cells', 28000, 'per µL', '<200', 'tietz'),
      L('C-reactive protein', 96, 'mg/L', '<5', 'tietz'),
    ],
  }),
  d('sle', 'Systemic lupus erythematosus', 'Metabolic & immune', {
    cause: 'Loss of tolerance to nuclear antigens, with impaired clearance of apoptotic debris.',
    mechanism: 'Antibodies against double-stranded DNA form immune complexes that deposit in glomeruli, skin and joints, fix complement and recruit neutrophils. Complement is consumed, so C3 and C4 fall as disease activity rises.',
    visible: 'Immune complexes and neutrophils damage podocytes in the glomerulus.',
    timeline: 'Relapsing and remitting over years; flares are triggered by sunlight and infection.',
    symptoms: 'Butterfly rash, photosensitivity, joint pain, mouth ulcers, kidney disease, serositis.',
    src: 'janeway',
    onApply: ({ world }, s) => { ringSpawn(world, 'plasmaCell', world.size / 2, world.size / 2, 300, 8); ringSpawn(world, 'neutrophil', world.size / 2, world.size / 2, 240, s.n ?? 14); world.immune.inflamed = true; },
    cellHook: (c, type, Lc, fx, dt) => { if (type.id === 'podocyte' || type.id === 'keratinocyte') c.hookDmg = (c.hookDmg || 0) + 2.5e-6 * (1 - Math.max(fx.agonist.GR || 0, fx.antagonist.calcineurin || 0)); },
    labs: () => [
      L('ANA', 1280, 'titre', '<1:80', 'tietz'),
      L('Anti-dsDNA', 240, 'IU/mL', '<30', 'tietz', 'tracks disease activity'),
      L('C3', 0.42, 'g/L', '0.9–1.8', 'tietz', 'consumed'),
      L('C4', 0.06, 'g/L', '0.1–0.4', 'tietz'),
      L('Urine protein:creatinine', 184, 'mg/mmol', '<15', 'tietz', 'lupus nephritis'),
    ],
  }),
  d('asthma', 'Asthma', 'Metabolic & immune', {
    cause: 'Type 2 airway inflammation, usually with atopy.',
    mechanism: 'Allergen cross-links IgE on mast cells, which release histamine and leukotrienes within seconds. Smooth muscle constricts, mucus is secreted and the wall becomes oedematous; a late phase of eosinophilic inflammation follows hours later.',
    visible: 'Mast cells degranulate, smooth muscle contracts and eosinophils arrive.',
    timeline: 'Immediate response in minutes; late-phase response at 4–8 h. Remodelling takes years.',
    symptoms: 'Wheeze, cough, chest tightness and breathlessness, worse at night and on exercise.',
    src: 'robbins',
    onApply: ({ world }, s) => { ringSpawn(world, 'mast', world.size / 2, world.size / 2, 240, s.n ?? 12); ringSpawn(world, 'eosinophil', world.size / 2, world.size / 2, 320, 10); ringSpawn(world, 'smoothMuscle', world.size / 2, world.size / 2, 180, 8); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (type.id !== 'smoothMuscle') return;
      const relax = Math.max(fx.agonist.betaAdrenergic || 0, fx.agonist.GR || 0);
      c.phase2 = Math.min(1, (c.phase2 || 0) + dt * 0.02 * (1 - relax) - dt * 0.02 * relax);
    },
    labs: () => [
      L('FEV₁', 62, '% predicted', '>80', 'guyton', 'reversible by ≥12% with a bronchodilator'),
      L('Peak flow variability', 24, '%', '<10', 'guyton'),
      L('Fractional exhaled NO', 48, 'ppb', '<25', 'robbins', 'marks eosinophilic inflammation'),
      L('Blood eosinophils', 0.68, '×10⁹/L', '0.0–0.4', 'tietz'),
    ],
  }),
  d('copd', 'COPD and emphysema', 'Metabolic & immune', {
    cause: 'Decades of tobacco smoke, or α1-antitrypsin deficiency.',
    mechanism: 'Smoke recruits neutrophils and macrophages whose elastase digests alveolar walls, and oxidants inactivate α1-antitrypsin, removing the brake. Alveoli merge into large sacs, so surface area and elastic recoil are lost and small airways collapse on expiration.',
    visible: 'Alveolar type I cells are destroyed; the delicate wall structure disappears.',
    timeline: 'Twenty or more years; lung function decline slows but does not reverse on stopping smoking.',
    symptoms: 'Breathlessness on exertion, chronic cough and sputum, frequent chest infections.',
    src: 'robbins',
    onApply: ({ world }, s) => { ringSpawn(world, 'macrophage', world.size / 2, world.size / 2, 300, s.n ?? 14); ringSpawn(world, 'neutrophil', world.size / 2, world.size / 2, 260, 10); },
    cellHook: (c, type, Lc, fx, dt) => { if (type.id === 'alveolarI' || type.id === 'alveolarII') c.hookDmg = (c.hookDmg || 0) + 2e-6 * (1 - (fx.agonist.GR || 0) * 0.3); },
    labs: () => [
      L('FEV₁/FVC', 0.52, 'ratio', '>0.70', 'guyton', 'below 0.70 after bronchodilator defines COPD'),
      L('FEV₁', 44, '% predicted', '>80', 'guyton'),
      L('Transfer factor (DLCO)', 51, '% predicted', '>75', 'guyton', 'low in emphysema'),
      L('pCO₂', 6.8, 'kPa', '4.7–6.0', 'tietz'),
      L('Haematocrit', 54, '%', '40–50', 'tietz', 'secondary polycythaemia'),
    ],
  }),
  d('cirrhosis', 'Cirrhosis', 'Metabolic & immune', {
    cause: 'Years of alcohol, fatty liver disease or chronic viral hepatitis.',
    mechanism: 'Repeated hepatocyte injury activates stellate cells, which become myofibroblasts and lay down collagen. The architecture is replaced by regenerative nodules separated by scar, so portal blood cannot get through and synthetic function fails.',
    visible: 'Stellate cells lose their vitamin A droplets, turn fibrogenic, and hepatocytes are walled off by collagen.',
    timeline: 'Decades of fibrosis; decompensation then develops over months.',
    symptoms: 'Jaundice, ascites, variceal bleeding, confusion (encephalopathy), bruising.',
    src: 'robbins',
    onApply: ({ world }, s) => { ringSpawn(world, 'stellate', world.size / 2, world.size / 2, 300, s.n ?? 16, { flags: { activated: true } }); ringSpawn(world, 'myofibroblast', world.size / 2, world.size / 2, 260, 10); },
    cellHook: (c, type, Lc, fx, dt) => { if (type.id === 'hepatocyte') c.hookDmg = (c.hookDmg || 0) + 2.2e-6 * (1 - (fx.antagonist.TGFbR || 0)); },
    labs: () => [
      L('Albumin', 26, 'g/L', '35–50', 'tietz', 'synthetic failure'),
      L('INR', 1.8, 'ratio', '0.8–1.2', 'tietz'),
      L('Bilirubin', 74, 'µmol/L', '<21', 'tietz'),
      L('Platelets', 88, '×10⁹/L', '150–400', 'tietz', 'hypersplenism'),
      L('AST:ALT ratio', 2.3, 'ratio', '<1', 'tietz', 'above 2 suggests alcohol'),
    ],
  }),
  d('ckd', 'Chronic kidney disease', 'Metabolic & immune', {
    cause: 'Diabetes and hypertension account for most cases worldwide.',
    mechanism: 'Nephrons are lost progressively; the survivors hyperfiltrate, which damages them in turn. Phosphate retention and failed vitamin D activation drive secondary hyperparathyroidism, and erythropoietin production falls, causing anaemia.',
    visible: 'Podocytes are lost from glomeruli and tubular cells atrophy.',
    timeline: 'Years; the rate is set by blood pressure, proteinuria and glycaemic control.',
    symptoms: 'Often silent until late: fatigue, itching, nausea, oedema, breathlessness.',
    src: 'guyton',
    onApply: ({ world }) => { forEachCell(world, 'podocyte', (c) => { c.flags.ckd = true; }); forEachCell(world, 'tubule', (c) => { c.flags.ckd = true; }); },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.ckd) c.hookDmg = (c.hookDmg || 0) + 1.6e-6 * (1 - (fx.antagonist.SGLT2 || 0) * 0.4); },
    labs: () => [
      L('eGFR', 28, 'mL/min/1.73 m²', '>90', 'tietz', 'stage G4'),
      L('Creatinine', 212, 'µmol/L', '60–110', 'tietz'),
      L('Urine albumin:creatinine', 92, 'mg/mmol', '<3', 'tietz'),
      L('Phosphate', 1.82, 'mmol/L', '0.8–1.5', 'tietz'),
      L('PTH', 31, 'pmol/L', '1.6–6.9', 'tietz', 'secondary hyperparathyroidism'),
      L('Haemoglobin', 9.6, 'g/dL', '13.5–17.5', 'tietz', 'low erythropoietin'),
    ],
  }),
  d('osteoporosis', 'Osteoporosis', 'Metabolic & immune', {
    cause: 'Oestrogen withdrawal after the menopause, ageing, steroids or immobility.',
    mechanism: 'Oestrogen normally restrains RANKL. Without it, osteoclasts live longer and resorb more than osteoblasts can replace, so each remodelling cycle leaves a small deficit. Trabeculae thin and eventually perforate.',
    visible: 'Osteoclasts multiply and outpace osteoblasts; bone surface is eaten away.',
    timeline: 'Bone loss of 2–3% a year for the first 5–10 years after menopause.',
    symptoms: 'Silent until fracture: wrist, vertebral or hip, often after minimal trauma.',
    src: 'robbins',
    onApply: ({ world }, s) => ringSpawn(world, 'osteoclast', world.size / 2, world.size / 2, 280, s.n ?? 12),
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (type.id !== 'osteocyte' && type.id !== 'osteoblast') return;
      const oc = countCells(w, 'osteoclast');
      const blocked = Math.max(fx.antagonist.RANK || 0, fx.antagonist.cathepsinK || 0, fx.agonist.PTH1R || 0);
      if (oc > 2) c.hookDmg = (c.hookDmg || 0) + 2.5e-6 * Math.min(3, oc / 12) * (1 - blocked);
    },
    labs: () => [
      L('Spine T-score', -3.1, 'SD', '>-1.0', 'robbins', '≤-2.5 defines osteoporosis'),
      L('Hip T-score', -2.7, 'SD', '>-1.0', 'robbins'),
      L('CTX (resorption marker)', 0.78, 'ng/mL', '0.1–0.5', 'tietz'),
      L('25-OH vitamin D', 32, 'nmol/L', '50–125', 'tietz'),
      L('Calcium (corrected)', 2.38, 'mmol/L', '2.20–2.60', 'tietz', 'normal — osteoporosis is not hypercalcaemia'),
    ],
  }),
  d('epilepsy', 'Epilepsy (focal seizure)', 'Neurological', {
    cause: 'A cortical focus — scar, malformation, tumour or channel mutation — with too little inhibition.',
    mechanism: 'A group of neurons depolarises together (the paroxysmal depolarising shift) and surrounding inhibition fails, so the discharge recruits neighbours and spreads. Glutamate release and calcium entry damage neurons if a seizure continues beyond 30 minutes.',
    visible: 'Neurons fire in a synchronised burst and the firing spreads across the dish.',
    timeline: 'Seizures last 1–3 minutes; status epilepticus beyond 5 minutes needs emergency treatment.',
    symptoms: 'Focal twitching, altered awareness, automatisms; generalisation to a convulsion.',
    src: 'kandel',
    onApply: ({ world }, s) => forEachCell(world, 'pyramidal', (c) => { c.flags.epileptic = true; c.flags.exc = s.severity ?? 1; }),
    cellHook: (c, type, Lc, fx, dt) => {
      if (!c.flags.epileptic) return;
      const supp = Math.max(fx.agonist['GABA-A'] || 0, fx.naBlock || 0, fx.antagonist.NMDA || 0);
      c.excite = (c.excite || 0) + dt * 0.3 * (c.flags.exc || 1) * (1 - supp);
      if (c.excite > 1) { c.vm = Math.max(c.vm, -40); c.excite = 0; }
    },
    labs: () => [
      L('EEG interictal spikes', 1, 'present/absent', 'absent', 'kandel'),
      L('Prolactin (10–20 min post-ictal)', 38, 'µg/L', '<20', 'tietz', 'rises after a generalised seizure'),
      L('Lactate', 4.2, 'mmol/L', '0.5–2.2', 'tietz', 'from muscle activity'),
    ],
  }),
  d('myasthenia', 'Myasthenia gravis', 'Neurological', {
    cause: 'Autoantibodies against the nicotinic acetylcholine receptor at the neuromuscular junction.',
    mechanism: 'Antibodies cross-link and internalise receptors and activate complement on the end-plate. Fewer receptors mean the end-plate potential falls below threshold as the nerve runs down with repeated use — so weakness is fatiguable.',
    visible: 'Muscle fibres respond to the first stimulus but fail on repeated stimulation.',
    timeline: 'Fluctuating over days; worse by evening, better after rest.',
    symptoms: 'Drooping eyelids, double vision, difficulty swallowing, limb weakness that worsens with use.',
    src: 'kandel',
    onApply: ({ world }) => forEachCell(world, 'skeletalMuscle', (c) => { c.flags.mg = true; c.flags.achrLoss = 0.7; }),
    cellHook: (c, type, Lc, fx, dt) => {
      if (!c.flags.mg) return;
      const boost = fx.agonist.nAChR || 0; // cholinesterase inhibition / agonist support
      c.contractF = Math.max(0.2, 1 - c.flags.achrLoss * (1 - boost));
    },
    labs: () => [
      L('Anti-AChR antibodies', 14.2, 'nmol/L', '<0.4', 'tietz'),
      L('Repetitive nerve stimulation decrement', 32, '%', '<10', 'kandel'),
      L('Forced vital capacity', 1.9, 'L', '>3.0', 'guyton', 'below 1 L signals crisis'),
    ],
  }),
  d('stroke', 'Ischaemic stroke', 'Neurological', {
    cause: 'A thrombus or embolus occludes a cerebral artery.',
    mechanism: 'Blood flow below about 10 mL/100 g/min kills the core within minutes: ATP falls, pumps stop, cells depolarise and release glutamate, which floods neighbours with calcium. The penumbra around it survives on collateral flow — and is what reperfusion saves.',
    visible: 'Neurons in the core swell and die; those further out hold on while oxygen is low.',
    timeline: 'Two million neurons are lost per minute. Thrombolysis works up to 4.5 h, thrombectomy up to 24 h in selected patients.',
    symptoms: 'Sudden face, arm or speech deficit — the classic FAST signs.',
    src: 'kandel',
    onApply: ({ world, env }) => { env.o2 = Math.min(env.o2, 12); forEachCell(world, 'pyramidal', (c) => { c.flags.ischaemic = true; }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (!c.flags.ischaemic) return;
      const supply = Math.min(1, Lc.o2 / 40);
      if (supply < 0.5) c.hookDmg = (c.hookDmg || 0) + 2.4e-4 * (0.5 - supply);
    },
    labs: () => [
      L('Glucose', 7.8, 'mmol/L', '3.9–5.5', 'tietz', 'hyperglycaemia worsens outcome'),
      L('NIHSS score', 14, 'points', '0', 'kandel'),
      L('INR', 1.1, 'ratio', '0.8–1.2', 'tietz', 'checked before thrombolysis'),
      L('CT perfusion core volume', 28, 'mL', '0', 'robbins', 'core vs penumbra decides thrombectomy'),
    ],
  }),
  d('heartfailure', 'Heart failure', 'Blood & heart', {
    cause: 'Previous infarction, hypertension, valve disease or cardiomyopathy.',
    mechanism: 'The ventricle cannot eject enough blood, so neurohormonal systems activate: sympathetic drive and renin–angiotensin raise afterload and retain salt. That compensation worsens remodelling — which is why blocking it, rather than stimulating the heart, improves survival.',
    visible: 'Cardiomyocytes hypertrophy, beat weakly and lose synchrony.',
    timeline: 'Progressive over years, punctuated by decompensations.',
    symptoms: 'Breathlessness on exertion and lying flat, ankle swelling, fatigue, waking at night breathless.',
    src: 'guyton',
    onApply: ({ world }) => forEachCell(world, 'cardiomyocyte', (c) => { c.flags.failing = true; c.sizeF = 1.25; c.contractF = 0.55; }),
    cellHook: (c, type, Lc, fx, dt) => {
      if (!c.flags.failing) return;
      const unload = Math.max(fx.antagonist.betaAdrenergic || 0, fx.antagonist.NKCC1 || 0, fx.antagonist.SGLT2 || 0);
      c.hookDmg = (c.hookDmg || 0) + 1.4e-6 * (1 - unload);
    },
    labs: () => [
      L('NT-proBNP', 2480, 'ng/L', '<125', 'tietz', 'under 125 effectively excludes heart failure'),
      L('Ejection fraction', 31, '%', '>50', 'guyton'),
      L('Sodium', 131, 'mmol/L', '135–145', 'tietz', 'low sodium predicts worse outcome'),
      L('Creatinine', 134, 'µmol/L', '60–110', 'tietz'),
      L('Potassium', 4.1, 'mmol/L', '3.5–5.0', 'tietz'),
    ],
  }),
  d('dvt', 'Deep vein thrombosis', 'Blood & heart', {
    cause: 'Virchow\'s triad: stasis, endothelial injury and a hypercoagulable state.',
    mechanism: 'Stasis in a valve pocket lets activated clotting factors accumulate instead of being washed away. Fibrin and trapped red cells build a clot that may extend, embolise to the lungs, or organise and leave a damaged valve.',
    visible: 'Platelets aggregate and fibrin traps red cells in a slow-flowing vessel.',
    timeline: 'Hours to days to form; anticoagulation for 3 months prevents extension while the clot organises.',
    symptoms: 'Unilateral calf swelling, pain and warmth; sudden breathlessness if it embolises.',
    src: 'robbins',
    onApply: ({ world, env }, s) => { env.perfusion = 0; ringSpawn(world, 'platelet', world.size / 2, world.size / 2, 180, s.n ?? 60, { flags: { aggregating: true } }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (type.id !== 'platelet') return;
      const blocked = Math.max(fx.antagonist.P2Y12 || 0, fx.antagonist.COX1 || 0);
      c.flags.aggregating = blocked < 0.5;
    },
    labs: () => [
      L('D-dimer', 2840, 'ng/mL FEU', '<500', 'tietz', 'sensitive, not specific — used to rule out'),
      L('Wells score', 3, 'points', '<2 unlikely', 'robbins'),
      L('Platelets', 268, '×10⁹/L', '150–400', 'tietz'),
      L('INR (on warfarin)', 2.4, 'ratio', 'target 2.0–3.0', 'tietz'),
    ],
  }),
  d('powderymildew', 'Powdery mildew', 'Plant & fish', {
    cause: 'Obligate biotrophic fungi (Erysiphales) on leaf surfaces.',
    mechanism: 'The fungus germinates on a dry leaf, pushes a haustorium through the epidermal wall and feeds from the living cell without killing it. Photosynthesis falls as mycelium shades the leaf and nutrients are diverted.',
    visible: 'White mycelium spreads over the epidermis; palisade cells below lose chlorophyll.',
    timeline: 'Visible colonies in 3–7 days; it thrives in warm days with humid nights and, unusually, no free water.',
    symptoms: 'White powdery patches, leaf distortion, early leaf fall, poor fruit.',
    src: 'agrios',
    onApply: ({ world }, s) => ringSpawn(world, 'mold', world.size / 2, world.size / 2, 320, s.n ?? 18),
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (type.id !== 'palisade' && type.id !== 'plantEpidermis') return;
      const f = countCells(w, 'mold');
      if (f > 3) { c.photoF = 0.45; c.hookDmg = (c.hookDmg || 0) + 1.5e-6 * Math.min(3, f / 18); }
    },
    labs: () => [
      L('Leaf area affected', 34, '%', '0', 'agrios'),
      L('Net photosynthesis', 6.2, 'µmol CO₂/m²/s', '12–20', 'taiz'),
      L('Chlorophyll (SPAD)', 24, 'units', '38–48', 'taiz'),
    ],
  }),
  d('ironchlorosis', 'Iron chlorosis (plant)', 'Plant & fish', {
    cause: 'Iron unavailable in alkaline or waterlogged soil, not absent from it.',
    mechanism: 'Above pH 7 iron precipitates as insoluble hydroxides. Without iron the plant cannot build the haem and iron–sulfur centres of the photosynthetic electron chain, so chlorophyll synthesis stops. Iron is immobile in the phloem, so the youngest leaves suffer first.',
    visible: 'Young leaves turn yellow between green veins; chloroplasts lose pigment.',
    timeline: 'Days to weeks after a pH rise or over-watering; chelated iron corrects it in about a week.',
    symptoms: 'Interveinal chlorosis of new growth, stunting, poor yield.',
    src: 'taiz',
    onApply: ({ world, env }) => { env.acid = Math.min(env.acid ?? 0, -0.6); forEachCell(world, 'palisade', (c) => { c.flags.feDeficient = true; }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (!c.flags.feDeficient) return;
      const rescued = Lc.chems && (Lc.chems.edta || 0) > 1e-5 ? 0.6 : 0;
      c.photoF = 0.35 + rescued * 0.5;
    },
    labs: () => [
      L('Leaf iron', 38, 'mg/kg dry wt', '50–250', 'taiz'),
      L('Soil pH', 8.1, 'pH', '6.0–7.0', 'taiz', 'the actual problem'),
      L('Chlorophyll (SPAD)', 17, 'units', '38–48', 'taiz'),
    ],
  }),
  d('finrot', 'Fin rot (Aeromonas)', 'Plant & fish', {
    cause: 'Opportunistic Aeromonas and Pseudomonas infection of fin tissue, after poor water quality or injury.',
    mechanism: 'Ammonia and nitrite from an uncycled tank damage gill and skin epithelium and suppress immunity. Bacterial proteases then digest the fin membrane between the rays, working inwards towards the body.',
    visible: 'Fin epithelium and mucous cells are destroyed; the margin becomes ragged and white.',
    timeline: 'Days; it stops once water quality is corrected, and fins regrow over weeks.',
    symptoms: 'Frayed, white-edged fins, clamped fins, lethargy, loss of appetite.',
    src: 'noga',
    onApply: ({ world }, s) => { ringSpawn(world, 'pseudomonas', world.size / 2, world.size / 2, 300, s.n ?? 40); forEachCell(world, 'fishMucus', (c) => { c.flags.eroding = true; }); },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (type.id !== 'fishMucus' && type.id !== 'keratocyte') return;
      const bugs = countCells(w, 'pseudomonas');
      if (bugs > 5) c.hookDmg = (c.hookDmg || 0) + 6e-6 * Math.min(3, bugs / 40);
    },
    labs: () => [
      L('Ammonia (NH₃/NH₄⁺)', 1.4, 'mg/L', '0', 'noga', 'toxic above 0.02 mg/L as free NH₃'),
      L('Nitrite', 0.8, 'mg/L', '0', 'noga'),
      L('Nitrate', 85, 'mg/L', '<40', 'noga'),
      L('Dissolved oxygen', 5.1, 'mg/L', '>6', 'noga'),
    ],
  }),
];

export const DISEASES3 = [...GENETIC3, ...INFECTIOUS3, ...SYSTEMIC3];
