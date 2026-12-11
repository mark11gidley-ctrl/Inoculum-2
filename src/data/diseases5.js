// DISEASES — expansion pack 4. Same shape as diseases.js/diseases2.js/diseases3.js.
// Values from Robbins, Guyton & Hall, Harrison's, Janeway, Murray, WHO/CDC, Tietz reference
// ranges, Agrios (plant) and Noga (fish). Learning tool, not medical advice.
import { forEachCell } from '../sim/disease.js';

const L = (name, value, unit, normal, src, note) => ({ name, value, unit, normal, src, note });
const d = (id, name, cat, o) => ({ id, name, cat, ...o });

// ============================ GENETIC ============================
export const GENETIC4 = [
  d('wilson', 'Wilson disease', 'Genetic', {
    gene: 'ATP7B (chr 13q14.3)', inherit: 'autosomal recessive',
    cause: 'Loss of the copper-transporting ATPase ATP7B, so the liver cannot excrete copper into bile or load it onto ceruloplasmin.',
    mechanism: 'Copper accumulates first in hepatocytes, then spills into the blood and deposits in brain, cornea and kidney. Free copper drives Fenton chemistry and oxidative injury.',
    visible: 'Copper-laden hepatocytes swell and die; a golden-brown Kayser–Fleischer ring forms at the corneal edge.',
    timeline: 'Liver disease from the first decade; neuropsychiatric signs from the second to third.',
    symptoms: 'Hepatitis or cirrhosis, tremor, dystonia, dysarthria, personality change, Kayser–Fleischer rings.',
    src: 'robbins',
    labs: () => [
      L('Serum ceruloplasmin', 0.08, 'g/L', '0.20–0.60', 'tietz', 'low — not loaded with copper'),
      L('24 h urinary copper', 320, 'µg/24 h', '<40', 'tietz', 'high'),
      L('Serum free copper', 32, 'µg/dL', '<15', 'tietz'),
      L('ALT', 180, 'U/L', '<40', 'tietz'),
    ],
  }),
  d('hemochromatosis', 'Hereditary haemochromatosis', 'Genetic', {
    gene: 'HFE (chr 6p22.2), most often C282Y', inherit: 'autosomal recessive',
    cause: 'HFE mutation lowers hepcidin, so the gut absorbs iron without restraint.',
    mechanism: 'Iron overloads parenchymal cells of liver, pancreas, heart and pituitary; it catalyses free-radical injury, fibrosis and, in the end, organ failure.',
    visible: 'Iron-laden hepatocytes stain blue with Prussian blue; the skin bronzes as iron and melanin build up.',
    timeline: 'Iron accumulates over decades; symptoms usually after age 40, later in women because menstruation sheds iron.',
    symptoms: 'Fatigue, arthralgia, "bronze diabetes", cirrhosis, cardiomyopathy, hypogonadism.',
    src: 'robbins',
    labs: () => [
      L('Transferrin saturation', 85, '%', '20–45', 'tietz', 'the screening test'),
      L('Serum ferritin', 1800, 'ng/mL', '30–300', 'tietz'),
      L('Serum iron', 220, 'µg/dL', '60–170', 'tietz'),
      L('Fasting glucose', 9.8, 'mmol/L', '3.9–5.5', 'tietz', 'pancreatic islet damage'),
    ],
  }),
  d('fabry', 'Fabry disease', 'Genetic', {
    gene: 'GLA (chr Xq22.1)', inherit: 'X-linked',
    cause: 'Deficiency of α-galactosidase A, a lysosomal enzyme.',
    mechanism: 'Globotriaosylceramide (Gb3) accumulates in lysosomes of vascular endothelium, kidney podocytes, cardiomyocytes and nerves, narrowing vessels and injuring organs.',
    visible: 'Endothelial and kidney cells fill with lamellar lipid inclusions ("zebra bodies").',
    timeline: 'Burning pain and angiokeratomas in childhood; renal and cardiac failure in adulthood.',
    symptoms: 'Acroparaesthesia, angiokeratoma, corneal whorls, proteinuria, left ventricular hypertrophy, early stroke.',
    src: 'robbins',
    labs: () => [
      L('α-galactosidase A activity', 0.5, 'nmol/h/mg', '>4', 'tietz', 'leukocyte assay'),
      L('Plasma lyso-Gb3', 45, 'ng/mL', '<1.3', 'tietz'),
      L('Urine protein', 1.8, 'g/24 h', '<0.15', 'tietz'),
    ],
  }),
  d('pompe', 'Pompe disease (GSD II)', 'Genetic', {
    gene: 'GAA (chr 17q25.3)', inherit: 'autosomal recessive',
    cause: 'Deficiency of acid α-glucosidase, the lysosomal enzyme that breaks glycogen.',
    mechanism: 'Glycogen fills lysosomes of cardiac and skeletal muscle; the lysosomes rupture and the muscle fibre is destroyed.',
    visible: 'Muscle cells balloon with glycogen-stuffed vacuoles.',
    timeline: 'Infantile form: hypertrophic cardiomyopathy and death before age 1 if untreated; late-onset: slow limb-girdle weakness.',
    symptoms: 'Floppy infant, massive cardiomegaly, respiratory failure; or adult proximal weakness.',
    src: 'robbins',
    labs: () => [
      L('Acid α-glucosidase (GAA)', 0.4, 'nmol/h/mg', '>3', 'tietz'),
      L('Creatine kinase', 1500, 'U/L', '<200', 'tietz'),
      L('Urinary Glc4 tetrasaccharide', 18, 'mmol/mol Cr', '<3', 'tietz'),
    ],
  }),
  d('nf1', 'Neurofibromatosis type 1', 'Genetic', {
    gene: 'NF1 (chr 17q11.2) — neurofibromin', inherit: 'autosomal dominant',
    cause: 'Loss of neurofibromin, a GTPase-activating protein that switches off Ras.',
    mechanism: 'Without neurofibromin, Ras stays active and drives growth of Schwann cells and other neural-crest derivatives; a second somatic hit produces each tumour.',
    visible: 'Schwann-cell nests expand into soft neurofibromas along nerves; pigment cells make café-au-lait macules.',
    timeline: 'Café-au-lait spots from birth; neurofibromas and complications accumulate through life.',
    symptoms: 'Café-au-lait macules, cutaneous neurofibromas, Lisch nodules, optic glioma, scoliosis, learning difficulty.',
    src: 'robbins',
    labs: () => [
      L('NF1 genetic test', 'pathogenic variant', '', 'wild-type', 'robbins'),
      L('Café-au-lait macules (>5 mm)', 8, 'count', '≥6 is a criterion', 'robbins'),
      L('Slit-lamp Lisch nodules', 'present', '', 'absent', 'robbins'),
    ],
  }),
  d('galactosemia', 'Classic galactosaemia', 'Genetic', {
    gene: 'GALT (chr 9p13.3)', inherit: 'autosomal recessive',
    cause: 'Deficiency of galactose-1-phosphate uridyltransferase.',
    mechanism: 'Galactose-1-phosphate and galactitol accumulate once milk is fed, poisoning liver, brain and lens; cataracts form as galactitol draws water into the lens.',
    visible: 'Hepatocytes swell and lens fibres cloud within days of the first milk feeds.',
    timeline: 'Vomiting, jaundice and E. coli sepsis in the first week of life; irreversible unless lactose is stopped.',
    symptoms: 'Failure to thrive, jaundice, hepatomegaly, cataracts, sepsis, later developmental delay.',
    src: 'robbins',
    labs: () => [
      L('RBC GALT activity', 0.3, 'U/g Hb', '18–28', 'tietz'),
      L('Urine reducing substances', 'positive', '', 'negative', 'tietz'),
      L('Total bilirubin', 12, 'mg/dL', '0.2–1.2', 'tietz'),
    ],
  }),
];

