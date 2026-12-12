// DISEASES — expansion pack 6. Same shape as diseases.js … diseases5.js.
// Values from Robbins, Guyton & Hall, Harrison's, Janeway, Murray, WHO/CDC, Tietz reference
// ranges, Agrios (plant) and Noga (fish). Learning tool, not medical advice.
const L = (name, value, unit, normal, src, note) => ({ name, value, unit, normal, src, note });
const d = (id, name, cat, o) => ({ id, name, cat, ...o });

export const DISEASES6 = [
  // ============================ GENETIC ============================
  d('gaucher', 'Gaucher disease (type 1)', 'Genetic', {
    gene: 'GBA (chr 1q22)', inherit: 'autosomal recessive',
    cause: 'Deficiency of the lysosomal enzyme glucocerebrosidase, so glucosylceramide cannot be broken down.',
    mechanism: 'Glucosylceramide accumulates in the lysosomes of macrophages, which swell into lipid-laden "Gaucher cells" that engorge the spleen, liver and marrow and crowd out normal haematopoiesis.',
    visible: 'Macrophages with a crumpled "tissue-paper" cytoplasm pack the marrow and red pulp.',
    timeline: 'Type 1 presents from childhood to adulthood; it spares the brain, unlike types 2 and 3.',
    symptoms: 'Massive splenomegaly, hepatomegaly, anaemia, thrombocytopenia, bone pain and avascular necrosis.',
    src: 'robbins',
    labs: () => [
      L('Leukocyte glucocerebrosidase', 1.2, 'nmol/h/mg', '>4.5', 'robbins', 'low — the diagnostic test'),
      L('Platelet count', 70, '10⁹/L', '150–400', 'tietz', 'hypersplenism'),
      L('Haemoglobin', 9.4, 'g/dL', '12–16', 'tietz'),
      L('Chitotriosidase', 8000, 'nmol/h/mL', '<150', 'robbins', 'macrophage burden marker'),
    ],
  }),
  d('osteogenesis', 'Osteogenesis imperfecta (type I)', 'Genetic', {
    gene: 'COL1A1 / COL1A2', inherit: 'autosomal dominant',
    cause: 'A mutation in type I collagen reduces the amount or quality of the main structural protein of bone.',
    mechanism: 'Weak collagen scaffolding leaves bone brittle; osteoblasts lay down matrix that cannot bear load, so trivial force fractures it. The same collagen defect thins the sclera, so the choroid shows through.',
    visible: 'Thin cortical bone with sparse trabeculae; sclerae look blue.',
    timeline: 'Recurrent fractures from infancy, often lessening after puberty.',
    symptoms: 'Multiple fractures, blue sclerae, early deafness, loose joints, small brittle teeth.',
    src: 'robbins',
    labs: () => [
      L('Serum calcium', 2.35, 'mmol/L', '2.2–2.6', 'tietz', 'usually normal'),
      L('Alkaline phosphatase', 160, 'U/L', '40–130', 'tietz', 'rises after fractures'),
      L('Bone mineral density (Z-score)', -2.8, 'SD', '>-2.0', 'robbins'),
    ],
  }),
  // ============================ METABOLIC ============================
  d('g6pdDeficiency', 'G6PD deficiency', 'Metabolic', {
    gene: 'G6PD (chr Xq28)', inherit: 'X-linked',
    cause: 'Low glucose-6-phosphate dehydrogenase, the enzyme that makes NADPH to defend the red cell against oxidants.',
    mechanism: 'Without NADPH the red cell cannot keep glutathione reduced, so an oxidant stress — fava beans, infection or certain drugs — denatures haemoglobin into Heinz bodies and the spleen tears the cells apart (haemolysis).',
    visible: 'Heinz bodies and "bite cells" on the blood film during a crisis.',
    timeline: 'Episodic acute haemolysis a day or two after an oxidant trigger, then recovery.',
    symptoms: 'Sudden jaundice, dark urine, fatigue and anaemia after a trigger; neonatal jaundice.',
    src: 'robbins',
    labs: () => [
      L('G6PD activity', 1.5, 'U/g Hb', '7–20', 'tietz', 'low (measure between crises)'),
      L('Reticulocyte count', 9, '%', '0.5–2.5', 'tietz', 'brisk response'),
      L('Unconjugated bilirubin', 60, 'µmol/L', '<17', 'tietz'),
      L('Haptoglobin', 0.1, 'g/L', '0.3–2.0', 'tietz', 'consumed'),
    ],
  }),
  d('alphaOneAntitrypsin', 'α1-antitrypsin deficiency', 'Genetic', {
    gene: 'SERPINA1 (PiZZ)', inherit: 'autosomal co-dominant',
    cause: 'A misfolded α1-antitrypsin protein that cannot leave the liver, so the lung loses its main defence against neutrophil elastase.',
    mechanism: 'Unopposed elastase digests alveolar walls, causing early emphysema, especially in smokers; meanwhile the misfolded protein polymerises inside hepatocytes and damages the liver.',
    visible: 'PAS-positive globules of retained protein in hepatocytes; basal panacinar emphysema.',
    timeline: 'Emphysema in the thirties to forties (earlier if smoking); liver disease from childhood to adulthood.',
    symptoms: 'Early breathlessness and emphysema, chronic liver disease, sometimes panniculitis.',
    src: 'robbins',
    labs: () => [
      L('Serum α1-antitrypsin', 0.4, 'g/L', '1.0–2.0', 'tietz', 'low'),
      L('FEV1 (% predicted)', 45, '%', '>80', 'guyton', 'airflow obstruction'),
      L('ALT', 70, 'U/L', '<40', 'tietz', 'if liver involved'),
    ],
  }),
  // ============================ ENDOCRINE ============================
  d('acromegaly', 'Acromegaly', 'Endocrine', {
    cause: 'A pituitary adenoma secreting growth hormone in an adult, after the growth plates have fused.',
    mechanism: 'Excess growth hormone drives the liver to make IGF-1, which thickens bone and soft tissue, enlarges organs and causes insulin resistance. Because the plates are fused, bones grow wider, not longer.',
    visible: 'A pituitary tumour; coarsened features and enlarged hands, feet and jaw.',
    timeline: 'Insidious over years, often diagnosed a decade after onset from old photographs.',
    symptoms: 'Enlarging hands, feet and jaw, coarse features, sweating, carpal tunnel, diabetes, visual field loss.',
    src: 'guyton',
    labs: () => [
      L('IGF-1', 90, 'nmol/L', '15–40', 'tietz', 'high — the screening test'),
      L('GH nadir on oral glucose', 5, 'µg/L', '<1', 'tietz', 'fails to suppress'),
      L('Fasting glucose', 7.8, 'mmol/L', '3.9–5.5', 'tietz'),
      L('Prolactin', 800, 'mU/L', '<500', 'tietz', 'co-secretion'),
    ],
  }),
  d('pheochromocytoma', 'Phaeochromocytoma', 'Endocrine', {
    cause: 'A catecholamine-secreting tumour of the adrenal medulla (or extra-adrenal paraganglia).',
    mechanism: 'The tumour pours adrenaline and noradrenaline into the blood in surges, so α and β adrenergic receptors drive episodic severe hypertension, tachycardia and vasoconstriction. Chronic excess can cause a catecholamine cardiomyopathy.',
    visible: 'An adrenal medullary tumour of chromaffin cells.',
    timeline: 'Paroxysms of minutes, on a background of sustained or labile hypertension.',
    symptoms: 'Episodic pounding headache, palpitations, drenching sweats, pallor and severe hypertension.',
    src: 'guyton',
    labs: () => [
      L('Plasma free metanephrines', 1200, 'pg/mL', '<120', 'tietz', 'high — the key test'),
      L('24 h urinary catecholamines', 5, '× upper limit', '<1', 'tietz'),
      L('Fasting glucose', 7.0, 'mmol/L', '3.9–5.5', 'tietz', 'β-driven'),
      L('Systolic BP (paroxysm)', 220, 'mmHg', '<120', 'guyton'),
    ],
  }),
  // ============================ HEMATOLOGIC ============================
  d('vonWillebrand', 'Von Willebrand disease', 'Hematologic', {
    gene: 'VWF (chr 12p13.31)', inherit: 'autosomal dominant (type 1, commonest)',
    cause: 'Too little, or faulty, von Willebrand factor — the protein that glues platelets to injured vessel wall and carries factor VIII.',
    mechanism: 'Without enough vWF, platelets cannot stick to exposed collagen, so primary haemostasis fails; factor VIII, unprotected, also falls, mildly impairing the clotting cascade. The result is mucosal, platelet-type bleeding.',
    visible: 'Reduced platelet adhesion on the vessel wall; otherwise normal-looking blood.',
    timeline: 'Lifelong tendency to bruise and bleed, often mild and first noticed at surgery or menstruation.',
    symptoms: 'Easy bruising, nosebleeds, heavy periods, bleeding after dental work or surgery.',
    src: 'robbins',
    labs: () => [
      L('vWF antigen', 25, '%', '50–150', 'tietz', 'low'),
      L('Ristocetin cofactor activity', 22, '%', '50–150', 'tietz', 'low'),
      L('Factor VIII', 40, '%', '50–150', 'tietz', 'low-normal'),
      L('Platelet count', 250, '10⁹/L', '150–400', 'tietz', 'normal'),
    ],
  }),
  d('multipleMyeloma', 'Multiple myeloma', 'Hematologic', {
    cause: 'A malignant clone of plasma cells in the bone marrow secreting a single (monoclonal) immunoglobulin.',
    mechanism: 'The clone crowds out normal marrow, secretes factors that activate osteoclasts (lytic bone lesions and hypercalcaemia), and pours out monoclonal light chains that damage the kidney. Normal antibody production collapses, so infections recur.',
    visible: 'Sheets of atypical plasma cells in the marrow; punched-out lytic skull lesions.',
    timeline: 'Often preceded for years by symptomless monoclonal gammopathy (MGUS).',
    symptoms: 'Bone pain and fractures, anaemia, recurrent infection, renal failure, hypercalcaemia ("CRAB").',
    src: 'robbins',
    labs: () => [
      L('Serum monoclonal protein', 45, 'g/L', '0', 'tietz', 'M-spike on electrophoresis'),
      L('Marrow plasma cells', 40, '%', '<5', 'robbins'),
      L('Serum calcium', 3.0, 'mmol/L', '2.2–2.6', 'tietz', 'high'),
      L('Serum creatinine', 180, 'µmol/L', '60–110', 'tietz', 'cast nephropathy'),
    ],
  }),
  // ============================ RENAL ============================
  d('nephroticMcd', 'Nephrotic syndrome (minimal change)', 'Renal', {
    cause: 'A circulating factor (often T-cell derived) injures the podocyte, the commonest cause of nephrotic syndrome in children.',
    mechanism: 'Podocyte foot processes efface, so the glomerular filter loses its charge barrier and leaks albumin. Heavy proteinuria drops plasma albumin and oncotic pressure, so fluid moves to the tissues as oedema.',
    visible: 'Light microscopy looks normal; electron microscopy shows diffuse foot-process effacement.',
    timeline: 'Abrupt oedema; usually steroid-responsive within weeks, often relapsing.',
    symptoms: 'Periorbital and dependent oedema, frothy urine, weight gain; infection and thrombosis risk.',
    src: 'robbins',
    labs: () => [
      L('Urine protein', 6.5, 'g/24 h', '<0.15', 'tietz', 'nephrotic range'),
      L('Serum albumin', 18, 'g/L', '35–50', 'tietz', 'low'),
      L('Serum cholesterol', 9.5, 'mmol/L', '<5.0', 'tietz', 'reactive rise'),
      L('Serum creatinine', 55, 'µmol/L', '60–110', 'tietz', 'usually preserved'),
    ],
  }),
  // ============================ CARDIOVASCULAR ============================
  d('infectiveEndocarditis', 'Infective endocarditis', 'Cardiovascular', {
    cause: 'Bacteria (often viridans streptococci or Staphylococcus aureus) colonise a heart valve.',
    mechanism: 'Organisms lodge on damaged or prosthetic endocardium and build a fibrin-platelet vegetation that shields them from immune cells and antibiotics. Fragments embolise; immune complexes injure kidney and skin.',
    visible: 'Friable valve vegetations teeming with bacteria.',
    timeline: 'Acute and fulminant with S. aureus; subacute over weeks with viridans streptococci.',
    symptoms: 'Fever, new murmur, Janeway lesions, Osler nodes, splinter haemorrhages, embolic stroke.',
    src: 'murray',
    labs: () => [
      L('Blood cultures positive', 3, 'of 3 sets', '0', 'clsi', 'persistent bacteraemia'),
      L('CRP', 140, 'mg/L', '<5', 'tietz'),
      L('ESR', 80, 'mm/h', '<20', 'tietz'),
      L('Haemoglobin', 10.5, 'g/dL', '12–16', 'tietz', 'anaemia of chronic disease'),
    ],
  }),
  // ============================ NEUROLOGIC ============================
  d('myastheniaGravis', 'Myasthenia gravis', 'Neurologic', {
    cause: 'Autoantibodies against the nicotinic acetylcholine receptor at the neuromuscular junction.',
    mechanism: 'Antibodies block and internalise ACh receptors and fix complement on the postsynaptic membrane, so each nerve impulse recruits fewer receptors. Transmission fails progressively with use — the defining fatigability.',
    visible: 'Simplified, flattened postsynaptic folds with reduced receptor density.',
    timeline: 'Fluctuating weakness worse through the day; crisis can threaten the airway.',
    symptoms: 'Ptosis, diplopia, fatigable proximal weakness, bulbar and respiratory weakness in crisis.',
    src: 'kandel',
    labs: () => [
      L('Anti-AChR antibody', 12, 'nmol/L', '<0.5', 'tietz', 'positive in ~85%'),
      L('Repetitive stimulation decrement', 25, '%', '<10', 'kandel', 'decremental response'),
      L('Forced vital capacity', 1.2, 'L', '>3', 'guyton', 'falls in crisis'),
    ],
  }),
  d('guillainBarre', 'Guillain–Barré syndrome', 'Neurologic', {
    cause: 'A post-infectious autoimmune attack (often after Campylobacter) on peripheral nerve myelin via molecular mimicry.',
    mechanism: 'Antibodies and macrophages strip myelin from peripheral nerves, slowing or blocking conduction; demyelination ascends from the legs. Autonomic fibres are often involved.',
    visible: 'Segmental demyelination with macrophages peeling myelin off axons.',
    timeline: 'Ascending weakness over days to two weeks, then plateau and slow recovery.',
    symptoms: 'Ascending symmetric weakness, areflexia, paraesthesiae, autonomic instability, respiratory failure.',
    src: 'kandel',
    labs: () => [
      L('CSF protein', 1.2, 'g/L', '0.15–0.45', 'tietz', 'raised'),
      L('CSF white cells', 3, '10⁶/L', '<5', 'tietz', 'normal — "albuminocytologic dissociation"'),
      L('Nerve conduction velocity', 25, 'm/s', '>45', 'kandel', 'slowed'),
    ],
  }),
  // ============================ INFECTIOUS ============================
  d('tetanus', 'Tetanus', 'Infectious', {
    cause: 'The neurotoxin of Clostridium tetani, whose spores enter a dirty wound and germinate in dead, oxygen-poor tissue.',
    mechanism: 'Tetanospasmin travels up motor nerves to the spinal cord and blocks the release of the inhibitory transmitters glycine and GABA from Renshaw cells. With inhibition removed, motor neurons fire unchecked and muscles go into sustained spasm.',
    visible: 'A deceptively minor wound; generalised muscle rigidity.',
    timeline: 'Incubation of days to weeks after injury; spasms then worsen over days.',
    symptoms: 'Lockjaw (trismus), the fixed grimace (risus sardonicus), arched-back spasms (opisthotonus), autonomic storms.',
    src: 'who',
    labs: () => [
      L('Clinical diagnosis', 1, 'qualitative', 'n/a', 'who', 'no lab confirms it reliably'),
      L('Serum anti-tetanus IgG', 0.01, 'IU/mL', '>0.1', 'who', 'unprotected'),
      L('Creatine kinase', 2000, 'U/L', '<200', 'tietz', 'from sustained spasm'),
    ],
  }),
  d('leptospirosis', 'Leptospirosis', 'Infectious', {
    cause: 'The spirochaete Leptospira, caught from water contaminated with animal urine.',
    mechanism: 'Leptospires spread through the blood and burrow into endothelium and renal tubules, causing vasculitis, interstitial nephritis and, in severe Weil disease, liver and lung injury.',
    visible: 'Interstitial nephritis and vasculitis with corkscrew bacteria in tissue.',
    timeline: 'Biphasic — a flu-like septicaemic phase, then an immune phase with organ involvement.',
    symptoms: 'Fever, severe myalgia, conjunctival suffusion, jaundice, acute kidney injury, pulmonary haemorrhage.',
    src: 'murray',
    labs: () => [
      L('Serum creatinine', 320, 'µmol/L', '60–110', 'tietz', 'acute kidney injury'),
      L('Total bilirubin', 180, 'µmol/L', '<21', 'tietz', 'Weil disease'),
      L('Creatine kinase', 1500, 'U/L', '<200', 'tietz', 'myositis'),
      L('Platelet count', 60, '10⁹/L', '150–400', 'tietz'),
    ],
  }),
  // ============================ AUTOIMMUNE ============================
  d('goodpasture', "Goodpasture's disease", 'Autoimmune', {
    cause: 'Autoantibodies against the α3 chain of type IV collagen in basement membrane.',
    mechanism: 'Anti-GBM antibodies bind the shared collagen of the glomerular and alveolar basement membranes and fix complement, so the kidney filter and the lung capillaries are attacked together — a rapidly progressive glomerulonephritis with lung haemorrhage.',
    visible: 'Linear antibody deposition along the glomerular basement membrane; crescents in Bowman\'s space.',
    timeline: 'Days to weeks — one of the true nephrological emergencies.',
    symptoms: 'Haemoptysis, breathlessness, haematuria, rapidly failing kidneys.',
    src: 'janeway',
    labs: () => [
      L('Anti-GBM antibody', 120, 'U/mL', '<20', 'tietz', 'diagnostic'),
      L('Serum creatinine', 450, 'µmol/L', '60–110', 'tietz', 'rapidly rising'),
      L('Urine red-cell casts', 1, 'present', 'absent', 'robbins', 'glomerular bleeding'),
      L('Haemoglobin', 8.5, 'g/dL', '12–16', 'tietz', 'pulmonary haemorrhage'),
    ],
  }),
  d('hashimoto', "Hashimoto's thyroiditis", 'Autoimmune', {
    cause: 'Autoimmune destruction of the thyroid, with antibodies to thyroid peroxidase and thyroglobulin.',
    mechanism: 'T cells and autoantibodies destroy thyroid follicular cells; failing output of thyroid hormone releases the pituitary from feedback, so TSH rises in an attempt to drive the gland.',
    visible: 'Thyroid packed with lymphoid follicles and Hürthle-cell change.',
    timeline: 'Gradual hypothyroidism over years, sometimes a transient hyperthyroid phase first.',
    symptoms: 'Fatigue, cold intolerance, weight gain, dry skin, constipation, goitre, bradycardia.',
    src: 'guyton',
    labs: () => [
      L('TSH', 22, 'mU/L', '0.4–4.0', 'tietz', 'high — primary hypothyroidism'),
      L('Free T4', 7, 'pmol/L', '9–25', 'tietz', 'low'),
      L('Anti-TPO antibody', 600, 'IU/mL', '<35', 'tietz', 'the marker'),
      L('Total cholesterol', 7.2, 'mmol/L', '<5.0', 'tietz'),
    ],
  }),
  // ============================ RESPIRATORY ============================
  d('pulmonaryEmbolism', 'Pulmonary embolism', 'Cardiovascular', {
    cause: 'A deep-vein thrombus breaks off and lodges in the pulmonary arteries.',
    mechanism: 'Clot obstructs pulmonary blood flow, creating dead space that is ventilated but not perfused; gas exchange fails and acute right-heart strain can cause collapse. Reflex hyperventilation lowers CO₂.',
    visible: 'Thromboembolus wedged in a pulmonary artery branch.',
    timeline: 'Sudden onset; massive embolism can kill within minutes.',
    symptoms: 'Sudden dyspnoea, pleuritic chest pain, tachycardia, haemoptysis, syncope in massive PE.',
    src: 'guyton',
    labs: () => [
      L('D-dimer', 3200, 'ng/mL', '<500', 'tietz', 'sensitive, not specific'),
      L('Arterial PaO₂', 8.0, 'kPa', '11–13', 'tietz', 'hypoxaemia'),
      L('Arterial PaCO₂', 3.8, 'kPa', '4.7–6.0', 'tietz', 'low — hyperventilation'),
      L('Troponin', 60, 'ng/L', '<14', 'tietz', 'right-heart strain'),
    ],
  }),
  // ============================ PLANT ============================
  d('riceBlast', 'Rice blast', 'Plant', {
    cause: 'The fungus Magnaporthe oryzae, the most destructive disease of the world\'s most important food crop.',
    mechanism: 'A spore lands on the leaf and forms an appressorium that builds up enormous turgor pressure — tens of atmospheres — to punch a peg straight through the plant cuticle; the fungus then spreads inside, killing tissue in diamond-shaped lesions.',
    visible: 'Diamond-shaped grey lesions with brown borders on leaves; rotted panicle necks.',
    timeline: 'Lesions in days under humid conditions; epidemics can destroy a whole paddy.',
    symptoms: 'Leaf lesions, collapsed "neck rot" of the grain head, empty grains, yield loss.',
    src: 'agrios',
    labs: () => [
      L('Appressorium turgor pressure', 8, 'MPa', '0', 'agrios', 'penetration force'),
      L('Lesion sporulation', 1e5, 'spores/lesion', '0', 'agrios'),
    ],
  }),
  // ============================ FISH ============================
  d('columnaris', 'Columnaris disease', 'Fish', {
    cause: 'The bacterium Flavobacterium columnare, a common gliding bacterium of fresh water.',
    mechanism: 'Bacteria colonise the gill and skin, glide into the tissue in "haystack" columns, and secrete proteases that digest the epithelium; damage to the gills wrecks gas exchange and salt balance, often killing fast in warm water.',
    visible: 'Greyish-white "saddleback" patches on the skin and ragged, eroding gills.',
    timeline: 'Hours to days; acutely lethal strains kill before external signs are marked.',
    symptoms: 'Pale skin lesions, frayed fins, eroded gills, laboured breathing, rapid mortality.',
    src: 'noga',
    labs: () => [
      L('Gill bacterial load', 1e7, 'CFU/g', '0', 'noga'),
      L('Plasma chloride', 95, 'mmol/L', '120–150', 'fishphys', 'gill damage'),
      L('Plasma lactate', 8, 'mmol/L', '<2', 'fishphys', 'hypoxic stress'),
    ],
  }),
];
