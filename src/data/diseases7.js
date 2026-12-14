// DISEASES — expansion pack 7. Same shape as diseases.js … diseases6.js.
// Values from Robbins, Guyton & Hall, Harrison's, Janeway, Murray, WHO/CDC, Tietz reference
// ranges, Agrios (plant) and Noga (fish). Learning tool, not medical advice.
const L = (name, value, unit, normal, src, note) => ({ name, value, unit, normal, src, note });
const d = (id, name, cat, o) => ({ id, name, cat, ...o });

export const DISEASES7 = [
  // ============================ NEUROLOGICAL ============================
  d('narcolepsy', 'Narcolepsy (type 1)', 'Neurological', {
    cause: 'Loss of the hypothalamic neurons that make orexin (hypocretin), almost always autoimmune and linked to HLA-DQB1*06:02.',
    mechanism: 'Orexin normally stabilises wakefulness and suppresses REM sleep. Without it the boundaries between sleep and waking break down, so REM intrudes into the day as sudden sleep and loss of muscle tone.',
    visible: 'Near-total loss of orexin neurons in the lateral hypothalamus; the rest of the brain looks normal.',
    timeline: 'Usually begins in the teens or twenties, often after an infection; lifelong.',
    symptoms: 'Overwhelming daytime sleepiness, cataplexy (sudden weakness with emotion), sleep paralysis and hypnagogic hallucinations.',
    src: 'kandel',
    labs: () => [
      L('CSF orexin-A', 50, 'pg/mL', '>200', 'kandel', 'low/undetectable — diagnostic'),
      L('Sleep-onset REM (MSLT)', 4, 'naps', '≤1', 'guyton', 'REM in ≥2 naps'),
      L('Mean sleep latency', 3, 'min', '>8', 'guyton'),
    ],
  }),
  d('cjd', 'Creutzfeldt–Jakob disease', 'Neurological', {
    cause: 'A misfolded prion protein (PrP^Sc) that templates normal PrP^C into the same misshape — an infectious protein with no nucleic acid.',
    mechanism: 'The misfolded protein is protease-resistant and aggregates, killing neurons and leaving the cortex riddled with microscopic holes (spongiform change). The chain reaction spreads cell to cell.',
    visible: 'Spongiform vacuolation of grey matter with neuron loss and reactive astrocytes; no inflammation.',
    timeline: 'Rapidly progressive over weeks to months; invariably fatal, typically within a year.',
    symptoms: 'Fast-moving dementia, startle myoclonus, ataxia and a characteristic EEG; akinetic mutism at the end.',
    src: 'robbins',
    labs: () => [
      L('CSF 14-3-3 protein', 1, 'positive', 'negative', 'robbins', 'marker of neuronal death'),
      L('CSF RT-QuIC', 1, 'positive', 'negative', 'robbins', 'detects seeding prion'),
      L('CSF total tau', 4200, 'pg/mL', '<400', 'robbins', 'markedly raised'),
    ],
  }),
  // ============================ GASTROINTESTINAL ============================
  d('celiac', 'Coeliac disease', 'Gastrointestinal', {
    gene: 'HLA-DQ2 / DQ8', inherit: 'polygenic, HLA-linked',
    cause: 'An immune reaction to gluten (gliadin) peptides in genetically susceptible people.',
    mechanism: 'Tissue transglutaminase deamidates gliadin, which binds HLA-DQ2/8 and drives a T-cell response that destroys the small-intestinal lining. Villi flatten, cutting the absorptive surface.',
    visible: 'Blunted or absent villi, crypt hyperplasia and a flood of intraepithelial lymphocytes in the duodenum.',
    timeline: 'Can present at any age; remits completely on a strict gluten-free diet.',
    symptoms: 'Diarrhoea, bloating, weight loss, iron and folate deficiency, and in some an itchy rash (dermatitis herpetiformis).',
    src: 'robbins',
    labs: () => [
      L('Anti-tissue transglutaminase IgA', 120, 'U/mL', '<20', 'robbins', 'the screening test'),
      L('Haemoglobin', 10.2, 'g/dL', '12–16', 'tietz', 'iron-deficiency anaemia'),
      L('Ferritin', 8, 'µg/L', '15–200', 'tietz', 'low'),
      L('Folate', 2.1, 'µg/L', '>4', 'tietz'),
    ],
  }),
  d('crohns', "Crohn's disease", 'Gastrointestinal', {
    gene: 'NOD2 among others', inherit: 'polygenic',
    cause: 'A dysregulated immune response to gut microbes in a genetically susceptible, often smoking, person.',
    mechanism: 'Transmural inflammation driven by Th1/Th17 cells forms deep fissuring ulcers and non-caseating granulomas anywhere from mouth to anus, in discontinuous "skip" lesions, leading to strictures and fistulae.',
    visible: 'Full-thickness inflammation, granulomas and a cobblestoned mucosa with skip areas.',
    timeline: 'Relapsing and remitting over a lifetime, typically from the teens or twenties.',
    symptoms: 'Crampy abdominal pain, non-bloody diarrhoea, weight loss, fistulae and perianal disease.',
    src: 'robbins',
    labs: () => [
      L('Faecal calprotectin', 600, 'µg/g', '<50', 'robbins', 'active mucosal inflammation'),
      L('C-reactive protein', 45, 'mg/L', '<5', 'tietz'),
      L('Haemoglobin', 10.5, 'g/dL', '12–16', 'tietz', 'anaemia of chronic disease'),
      L('Albumin', 28, 'g/L', '35–50', 'tietz', 'low — protein loss'),
    ],
  }),
  d('pancreatitis', 'Acute pancreatitis', 'Gastrointestinal', {
    cause: 'Most often gallstones or alcohol, which trigger premature activation of the pancreas\' own digestive enzymes.',
    mechanism: 'Trypsin is activated inside the gland instead of the gut, setting off a cascade that digests the pancreas and surrounding fat; released enzymes and cytokines can drive a systemic inflammatory response and shock.',
    visible: 'Fat necrosis with chalky saponification, oedema, and in severe cases haemorrhage of the gland.',
    timeline: 'Abrupt onset over hours; mild cases settle in days, severe cases can be life-threatening.',
    symptoms: 'Severe epigastric pain radiating to the back, vomiting, and in severe cases shock and organ failure.',
    src: 'robbins',
    labs: () => [
      L('Serum lipase', 1800, 'U/L', '<60', 'tietz', '>3× upper limit is diagnostic'),
      L('Amylase', 900, 'U/L', '<100', 'tietz'),
      L('Calcium', 1.9, 'mmol/L', '2.2–2.6', 'tietz', 'low — soap formation'),
      L('C-reactive protein', 210, 'mg/L', '<5', 'tietz', 'severity marker'),
    ],
  }),
  d('barrett', "Barrett's oesophagus", 'Gastrointestinal', {
    cause: 'Chronic acid and bile reflux into the lower oesophagus.',
    mechanism: 'Repeated injury makes the squamous lining switch to an intestinal-type columnar epithelium with goblet cells (metaplasia) — more acid-tolerant, but a step on the path to dysplasia and adenocarcinoma.',
    visible: 'Salmon-coloured columnar mucosa with goblet cells replacing pale squamous epithelium above the junction.',
    timeline: 'Develops after years of reflux; needs surveillance for malignant change.',
    symptoms: 'Long-standing heartburn and regurgitation; the metaplasia itself is silent.',
    src: 'robbins',
    labs: () => [
      L('Biopsy — intestinal metaplasia', 1, 'present', 'absent', 'robbins', 'goblet cells confirm it'),
      L('Dysplasia grade', 0, 'grade', '0', 'robbins', 'risk rises with grade'),
    ],
  }),
  // ============================ HAEMATOLOGICAL / ONCOLOGICAL ============================
  d('myelofibrosis', 'Primary myelofibrosis', 'Haematological', {
    gene: 'JAK2 / CALR / MPL', inherit: 'acquired (clonal)',
    cause: 'A clonal stem-cell mutation (often JAK2 V617F) that over-activates blood-cell growth signalling.',
    mechanism: 'Abnormal megakaryocytes release growth factors that drive fibroblasts to scar the marrow with reticulin and collagen; blood production shifts to the spleen and liver, which enlarge massively.',
    visible: 'Marrow packed with atypical megakaryocytes and dense fibrosis; a "dry tap" on aspiration.',
    timeline: 'Insidious over years; can transform to acute leukaemia.',
    symptoms: 'Fatigue, massive splenomegaly, night sweats, weight loss and a leukoerythroblastic blood film with teardrop cells.',
    src: 'robbins',
    labs: () => [
      L('JAK2 V617F', 1, 'positive', 'negative', 'robbins', 'in ~60%'),
      L('Haemoglobin', 8.8, 'g/dL', '13–17', 'tietz', 'anaemia'),
      L('Blood film — teardrop cells', 1, 'present', 'absent', 'robbins', 'dacrocytes'),
      L('Lactate dehydrogenase', 620, 'U/L', '<250', 'tietz', 'raised'),
    ],
  }),
  d('aml', 'Acute myeloid leukaemia', 'Oncological', {
    cause: 'Acquired mutations in a myeloid stem cell (e.g. FLT3, NPM1) that block maturation and drive proliferation.',
    mechanism: 'Immature blasts fail to differentiate and flood the marrow, crowding out normal red cells, platelets and neutrophils, then spill into the blood. Auer rods may be seen in the blasts.',
    visible: 'Marrow replaced by ≥20% myeloblasts, some containing needle-like Auer rods.',
    timeline: 'Develops over weeks; a medical emergency, rapidly fatal untreated.',
    symptoms: 'Fatigue and pallor from anaemia, bleeding from low platelets, infections from neutropenia.',
    src: 'robbins',
    labs: () => [
      L('Marrow blasts', 60, '%', '<5', 'robbins', '≥20% defines AML'),
      L('White cell count', 45, '10⁹/L', '4–11', 'tietz', 'often high with blasts'),
      L('Platelet count', 22, '10⁹/L', '150–400', 'tietz', 'low'),
      L('Haemoglobin', 7.4, 'g/dL', '13–17', 'tietz'),
    ],
  }),
  // ============================ ENDOCRINE / METABOLIC ============================
  d('hyperparathyroidism', 'Primary hyperparathyroidism', 'Endocrine', {
    cause: 'Usually a single benign parathyroid adenoma secreting parathyroid hormone without restraint.',
    mechanism: 'Excess PTH pulls calcium from bone, boosts renal calcium reabsorption and activates vitamin D, so blood calcium climbs while phosphate falls. Bone thins and kidney stones form.',
    visible: 'A hypercellular parathyroid adenoma; bone shows increased osteoclastic resorption.',
    timeline: 'Often silent for years, found on a routine calcium test.',
    symptoms: '"Stones, bones, groans and psychic moans" — kidney stones, bone pain, abdominal pain, depression.',
    src: 'guyton',
    labs: () => [
      L('Serum calcium', 2.95, 'mmol/L', '2.2–2.6', 'tietz', 'high'),
      L('Parathyroid hormone', 14, 'pmol/L', '1.6–7.2', 'tietz', 'inappropriately high'),
      L('Phosphate', 0.6, 'mmol/L', '0.8–1.5', 'tietz', 'low'),
      L('24-h urine calcium', 9, 'mmol/day', '2.5–7.5', 'tietz', 'raised'),
    ],
  }),
  d('pcos', 'Polycystic ovary syndrome', 'Endocrine', {
    cause: 'A common hormonal disorder tied to insulin resistance and excess ovarian androgens.',
    mechanism: 'High insulin and LH drive the ovarian theca cells to over-produce androgens; follicles arrest as small cysts rather than ovulating. Insulin resistance links it to metabolic syndrome.',
    visible: 'Ovaries with many small peripheral follicles arranged like a string of pearls.',
    timeline: 'From adolescence; a leading cause of infertility.',
    symptoms: 'Irregular or absent periods, acne, excess hair, weight gain and difficulty conceiving.',
    src: 'guyton',
    labs: () => [
      L('Testosterone', 3.2, 'nmol/L', '0.5–1.7', 'tietz', 'raised'),
      L('LH:FSH ratio', 2.8, 'ratio', '~1', 'guyton', 'often >2'),
      L('Fasting insulin', 22, 'mU/L', '2–10', 'tietz', 'insulin resistance'),
      L('Anti-Müllerian hormone', 65, 'pmol/L', '14–49', 'tietz', 'high follicle count'),
    ],
  }),
  // ============================ GYNAECOLOGICAL ============================
  d('endometriosis', 'Endometriosis', 'Gynaecological', {
    cause: 'Endometrial-type tissue growing outside the uterus, probably seeded by retrograde menstruation.',
    mechanism: 'Ectopic glands and stroma respond to the monthly oestrogen cycle, bleeding into the pelvis; the repeated bleeding and inflammation cause adhesions, scarring and chocolate cysts on the ovaries.',
    visible: 'Ectopic endometrial glands and stroma with haemosiderin-laden macrophages in the pelvis.',
    timeline: 'Through the reproductive years; tends to regress after menopause.',
    symptoms: 'Painful periods, chronic pelvic pain, pain with sex and subfertility.',
    src: 'robbins',
    labs: () => [
      L('CA-125', 85, 'U/mL', '<35', 'tietz', 'often raised, non-specific'),
      L('Laparoscopy', 1, 'lesions seen', 'none', 'robbins', 'the gold standard'),
    ],
  }),
  // ============================ DERMATOLOGICAL ============================
  d('psoriasis', 'Psoriasis (plaque)', 'Dermatological', {
    gene: 'HLA-Cw6 among others', inherit: 'polygenic',
    cause: 'A T-cell–driven autoimmune skin disease with a strong genetic component.',
    mechanism: 'Th17 cells and the IL-23/IL-17 axis drive keratinocytes to divide far too fast, so the epidermis thickens and sheds silvery scale before cells can mature. Dermal vessels dilate, giving the red base.',
    visible: 'Thick epidermis with retained nuclei in the scale (parakeratosis) and neutrophil microabscesses.',
    timeline: 'Chronic and relapsing, often from early adulthood; can involve joints.',
    symptoms: 'Well-defined red plaques with silvery scale on elbows, knees and scalp; nail pitting; sometimes arthritis.',
    src: 'robbins',
    labs: () => [
      L('Skin turnover time', 4, 'days', '28–30', 'robbins', 'keratinocytes race through'),
      L('C-reactive protein', 12, 'mg/L', '<5', 'tietz', 'if extensive/arthritic'),
    ],
  }),
  // ============================ NUTRITIONAL ============================
  d('scurvy', 'Scurvy (vitamin C deficiency)', 'Nutritional', {
    cause: 'Prolonged lack of dietary vitamin C (ascorbate).',
    mechanism: 'Ascorbate is needed to hydroxylate proline in collagen; without it collagen is unstable, so blood vessels, gums and wounds cannot hold together and old scars reopen.',
    visible: 'Perifollicular haemorrhages, corkscrew hairs and defective collagen in vessel walls.',
    timeline: 'Appears after weeks to months of deficiency; reverses within days of replacement.',
    symptoms: 'Bleeding swollen gums, easy bruising, poor wound healing, fatigue and joint pain.',
    src: 'guyton',
    labs: () => [
      L('Plasma vitamin C', 5, 'µmol/L', '>23', 'tietz', 'low — confirms it'),
      L('Haemoglobin', 10.8, 'g/dL', '12–16', 'tietz', 'anaemia of bleeding'),
    ],
  }),
  d('rickets', 'Rickets (vitamin D deficiency)', 'Nutritional', {
    cause: 'Deficiency of vitamin D (poor intake or little sunlight) in a growing child.',
    mechanism: 'Low vitamin D means too little calcium and phosphate are absorbed, so the growth-plate cartilage cannot mineralise; the soft, widened plates bow under the child\'s weight.',
    visible: 'Wide, disorganised, poorly mineralised growth plates with heaped-up cartilage.',
    timeline: 'During growth; corrected by vitamin D and calcium.',
    symptoms: 'Bowed legs, swollen wrists and costochondral junctions (rachitic rosary), delayed walking and teeth.',
    src: 'guyton',
    labs: () => [
      L('25-hydroxyvitamin D', 18, 'nmol/L', '>50', 'tietz', 'deficient'),
      L('Alkaline phosphatase', 650, 'U/L', '<350', 'tietz', 'high — osteoblast activity'),
      L('Phosphate', 0.7, 'mmol/L', '1.0–1.8', 'tietz', 'low (child range)'),
      L('Parathyroid hormone', 12, 'pmol/L', '1.6–7.2', 'tietz', 'secondary rise'),
    ],
  }),
  // ============================ PLANT ============================
  d('citrusCanker', 'Citrus canker', 'Plant', {
    cause: 'The bacterium Xanthomonas citri, spread by wind-driven rain and infected nursery stock.',
    mechanism: 'The bacterium enters through stomata and wounds and injects effectors that force host cells to divide and enlarge, raising corky, blistered lesions that crack the surface and let in secondary rot.',
    visible: 'Raised corky brown lesions with a water-soaked yellow halo on leaves, stems and fruit.',
    timeline: 'Lesions appear within days to weeks of infection in warm wet weather.',
    symptoms: 'Blemished unsaleable fruit, defoliation, dieback and whole groves quarantined or destroyed.',
    src: 'agrios',
    labs: () => [
      L('Lesion raised & corky', 1, 'present', 'absent', 'agrios', 'distinguishes from scab'),
      L('Water-soaked halo', 1, 'present', 'absent', 'agrios'),
    ],
  }),
  // ============================ FISH ============================
  d('dropsy', 'Dropsy (abdominal oedema)', 'Fish', {
    cause: 'A sign, not one disease: systemic bacterial infection (often Aeromonas) or kidney/osmoregulatory failure.',
    mechanism: 'Failing kidneys and leaky vessels let fluid build up in the body cavity; the swelling pushes the scales outward so the fish takes on a pinecone look.',
    visible: 'Fluid-distended body cavity; scales lifted away from the body.',
    timeline: 'Progresses over days; often fatal once the pinecone sign appears.',
    symptoms: 'Bloated belly, protruding scales, bulging eyes, lethargy and loss of appetite.',
    src: 'noga',
    labs: () => [
      L('Body-cavity fluid', 1, 'present', 'absent', 'noga', 'ascites'),
      L('Scale "pinecone" sign', 1, 'present', 'absent', 'noga', 'classic late sign'),
    ],
  }),
];