// ============================ INFECTIOUS ============================
export const INFECTIOUS4 = [
  d('pneumococcus', 'Pneumococcal pneumonia', 'Infectious', {
    pathogen: 'Streptococcus pneumoniae (Gram-positive diplococcus)',
    cause: 'Inhaled or aspirated pneumococci reach the alveoli in a susceptible host.',
    mechanism: 'The polysaccharide capsule resists phagocytosis; pneumolysin and the host inflammatory response flood alveoli with neutrophils and fibrin-rich exudate, so the lobe consolidates and gas exchange fails.',
    visible: 'Alveolar spaces pack with neutrophils and bacteria while the walls stay intact.',
    timeline: 'Abrupt onset over hours; red then grey hepatisation over days, resolution in a week with treatment.',
    symptoms: 'Fever, rigors, pleuritic chest pain, rusty sputum, breathlessness.',
    src: 'murray',
    labs: () => [
      L('White cell count', 18, '×10⁹/L', '4–11', 'tietz', 'neutrophilia'),
      L('CRP', 240, 'mg/L', '<5', 'tietz'),
      L('Blood culture', 'S. pneumoniae', '', 'no growth', 'murray'),
      L('SpO₂ (room air)', 89, '%', '95–100', 'guyton'),
    ],
  }),
  d('meningococcus', 'Meningococcal meningitis', 'Infectious', {
    pathogen: 'Neisseria meningitidis (Gram-negative diplococcus)',
    cause: 'Nasopharyngeal carriage invades the blood and crosses into the cerebrospinal fluid.',
    mechanism: 'Endotoxin (LOS) triggers massive cytokine release and disseminated intravascular coagulation; meningeal inflammation raises intracranial pressure.',
    visible: 'Neutrophils flood the subarachnoid space; skin vessels thrombose, giving a non-blanching purpuric rash.',
    timeline: 'Fulminant — deterioration within hours; a medical emergency.',
    symptoms: 'Fever, severe headache, neck stiffness, photophobia, purpuric rash, shock.',
    src: 'murray',
    labs: () => [
      L('CSF white cells', 4200, '/µL', '<5', 'tietz', 'neutrophils'),
      L('CSF glucose', 1.1, 'mmol/L', '2.5–4.4', 'tietz', 'bacteria consume it'),
      L('CSF protein', 2.8, 'g/L', '0.15–0.45', 'tietz'),
      L('CSF Gram stain', 'Gram-negative diplococci', '', 'none', 'murray'),
    ],
  }),
  d('typhoid', 'Typhoid fever', 'Infectious', {
    pathogen: 'Salmonella enterica serovar Typhi',
    cause: 'Faecal-oral spread through contaminated food or water.',
    mechanism: 'The bacterium survives inside macrophages and spreads through the lymphatics and blood; it seeds Peyer\'s patches, which can ulcerate and perforate the bowel.',
    visible: 'Macrophages engorged with bacteria enlarge the Peyer\'s patches of the ileum.',
    timeline: 'Incubation 7–14 days; stepwise fever over weeks if untreated.',
    symptoms: 'Sustained fever, relative bradycardia, rose spots, abdominal pain, constipation then diarrhoea.',
    src: 'who',
    labs: () => [
      L('Blood culture', 'S. Typhi', '', 'no growth', 'murray', 'best in week 1'),
      L('White cell count', 3.2, '×10⁹/L', '4–11', 'tietz', 'leukopenia is characteristic'),
      L('ALT', 95, 'U/L', '<40', 'tietz'),
    ],
  }),
  d('tetanus', 'Tetanus', 'Infectious', {
    pathogen: 'Clostridium tetani (spore-forming anaerobe)',
    cause: 'Spores enter a deep or dirty wound and germinate in low-oxygen tissue.',
    mechanism: 'Tetanospasmin travels up the nerve to the spinal cord and blocks release of the inhibitory transmitters glycine and GABA, so motor neurons fire unopposed.',
    visible: 'Motor neurons lose their inhibitory brake and drive continuous muscle contraction.',
    timeline: 'Incubation 3–21 days; spasms worsen for a week then slowly settle over weeks.',
    symptoms: 'Trismus (lockjaw), risus sardonicus, opisthotonus, painful generalised spasms, autonomic instability.',
    src: 'cdc',
    labs: () => [
      L('Spatula test', 'positive (reflex spasm)', '', 'negative', 'cdc', 'touching the pharynx provokes a bite'),
      L('Serum anti-tetanus antibody', 0.01, 'IU/mL', '>0.1 protective', 'who'),
      L('Wound culture (C. tetani)', 'often negative', '', 'no growth', 'murray', 'the diagnosis is clinical'),
    ],
  }),
  d('pertussis', 'Whooping cough (pertussis)', 'Infectious', {
    pathogen: 'Bordetella pertussis',
    cause: 'Droplet spread; highly contagious in the unvaccinated.',
    mechanism: 'Pertussis toxin and tracheal cytotoxin paralyse and kill ciliated airway cells, so mucus is not cleared and paroxysmal coughing follows.',
    visible: 'Ciliated respiratory cells are poisoned and stop beating; mucus pools.',
    timeline: 'Catarrhal week, then 2–6 weeks of paroxysmal cough, then slow recovery ("100-day cough").',
    symptoms: 'Fits of coughing ending in an inspiratory whoop, post-tussive vomiting, apnoea in infants.',
    src: 'cdc',
    cellHook: (c, type) => { if (type.id === 'ciliated') c.hookDmg = (c.hookDmg || 0) + 1e-6; },
    labs: () => [
      L('Lymphocyte count', 28, '×10⁹/L', '1–4', 'tietz', 'toxin-driven lymphocytosis'),
      L('Nasopharyngeal PCR', 'B. pertussis positive', '', 'negative', 'cdc'),
    ],
  }),
  d('dengue', 'Dengue fever', 'Infectious', {
    pathogen: 'Dengue virus (flavivirus, 4 serotypes), Aedes mosquito',
    cause: 'A mosquito bite delivers the virus; a second infection with another serotype raises the risk of severe disease.',
    mechanism: 'The virus infects monocytes and dendritic cells; in severe dengue, antibody-dependent enhancement and cytokines make capillaries leak plasma, dropping the circulating volume.',
    visible: 'Infected monocytes shed virus while leaky capillaries let plasma escape into tissues.',
    timeline: 'Fever 2–7 days, then a critical plasma-leak phase around defervescence, then recovery.',
    symptoms: 'High fever, severe myalgia ("breakbone"), retro-orbital pain, rash; warning signs of shock and bleeding.',
    src: 'who',
    labs: () => [
      L('Platelet count', 35, '×10⁹/L', '150–400', 'tietz', 'thrombocytopenia'),
      L('Haematocrit', 52, '%', '36–46', 'tietz', 'rises with plasma leak'),
      L('NS1 antigen', 'positive', '', 'negative', 'who'),
      L('ALT', 140, 'U/L', '<40', 'tietz'),
    ],
  }),
  d('measles', 'Measles', 'Infectious', {
    pathogen: 'Measles virus (morbillivirus, paramyxovirus)',
    cause: 'Airborne; one of the most contagious human viruses (R₀ 12–18).',
    mechanism: 'The virus enters through the respiratory tract, replicates in lymphoid tissue and spreads through the blood; it transiently wipes out immune memory ("immune amnesia").',
    visible: 'Infected epithelial and lymphoid cells fuse into multinucleate giant cells.',
    timeline: 'Incubation ~10 days; prodrome, then rash spreading head-to-toe, clearing over a week.',
    symptoms: 'Fever, cough, coryza, conjunctivitis, Koplik spots, maculopapular rash; pneumonia and encephalitis as complications.',
    src: 'who',
    labs: () => [
      L('Measles-specific IgM', 'positive', '', 'negative', 'who'),
      L('Measles RNA (RT-PCR)', 'detected', '', 'not detected', 'who'),
      L('Lymphocyte count', 1.1, '×10⁹/L', '1–4', 'tietz', 'transient leukopenia'),
    ],
  }),
  d('rabies', 'Rabies', 'Infectious', {
    pathogen: 'Rabies virus (lyssavirus, rhabdovirus)',
    cause: 'Bite of an infected mammal inoculates virus into muscle.',
    mechanism: 'The virus travels retrograde up peripheral nerves to the CNS, then centrifugally to the salivary glands; it causes encephalitis that is almost always fatal once symptoms begin.',
    visible: 'Neurons develop cytoplasmic Negri bodies packed with viral protein.',
    timeline: 'Incubation weeks to months; once symptomatic, death within days.',
    symptoms: 'Prodromal paraesthesia at the bite, then hydrophobia, aerophobia, agitation, paralysis, coma.',
    src: 'who',
    labs: () => [
      L('Saliva RT-PCR', 'positive', '', 'negative', 'who'),
      L('Nuchal skin biopsy (DFA)', 'rabies antigen present', '', 'absent', 'who'),
      L('CSF', 'lymphocytic pleocytosis', '', 'normal', 'tietz'),
    ],
  }),
  d('hepb', 'Hepatitis B', 'Infectious', {
    pathogen: 'Hepatitis B virus (hepadnavirus, DNA)',
    cause: 'Blood or sexual contact; mother-to-child transmission is common in endemic areas.',
    mechanism: 'The virus itself is not very cytopathic; cytotoxic T cells attacking infected hepatocytes cause the liver injury. Chronic infection drives cirrhosis and hepatocellular carcinoma.',
    visible: 'Hepatocytes with a "ground-glass" cytoplasm full of surface antigen; lymphocytes attack them.',
    timeline: 'Acute hepatitis over weeks; 5–10% of adults (most infected infants) progress to chronic infection.',
    symptoms: 'Fatigue, jaundice, right-upper-quadrant pain; often silent until cirrhosis.',
    src: 'robbins',
    labs: () => [
      L('HBsAg', 'positive', '', 'negative', 'robbins'),
      L('ALT', 650, 'U/L', '<40', 'tietz', 'acute phase'),
      L('HBV DNA', 2.0e7, 'IU/mL', 'undetectable', 'who'),
      L('Total bilirubin', 5.5, 'mg/dL', '0.2–1.2', 'tietz'),
    ],
  }),
  d('pseudomonasinf', 'Pseudomonas infection', 'Infectious', {
    pathogen: 'Pseudomonas aeruginosa (Gram-negative aerobe)',
    cause: 'An opportunist of burns, ventilators, catheters, cystic-fibrosis lungs and the immunocompromised.',
    mechanism: 'It forms biofilms and secretes exotoxin A, elastase and pyocyanin; intrinsic efflux pumps and low outer-membrane permeability make it hard to kill.',
    visible: 'Bacteria build a green-pigmented biofilm over tissue and devices.',
    timeline: 'Acute invasive infection, or chronic biofilm colonisation over months to years.',
    symptoms: 'Depends on site: pneumonia, wound infection with blue-green pus and fruity odour, sepsis.',
    src: 'murray',
    labs: () => [
      L('Wound culture', 'P. aeruginosa', '', 'no growth', 'murray'),
      L('White cell count', 16, '×10⁹/L', '4–11', 'tietz'),
    ],
  }),
  d('leprosy', 'Leprosy (Hansen disease)', 'Infectious', {
    pathogen: 'Mycobacterium leprae',
    cause: 'Prolonged close contact; the bacterium prefers cool skin and peripheral nerves.',
    mechanism: 'It invades Schwann cells and macrophages; the clinical form depends on the host — tuberculoid (strong cell-mediated immunity, few bacilli) to lepromatous (weak immunity, abundant bacilli).',
    visible: 'Macrophages full of acid-fast bacilli ("lepra cells") and damaged Schwann cells.',
    timeline: 'Very slow — incubation of years; nerve damage accumulates over decades.',
    symptoms: 'Hypopigmented anaesthetic skin patches, thickened nerves, loss of sensation, deformity.',
    src: 'murray',
    labs: () => [
      L('Slit-skin smear (AFB)', 'acid-fast bacilli seen', '', 'none', 'murray'),
      L('Bacterial index', 4, '+ (0–6)', '0', 'who', 'high at the lepromatous end'),
      L('Skin biopsy', 'granuloma / foamy macrophages', '', 'normal', 'murray'),
    ],
  }),
];

// ============================ CANCER ============================
export const CANCER4 = [
  d('breastca', 'Breast carcinoma', 'Cancer', {
    cause: 'Accumulated mutations in ductal/lobular epithelium; risk raised by BRCA1/2, oestrogen exposure and age.',
    mechanism: 'Malignant epithelial cells breach the basement membrane; subtype depends on oestrogen/progesterone receptors and HER2, which guide targeted therapy.',
    visible: 'Atypical epithelial cells pile up, invade stroma and recruit new vessels.',
    timeline: 'Grows over months to years; spreads to axillary nodes, bone, lung, liver and brain.',
    symptoms: 'Painless lump, skin dimpling, nipple change, bloody discharge; often found on screening mammography.',
    src: 'robbins',
    labs: () => [
      L('ER status', 'positive', '', 'reported', 'robbins'),
      L('HER2 (IHC/FISH)', 'amplified', '', 'reported', 'robbins'),
      L('Ki-67 proliferation index', 35, '%', 'reported', 'robbins'),
      L('CA 15-3', 68, 'U/mL', '<30', 'tietz', 'tumour marker, not for screening'),
    ],
  }),
  d('lungca', 'Lung carcinoma', 'Cancer', {
    cause: 'Tobacco smoke is the dominant cause; also radon and asbestos. Driver mutations (EGFR, KRAS, ALK) in some non-smokers.',
    mechanism: 'Carcinogens mutate bronchial epithelium; small-cell and non-small-cell types differ in growth rate and treatment. Tumours invade locally and metastasise early.',
    visible: 'Disordered epithelial cells fill and destroy the airway and alveolar architecture.',
    timeline: 'Often silent until advanced; small-cell doubles in weeks, adenocarcinoma over months.',
    symptoms: 'Persistent cough, haemoptysis, weight loss, breathlessness; paraneoplastic syndromes.',
    src: 'robbins',
    labs: () => [
      L('EGFR mutation', 'exon 19 deletion', '', 'wild-type', 'robbins'),
      L('PD-L1 tumour proportion score', 60, '%', 'reported', 'robbins'),
      L('Serum sodium', 124, 'mmol/L', '135–145', 'tietz', 'SIADH in small-cell'),
    ],
  }),
  d('prostateca', 'Prostate carcinoma', 'Cancer', {
    cause: 'Age, androgens and inherited risk drive malignant change in prostatic glandular epithelium.',
    mechanism: 'Androgen-receptor signalling fuels growth; most cancers are indolent but some are aggressive and metastasise to bone.',
    visible: 'Small crowded glands lacking the basal cell layer invade between normal glands.',
    timeline: 'Usually slow over years; bone metastases are typically osteoblastic.',
    symptoms: 'Often asymptomatic; urinary symptoms, bone pain when advanced.',
    src: 'robbins',
    labs: () => [
      L('Serum PSA', 28, 'ng/mL', '<4', 'tietz'),
      L('Gleason score', '4+3 = 7', '', 'reported', 'robbins'),
      L('Alkaline phosphatase', 210, 'U/L', '30–130', 'tietz', 'raised with bone mets'),
    ],
  }),
  d('glioblastoma', 'Glioblastoma', 'Cancer', {
    cause: 'The most aggressive primary brain tumour, arising from astrocytic glial cells; mostly sporadic.',
    mechanism: 'Rapidly dividing glial cells infiltrate brain tissue, outgrow their blood supply (central necrosis), and drive florid new-vessel growth at the rim.',
    visible: 'Pleomorphic glial cells palisade around necrotic zones with microvascular proliferation.',
    timeline: 'Grows over weeks to months; median survival ~15 months with full treatment.',
    symptoms: 'Headache, seizures, focal deficits, personality change, raised intracranial pressure.',
    src: 'robbins',
    labs: () => [
      L('MGMT promoter', 'methylated', '', 'reported', 'robbins', 'predicts temozolomide response'),
      L('IDH1 mutation', 'wild-type', '', 'reported', 'robbins'),
    ],
  }),
  d('hcc', 'Hepatocellular carcinoma', 'Cancer', {
    cause: 'Chronic liver injury — hepatitis B/C, alcohol, fatty liver, aflatoxin — leading to cirrhosis then cancer.',
    mechanism: 'Repeated hepatocyte death and regeneration accumulate mutations; the tumour invades portal veins and makes α-fetoprotein.',
    visible: 'Malignant hepatocytes form trabeculae within a cirrhotic liver.',
    timeline: 'Arises after years of cirrhosis; surveillance ultrasound catches it earlier.',
    symptoms: 'Weight loss, right-upper-quadrant pain, worsening liver function, ascites.',
    src: 'robbins',
    labs: () => [
      L('Alpha-fetoprotein', 850, 'ng/mL', '<10', 'tietz'),
      L('Albumin', 28, 'g/L', '35–50', 'tietz', 'synthetic failure'),
      L('INR', 1.7, '', '0.9–1.2', 'tietz'),
    ],
  }),
];

// ============================ BLOOD & HEART ============================
export const BLOOD_HEART4 = [
  d('b12def', 'Pernicious anaemia (B12 deficiency)', 'Blood & heart', {
    cause: 'Autoimmune destruction of gastric parietal cells removes intrinsic factor, so vitamin B12 cannot be absorbed.',
    mechanism: 'B12 is a cofactor for DNA synthesis; without it, red cell precursors enlarge and die in the marrow (megaloblastic, ineffective erythropoiesis), and the myelin of the spinal cord degenerates.',
    visible: 'Red cell precursors become large (megaloblasts); circulating red cells are oval macrocytes.',
    timeline: 'Develops over years as liver stores (3–5 years\' worth) run down.',
    symptoms: 'Fatigue, glossitis, paraesthesia, loss of proprioception (subacute combined degeneration).',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'rbc', (c) => { c.sizeF = 1.25; c.lifespanS = Math.min(c.lifespanS, 45 * 86400); }),
    labs: () => [
      L('Haemoglobin', 8.2, 'g/dL', '13.5–17.5', 'tietz'),
      L('MCV', 118, 'fL', '80–100', 'tietz', 'macrocytic'),
      L('Serum B12', 85, 'pg/mL', '200–900', 'tietz'),
      L('LDH', 1100, 'U/L', '140–280', 'tietz', 'intramedullary haemolysis'),
    ],
  }),
  d('itp', 'Immune thrombocytopenia', 'Blood & heart', {
    cause: 'Autoantibodies (often anti-GPIIb/IIIa) coat platelets, frequently after a viral infection.',
    mechanism: 'Splenic macrophages destroy antibody-coated platelets and the autoantibodies also impair platelet production, so the count falls and bleeding risk rises.',
    visible: 'Platelets are opsonised and cleared by splenic macrophages.',
    timeline: 'Acute and self-limiting in children; often chronic in adults.',
    symptoms: 'Petechiae, bruising, mucosal bleeding; serious haemorrhage when counts are very low.',
    src: 'robbins',
    labs: () => [
      L('Platelet count', 12, '×10⁹/L', '150–400', 'tietz'),
      L('Haemoglobin', 14, 'g/dL', '13.5–17.5', 'tietz', 'normal unless bleeding'),
      L('Bone marrow megakaryocytes', 'normal/increased', '', 'normal', 'robbins'),
    ],
  }),
  d('afib', 'Atrial fibrillation', 'Blood & heart', {
    cause: 'Disorganised atrial electrical activity; risk from hypertension, age, valve disease and hyperthyroidism.',
    mechanism: 'Multiple re-entrant wavelets make the atria quiver instead of contract; the ventricle responds irregularly, and stagnant atrial blood forms clots that can embolise and cause stroke.',
    visible: 'Atrial muscle loses coordinated contraction and fibrillates.',
    timeline: 'Paroxysmal at first, often becoming persistent; lifelong stroke risk.',
    symptoms: 'Palpitations, breathlessness, fatigue; may be silent until a stroke.',
    src: 'guyton',
    labs: () => [
      L('Ventricular rate', 140, 'bpm', '60–100', 'guyton', 'irregularly irregular'),
      L('TSH', 0.05, 'mIU/L', '0.4–4.0', 'tietz', 'exclude hyperthyroidism'),
      L('CHA₂DS₂-VASc score', 4, '', 'risk score', 'who'),
    ],
  }),
  d('polycythemia', 'Polycythaemia vera', 'Blood & heart', {
    gene: 'JAK2 V617F in >95%',
    cause: 'A clonal marrow stem-cell mutation (usually JAK2 V617F) drives overproduction of red cells.',
    mechanism: 'JAK2 signals as if erythropoietin were always present, so red cell mass rises, blood thickens and the risk of thrombosis climbs.',
    visible: 'The marrow floods the blood with excess red cells; the blood becomes viscous.',
    timeline: 'Indolent over years; risk of clot, bleeding and transformation to myelofibrosis or leukaemia.',
    symptoms: 'Ruddy complexion, headache, aquagenic pruritus, splenomegaly, thrombosis.',
    src: 'robbins',
    onApply: ({ world }) => { for (let i = 0; i < 40; i++) { const a = world.rng() * 6.283, r = 60 * Math.sqrt(world.rng()); world.spawn('rbc', Math.cos(a) * r, Math.sin(a) * r); } },
    labs: () => [
      L('Haemoglobin', 20.5, 'g/dL', '13.5–17.5', 'tietz'),
      L('Haematocrit', 62, '%', '41–50', 'tietz'),
      L('Erythropoietin', 1.2, 'IU/L', '4–26', 'tietz', 'low — the clue it is primary'),
      L('JAK2 V617F', 'positive', '', 'negative', 'robbins'),
    ],
  }),
];

// ============================ KIDNEY & LIVER ============================
export const RENAL4 = [
  d('nephrotic', 'Nephrotic syndrome', 'Kidney & liver', {
    cause: 'Glomerular podocyte injury — minimal change, FSGS, membranous nephropathy, diabetes.',
    mechanism: 'Damaged podocytes let protein leak into the urine; low plasma albumin drops oncotic pressure, so fluid moves into tissues (oedema) and the liver overproduces lipids.',
    visible: 'Podocyte foot processes flatten and fuse, opening the filtration barrier.',
    timeline: 'Oedema develops over days to weeks; course depends on the underlying lesion.',
    symptoms: 'Frothy urine, periorbital and leg oedema, weight gain, thromboembolism risk.',
    src: 'robbins',
    labs: () => [
      L('Urine protein', 6.5, 'g/24 h', '<0.15', 'tietz', 'nephrotic-range >3.5'),
      L('Serum albumin', 21, 'g/L', '35–50', 'tietz'),
      L('Total cholesterol', 9.8, 'mmol/L', '<5.2', 'tietz'),
      L('Serum creatinine', 95, 'µmol/L', '60–110', 'tietz'),
    ],
  }),
  d('aki', 'Acute kidney injury', 'Kidney & liver', {
    cause: 'Pre-renal (low perfusion), intrinsic (acute tubular necrosis, nephrotoxins) or post-renal (obstruction).',
    mechanism: 'A sudden fall in glomerular filtration lets nitrogenous wastes, potassium and acid accumulate; tubular cells die when ischaemic or poisoned and slough into the lumen.',
    visible: 'Tubular epithelial cells detach and form casts that block the tubules.',
    timeline: 'Rises over hours to days; often reversible if the cause is corrected early.',
    symptoms: 'Falling urine output, rising creatinine, fluid overload, confusion, arrhythmia from hyperkalaemia.',
    src: 'robbins',
    labs: () => [
      L('Serum creatinine', 420, 'µmol/L', '60–110', 'tietz'),
      L('Serum potassium', 6.4, 'mmol/L', '3.5–5.0', 'tietz', 'dangerous'),
      L('Urea', 32, 'mmol/L', '2.5–7.8', 'tietz'),
      L('Bicarbonate', 16, 'mmol/L', '22–29', 'tietz', 'metabolic acidosis'),
    ],
  }),
  d('cirrhosisdecomp', 'Decompensated cirrhosis', 'Kidney & liver', {
    cause: 'End-stage scarring from alcohol, viral hepatitis or fatty liver.',
    mechanism: 'Fibrous bands and regenerative nodules distort the liver, raising portal pressure and cutting synthetic function; ammonia bypasses the liver and reaches the brain.',
    visible: 'Bands of collagen encircle nodules of regenerating hepatocytes.',
    timeline: 'Compensated for years, then decompensates with ascites, bleeding or encephalopathy.',
    symptoms: 'Ascites, jaundice, variceal bleeding, confusion (hepatic encephalopathy), spider naevi.',
    src: 'robbins',
    labs: () => [
      L('Serum albumin', 24, 'g/L', '35–50', 'tietz'),
      L('INR', 2.1, '', '0.9–1.2', 'tietz'),
      L('Total bilirubin', 6.8, 'mg/dL', '0.2–1.2', 'tietz'),
      L('Serum ammonia', 120, 'µmol/L', '<35', 'tietz'),
    ],
  }),
];

// ============================ LUNG & AIRWAY ============================
export const PULM4 = [
  d('ards', 'Acute respiratory distress syndrome', 'Lung & airway', {
    cause: 'Severe lung injury — sepsis, pneumonia, aspiration, trauma — triggers diffuse alveolar damage.',
    mechanism: 'Inflammation destroys the alveolar–capillary barrier, so protein-rich fluid floods the alveoli; surfactant fails, hyaline membranes form, and oxygen cannot cross.',
    visible: 'Alveoli fill with proteinaceous fluid and hyaline membranes line the walls.',
    timeline: 'Onset within a week of the insult; recovery or fibrosis over weeks.',
    symptoms: 'Rapidly worsening breathlessness, refractory hypoxaemia, diffuse infiltrates on imaging.',
    src: 'robbins',
    labs: () => [
      L('PaO₂/FiO₂ ratio', 120, 'mmHg', '>400', 'guyton', '<200 = moderate-severe ARDS'),
      L('SpO₂ on high-flow O₂', 88, '%', '95–100', 'guyton'),
      L('Lactate', 4.2, 'mmol/L', '<2', 'tietz'),
    ],
  }),
  d('pe', 'Pulmonary embolism', 'Lung & airway', {
    cause: 'A clot (usually from a deep-vein thrombosis) lodges in the pulmonary arteries.',
    mechanism: 'The clot blocks blood flow to ventilated lung, wasting ventilation and straining the right heart; a large embolus can cause sudden cardiovascular collapse.',
    visible: 'A thrombus occludes a pulmonary artery; the lung beyond is ventilated but not perfused.',
    timeline: 'Sudden; risk is highest in the first hours.',
    symptoms: 'Sudden breathlessness, pleuritic chest pain, tachycardia, hypoxia, collapse.',
    src: 'robbins',
    labs: () => [
      L('D-dimer', 3200, 'ng/mL', '<500', 'tietz'),
      L('SpO₂ (room air)', 86, '%', '95–100', 'guyton'),
      L('Troponin', 85, 'ng/L', '<14', 'tietz', 'right-heart strain'),
    ],
  }),
  d('pulmfibrosis', 'Idiopathic pulmonary fibrosis', 'Lung & airway', {
    cause: 'Repeated micro-injury to alveolar epithelium drives abnormal wound healing; cause unknown.',
    mechanism: 'Fibroblasts lay down excess collagen, stiffening the lung and thickening the gas-exchange barrier so oxygen transfer falls.',
    visible: 'Fibroblast foci and dense scar replace normal alveolar walls (honeycombing).',
    timeline: 'Progresses over months to years; median survival 3–5 years from diagnosis.',
    symptoms: 'Progressive exertional breathlessness, dry cough, finger clubbing, fine crackles.',
    src: 'robbins',
    labs: () => [
      L('FVC (% predicted)', 62, '%', '>80', 'guyton'),
      L('DLCO (% predicted)', 45, '%', '>75', 'guyton', 'diffusion is the first to fall'),
      L('SpO₂ after walking', 86, '%', '>95', 'guyton'),
    ],
  }),
];

// ============================ ENDOCRINE ============================
export const ENDO4 = [
  d('cushing', 'Cushing syndrome', 'Endocrine', {
    cause: 'Chronic glucocorticoid excess — usually exogenous steroids, or a pituitary/adrenal/ectopic ACTH tumour.',
    mechanism: 'Excess cortisol drives gluconeogenesis, protein breakdown and fat redistribution, and suppresses immunity and bone formation.',
    visible: 'Fat accumulates centrally while limb muscle and skin collagen waste away.',
    timeline: 'Develops over months; reversible if the source is removed.',
    symptoms: 'Moon face, central obesity, purple striae, proximal weakness, hypertension, diabetes, osteoporosis.',
    src: 'guyton',
    labs: () => [
      L('24 h urinary free cortisol', 420, 'µg/24 h', '<50', 'tietz'),
      L('Late-night salivary cortisol', 18, 'nmol/L', '<4', 'tietz'),
      L('Fasting glucose', 8.5, 'mmol/L', '3.9–5.5', 'tietz'),
      L('Potassium', 3.1, 'mmol/L', '3.5–5.0', 'tietz'),
    ],
  }),
  d('acromegaly', 'Acromegaly', 'Endocrine', {
    cause: 'A pituitary adenoma secretes excess growth hormone in adults.',
    mechanism: 'GH raises hepatic IGF-1, which drives soft-tissue and bone overgrowth; because the growth plates are fused, bones thicken rather than lengthen.',
    visible: 'Connective tissue and bone grow continuously under IGF-1 drive.',
    timeline: 'Insidious over years; often diagnosed from old photographs.',
    symptoms: 'Enlarging hands/feet/jaw, coarse features, sweating, headache, visual field loss, diabetes.',
    src: 'guyton',
    labs: () => [
      L('IGF-1', 780, 'ng/mL', '90–280', 'tietz', 'age-adjusted'),
      L('GH nadir on OGTT', 3.5, 'µg/L', '<1', 'tietz', 'fails to suppress'),
      L('Fasting glucose', 7.2, 'mmol/L', '3.9–5.5', 'tietz'),
    ],
  }),
  d('pheochromocytoma', 'Phaeochromocytoma', 'Endocrine', {
    cause: 'A catecholamine-secreting tumour of adrenal medullary chromaffin cells.',
    mechanism: 'Episodic surges of adrenaline and noradrenaline cause paroxysmal hypertension, tachycardia and vasoconstriction.',
    visible: 'Chromaffin cells proliferate and release catecholamines in bursts.',
    timeline: 'Paroxysms over minutes; dangerous crises during surgery if unblocked.',
    symptoms: 'Classic triad of episodic headache, palpitations and sweating with severe hypertension.',
    src: 'guyton',
    labs: () => [
      L('Plasma free metanephrines', 4.5, 'nmol/L', '<0.5', 'tietz'),
      L('24 h urinary catecholamines', 'markedly raised', '', 'normal', 'tietz'),
      L('Systolic BP (paroxysm)', 220, 'mmHg', '<120', 'guyton'),
    ],
  }),
];

// ============================ NEUROLOGICAL ============================
export const NEURO4 = [
  d('als', 'Amyotrophic lateral sclerosis', 'Neurological', {
    gene: 'SOD1, C9orf72 and others in familial cases',
    cause: 'Progressive degeneration of upper and lower motor neurons; mostly sporadic.',
    mechanism: 'Motor neurons die through protein aggregation, excitotoxicity and mitochondrial failure, so muscles lose their nerve supply and waste.',
    visible: 'Motor neurons shrink and die; denervated muscle fibres atrophy.',
    timeline: 'Relentless over 2–5 years; respiratory failure is the usual cause of death.',
    symptoms: 'Progressive weakness, muscle wasting, fasciculations, spasticity, dysphagia; cognition usually spared.',
    src: 'kandel',
    labs: () => [
      L('Nerve conduction', 'normal sensory, reduced motor', '', 'normal', 'kandel'),
      L('EMG', 'denervation + fasciculation', '', 'normal', 'kandel'),
      L('Creatine kinase', 420, 'U/L', '<200', 'tietz', 'mildly raised'),
    ],
  }),
  d('gbs', 'Guillain–Barré syndrome', 'Neurological', {
    cause: 'Post-infectious autoimmune attack on peripheral nerves, often after Campylobacter or a virus.',
    mechanism: 'Molecular mimicry makes antibodies that attack myelin or axons of peripheral nerves, slowing or blocking conduction.',
    visible: 'Myelin is stripped from peripheral nerve axons by immune cells.',
    timeline: 'Ascending weakness over days to 4 weeks, then slow recovery over months.',
    symptoms: 'Ascending symmetric weakness, areflexia, paraesthesia; respiratory and autonomic involvement in severe cases.',
    src: 'kandel',
    labs: () => [
      L('CSF protein', 1.4, 'g/L', '0.15–0.45', 'tietz', 'raised'),
      L('CSF white cells', 3, '/µL', '<5', 'tietz', 'albuminocytological dissociation'),
      L('Nerve conduction velocity', 22, 'm/s', '>50', 'kandel', 'demyelinating'),
    ],
  }),
  d('migraine', 'Migraine', 'Neurological', {
    cause: 'A primary headache disorder with a strong genetic component and many triggers.',
    mechanism: 'A wave of cortical spreading depression (the aura) is followed by activation of the trigeminovascular system and release of CGRP, which dilates vessels and signals pain.',
    visible: 'A slow wave of neuronal depolarisation then silence spreads across the cortex.',
    timeline: 'Attacks last 4–72 hours; frequency varies from rare to chronic (>15 days/month).',
    symptoms: 'Throbbing unilateral headache, nausea, photophobia, phonophobia, sometimes visual aura.',
    src: 'kandel',
    labs: () => [
      L('Neurological examination', 'normal between attacks', '', 'normal', 'kandel'),
      L('MRI brain', 'normal', '', 'normal', 'kandel', 'done to exclude secondary causes'),
      L('Headache frequency', 8, 'days/month', '0', 'kandel', '≥15 defines chronic migraine'),
    ],
  }),
  d('schizophrenia', 'Schizophrenia', 'Neurological', {
    cause: 'A polygenic disorder with environmental contributions; onset in late adolescence/early adulthood.',
    mechanism: 'Dysregulated dopamine (excess in mesolimbic, deficit in prefrontal pathways) and glutamate/NMDA hypofunction, with synaptic over-pruning, underlie the symptoms.',
    visible: 'Dopaminergic signalling is overactive in limbic pathways and underactive in the cortex.',
    timeline: 'Prodrome over months, then episodes of psychosis with chronic functional decline.',
    symptoms: 'Positive (hallucinations, delusions), negative (flat affect, withdrawal) and cognitive symptoms.',
    src: 'kandel',
    labs: () => [
      L('Structural MRI', 'enlarged ventricles (group finding)', '', 'normal', 'kandel'),
      L('Urine drug screen', 'negative', '', 'negative', 'tietz', 'excludes substance-induced psychosis'),
      L('TSH / B12 / HIV', 'normal', '', 'normal', 'tietz', 'rule out organic causes'),
    ],
  }),
];

// ============================ AUTOIMMUNE & METABOLIC ============================
export const SYSTEMIC4 = [
  d('dka', 'Diabetic ketoacidosis', 'Metabolic & immune', {
    cause: 'Severe insulin deficiency, usually in type 1 diabetes, often triggered by infection or missed insulin.',
    mechanism: 'Without insulin, cells cannot take up glucose, so the body burns fat; the liver floods the blood with ketoacids, dropping the pH and driving an osmotic diuresis that dehydrates the patient.',
    visible: 'Cells starve amid high blood glucose while ketoacids accumulate.',
    timeline: 'Develops over hours to a day; a medical emergency.',
    symptoms: 'Thirst, polyuria, vomiting, deep sighing (Kussmaul) breathing, acetone breath, drowsiness.',
    src: 'guyton',
    labs: () => [
      L('Blood glucose', 28, 'mmol/L', '3.9–5.5', 'tietz'),
      L('Arterial pH', 7.12, '', '7.35–7.45', 'tietz'),
      L('Bicarbonate', 8, 'mmol/L', '22–29', 'tietz'),
      L('Blood ketones (β-OHB)', 6.5, 'mmol/L', '<0.6', 'tietz'),
      L('Anion gap', 28, 'mmol/L', '8–12', 'tietz'),
    ],
  }),
  d('familialchol', 'Familial hypercholesterolaemia', 'Metabolic & immune', {
    gene: 'LDLR, APOB or PCSK9', inherit: 'autosomal dominant',
    cause: 'Defective LDL receptors (or their ligand) mean the liver cannot clear LDL from the blood.',
    mechanism: 'LDL cholesterol stays high from birth and deposits in arteries, driving premature atherosclerosis, and in tendons and skin.',
    visible: 'LDL particles accumulate and are taken up by arterial macrophages, forming foam cells.',
    timeline: 'Lifelong exposure; heterozygotes get coronary disease in their 40s–50s, homozygotes in childhood.',
    symptoms: 'Tendon xanthomata, corneal arcus, early heart attacks; often otherwise silent.',
    src: 'robbins',
    labs: () => [
      L('LDL cholesterol', 8.5, 'mmol/L', '<3.0', 'tietz'),
      L('Total cholesterol', 11, 'mmol/L', '<5.2', 'tietz'),
      L('HDL cholesterol', 1.1, 'mmol/L', '>1.0', 'tietz', 'usually normal'),
    ],
  }),
  d('scid', 'Severe combined immunodeficiency', 'Metabolic & immune', {
    gene: 'IL2RG (X-linked), ADA and others',
    cause: 'Mutations that block the development of T cells (and often B and NK cells).',
    mechanism: 'Without functioning T cells there is no adaptive immunity, so ordinary and opportunistic organisms cause overwhelming infection.',
    visible: 'The thymus is empty and lymphoid tissue lacks T cells.',
    timeline: 'Presents in the first months of life; fatal within a year or two without treatment.',
    symptoms: 'Recurrent severe infections, chronic diarrhoea, failure to thrive, thrush; "bubble baby".',
    src: 'janeway',
    labs: () => [
      L('Absolute lymphocyte count', 1.2, '×10⁹/L', '2–8 (infant)', 'tietz', 'low'),
      L('CD3⁺ T cells', 60, '/µL', '2500–5500 (infant)', 'janeway'),
      L('Serum IgG', 1.2, 'g/L', '3–10 (infant)', 'tietz'),
      L('TRECs (newborn screen)', 'undetectable', '', 'present', 'janeway'),
    ],
  }),
  d('sjogren', 'Sjögren syndrome', 'Metabolic & immune', {
    cause: 'Autoimmune lymphocytic destruction of exocrine (tear and salivary) glands.',
    mechanism: 'T and B cells infiltrate and destroy glandular epithelium; autoantibodies (anti-Ro/La) form, and the glands stop secreting.',
    visible: 'Lymphocytes infiltrate and replace the secretory cells of salivary and lacrimal glands.',
    timeline: 'Slowly progressive over years; raised lifetime risk of lymphoma.',
    symptoms: 'Dry eyes and mouth, parotid swelling, fatigue, arthralgia, dental decay.',
    src: 'janeway',
    labs: () => [
      L('Anti-Ro (SSA)', 'positive', '', 'negative', 'janeway'),
      L('Anti-La (SSB)', 'positive', '', 'negative', 'janeway'),
      L('Schirmer test', 3, 'mm/5 min', '>10', 'tietz', 'tear production'),
      L('ESR', 48, 'mm/h', '<20', 'tietz'),
    ],
  }),
];

// ============================ PLANT & FISH ============================
export const PLANT_FISH4 = [
  d('lateblight', 'Potato late blight', 'Plant & fish', {
    pathogen: 'Phytophthora infestans (oomycete)',
    cause: 'The water mould that caused the Irish potato famine; spreads fast in cool, wet weather.',
    mechanism: 'Spores germinate on leaves, hyphae invade and kill cells, and haustoria draw nutrients; the plant tissue collapses into water-soaked lesions.',
    visible: 'Leaf cells die in spreading dark lesions with white sporangia on the underside.',
    timeline: 'From infection to a destroyed field in 1–2 weeks under humid conditions.',
    symptoms: 'Dark blotches on leaves and stems, white mould, rotting tubers.',
    src: 'agrios',
    labs: () => [
      L('Leaf area affected', 60, '%', '0', 'agrios'),
      L('Microscopy', 'lemon-shaped sporangia', '', 'none', 'agrios'),
      L('Lateral flow test', 'Phytophthora positive', '', 'negative', 'agrios'),
    ],
  }),
  d('wheatrust', 'Wheat stem rust', 'Plant & fish', {
    pathogen: 'Puccinia graminis (fungus)',
    cause: 'Wind-borne spores infect cereals; the Ug99 lineage threatens global wheat.',
    mechanism: 'The fungus penetrates through stomata and grows between cells, rupturing the epidermis to release rust-coloured spores and diverting the plant\'s resources.',
    visible: 'Reddish-brown pustules burst through the stem and leaf surface.',
    timeline: 'Pustules appear 1–2 weeks after infection; epidemics build over a season.',
    symptoms: 'Rust pustules, weakened stems that lodge, shrivelled grain, yield loss.',
    src: 'agrios',
    labs: () => [
      L('Pustule density', 'high (urediniospores)', '', 'none', 'agrios'),
      L('Spore microscopy', 'rust-coloured urediniospores', '', 'none', 'agrios'),
      L('Grain yield loss', 50, '%', '0', 'agrios'),
    ],
  }),
  d('fireblight', 'Fire blight', 'Plant & fish', {
    pathogen: 'Erwinia amylovora (Gram-negative bacterium)',
    cause: 'Infects apple and pear through blossoms and wounds, spread by insects and rain.',
    mechanism: 'The bacterium multiplies in the intercellular spaces and secretes amylovoran, blocking vessels; infected shoots die back and blacken as if scorched.',
    visible: 'Bacteria ooze from killed tissue; shoots bend into a "shepherd\'s crook".',
    timeline: 'Blossoms to blighted branches within 1–2 weeks in warm, wet spring weather.',
    symptoms: 'Wilting blackened shoots, bacterial ooze, cankers on branches.',
    src: 'agrios',
    labs: () => [
      L('Ooze streaming test', 'positive', '', 'negative', 'agrios', 'bacteria stream from cut tissue in water'),
      L('Lab culture', 'E. amylovora', '', 'no growth', 'agrios'),
      L('Affected shoots', 'blackened, crook-shaped', '', 'healthy', 'agrios'),
    ],
  }),
  d('fishich', 'White spot disease (Ich)', 'Plant & fish', {
    pathogen: 'Ichthyophthirius multifiliis (ciliate protozoan)',
    cause: 'A common parasite of freshwater fish, especially in crowded or stressed stock.',
    mechanism: 'The ciliate burrows under the skin and gill epithelium, feeding on cells and body fluids; the irritated host walls it off as a visible white spot.',
    visible: 'Parasites embed in skin and gill cells, each raising a white cyst.',
    timeline: 'Life cycle of days to weeks, faster in warm water; lethal if gills are heavily infested.',
    symptoms: 'White spots like salt grains, flashing/rubbing, rapid gill movement, lethargy.',
    src: 'noga',
    labs: () => [
      L('Skin scrape microscopy', 'ciliate with horseshoe nucleus', '', 'none', 'noga'),
      L('Water temperature', 26, '°C', 'species-specific', 'noga', 'warmth speeds the life cycle'),
      L('Gill involvement', 'trophonts present', '', 'none', 'noga'),
    ],
  }),
  d('columnaris', 'Columnaris disease', 'Plant & fish', {
    pathogen: 'Flavobacterium columnare (Gram-negative bacterium)',
    cause: 'A common bacterial disease of freshwater fish, worse at high temperature and poor water quality.',
    mechanism: 'The bacterium adheres to and digests skin, fin and gill tissue with proteolytic enzymes, forming spreading necrotic lesions.',
    visible: 'Skin and gill cells are eroded into greyish-white, often fuzzy, saddle-shaped lesions.',
    timeline: 'Acute cases kill within days; gill involvement is rapidly fatal.',
    symptoms: '"Saddleback" lesions, frayed fins, pale gills, rapid breathing.',
    src: 'noga',
    labs: () => [
      L('Wet-mount microscopy', 'long thin gliding rods in "haystacks"', '', 'none', 'noga'),
      L('Water temperature', 28, '°C', '<20 slows it', 'noga'),
      L('Culture (Flavobacterium)', 'yellow rhizoid colonies', '', 'no growth', 'noga'),
    ],
  }),
];

export const DISEASES5 = [
  ...GENETIC4, ...INFECTIOUS4, ...CANCER4, ...BLOOD_HEART4, ...RENAL4, ...PULM4, ...ENDO4, ...NEURO4, ...SYSTEMIC4, ...PLANT_FISH4,
];
