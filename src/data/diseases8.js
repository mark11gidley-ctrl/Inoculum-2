// DISEASES — expansion pack 8. Same shape as diseases.js … diseases7.js.
// Values from Robbins, Guyton & Hall, Harrison's, Murray, WHO/CDC, Tietz reference ranges,
// and Agrios (plant pathology). Learning tool, not medical advice.
const L = (name, value, unit, normal, src, note) => ({ name, value, unit, normal, src, note });
const d = (id, name, cat, o) => ({ id, name, cat, ...o });

export const DISEASES8 = [
  // ============================ GASTROINTESTINAL ============================
  d('gerd', 'Gastro-oesophageal reflux disease', 'Gastrointestinal', {
    cause: 'A weak or relaxed lower oesophageal sphincter lets stomach acid reflux into the oesophagus.',
    mechanism: 'Acid repeatedly washes the squamous lining, which has no mucus defence, causing inflammation (oesophagitis). Over years it can drive metaplasia to Barrett\'s mucosa.',
    visible: 'Red, eroded lower-oesophageal mucosa with reactive changes on biopsy.',
    timeline: 'Chronic, worse after meals and lying down; controlled but not cured by acid suppression.',
    symptoms: 'Heartburn, acid regurgitation, chest discomfort and a nocturnal cough.',
    src: 'robbins',
    labs: () => [
      L('24-h oesophageal pH < 4', 9, '% of time', '<4.2', 'robbins', 'acid exposure'),
      L('Endoscopy grade', 2, 'LA grade', '0', 'robbins', 'A–D by severity'),
    ],
  }),
  d('cholelithiasis', 'Gallstones (cholelithiasis)', 'Gastrointestinal', {
    cause: 'Supersaturation of bile with cholesterol (or bilirubin), which crystallises into stones.',
    mechanism: 'When cholesterol exceeds what the bile salts can keep dissolved, it precipitates; stones may block the cystic or common bile duct, causing colic, inflammation or jaundice.',
    visible: 'Faceted cholesterol or pigment stones in the gallbladder; a thickened inflamed wall if obstructed.',
    timeline: 'Often silent for years; episodes of pain after fatty meals when a stone impacts.',
    symptoms: 'Right-upper-quadrant colicky pain, nausea, and jaundice if the bile duct is blocked.',
    src: 'robbins',
    labs: () => [
      L('Ultrasound stones', 1, 'present', 'absent', 'robbins', 'first-line imaging'),
      L('Alkaline phosphatase', 260, 'U/L', '40–130', 'tietz', 'raised if duct blocked'),
      L('Bilirubin', 45, 'µmol/L', '<21', 'tietz', 'obstructive jaundice'),
    ],
  }),
  d('appendicitis', 'Acute appendicitis', 'Gastrointestinal', {
    cause: 'Obstruction of the appendix lumen (often by a faecolith), trapping bacteria behind it.',
    mechanism: 'Pressure builds as mucus and bacteria accumulate, the wall\'s blood supply is choked, and the trapped flora invade — leading to inflammation, gangrene and, if untreated, perforation and peritonitis.',
    visible: 'A swollen, congested appendix with neutrophils through its wall; pus if perforated.',
    timeline: 'Over 24–72 hours; a surgical emergency once perforation threatens.',
    symptoms: 'Peri-umbilical pain shifting to the right iliac fossa, fever, nausea and rebound tenderness.',
    src: 'robbins',
    labs: () => [
      L('White cell count', 15, '10⁹/L', '4–11', 'tietz', 'neutrophilia'),
      L('C-reactive protein', 60, 'mg/L', '<5', 'tietz'),
      L('CT appendix diameter', 11, 'mm', '<6', 'robbins', 'enlarged, non-filling'),
    ],
  }),
  d('diverticulitis', 'Acute diverticulitis', 'Gastrointestinal', {
    cause: 'Inflammation of colonic diverticula (mucosal out-pouchings), common on a low-fibre diet.',
    mechanism: 'A diverticulum becomes obstructed and inflamed; micro-perforation can cause a localised abscess or, rarely, free perforation and peritonitis. Most cases are in the sigmoid colon.',
    visible: 'Inflamed out-pouchings in the sigmoid wall, with surrounding fat stranding on CT.',
    timeline: 'Acute over days; may recur, and chronic disease can cause strictures or fistulae.',
    symptoms: 'Left-lower-quadrant pain, fever, altered bowel habit, sometimes a palpable mass.',
    src: 'robbins',
    labs: () => [
      L('White cell count', 14, '10⁹/L', '4–11', 'tietz'),
      L('C-reactive protein', 90, 'mg/L', '<5', 'tietz'),
      L('CT fat stranding', 1, 'present', 'absent', 'robbins', 'confirms it'),
    ],
  }),
  // ============================ MUSCULOSKELETAL ============================
  d('osteoarthritis', 'Osteoarthritis', 'Rheumatological', {
    cause: 'Mechanical wear and age-related breakdown of joint cartilage, not primarily inflammation.',
    mechanism: 'Chondrocytes fail to maintain the cartilage matrix; it thins and frays, bone rubs on bone, and the joint responds with sclerosis, cysts and bony spurs (osteophytes). Load-bearing joints suffer most.',
    visible: 'Loss of cartilage with eburnated (polished) bone, subchondral cysts and marginal osteophytes.',
    timeline: 'Slowly progressive over years, with pain worse on use and at the end of the day.',
    symptoms: 'Joint pain and stiffness after activity, crepitus, bony swelling, reduced range of movement.',
    src: 'robbins',
    labs: () => [
      L('X-ray joint space', 1.5, 'mm', '>3', 'robbins', 'narrowed'),
      L('C-reactive protein', 3, 'mg/L', '<5', 'tietz', 'normal — not inflammatory'),
      L('Rheumatoid factor', 0, 'negative', 'negative', 'tietz', 'distinguishes from RA'),
    ],
  }),
  // ============================ OPHTHALMOLOGICAL ============================
  d('glaucoma', 'Primary open-angle glaucoma', 'Ophthalmological', {
    cause: 'Raised intra-ocular pressure (usually) damaging the optic nerve, from poor drainage of aqueous humour.',
    mechanism: 'Aqueous fluid drains too slowly through the trabecular meshwork, so pressure rises and slowly kills retinal ganglion cell axons at the optic disc, narrowing the field of vision from the edges inward.',
    visible: 'Cupping of the optic disc as nerve fibres are lost; a thinned retinal nerve-fibre layer.',
    timeline: 'Painless and gradual over years — vision loss is irreversible but preventable if caught early.',
    symptoms: 'Silent early loss of peripheral vision; "tunnel vision" late; central sight lost last.',
    src: 'guyton',
    labs: () => [
      L('Intra-ocular pressure', 28, 'mmHg', '10–21', 'guyton', 'often raised'),
      L('Cup-to-disc ratio', 0.8, 'ratio', '<0.5', 'guyton', 'enlarged cup'),
      L('Visual field defect', 1, 'present', 'absent', 'guyton', 'arcuate scotoma'),
    ],
  }),
  d('cataract', 'Cataract', 'Ophthalmological', {
    cause: 'Clouding of the lens from age, ultraviolet light, diabetes or steroids.',
    mechanism: 'Lens crystallin proteins become oxidised and clump, scattering light before it reaches the retina. Because mature lens fibre cells cannot be replaced, the opacity is permanent until the lens is removed.',
    visible: 'A cloudy lens with aggregated, disorganised crystallin proteins.',
    timeline: 'Slowly worsening over years; the leading cause of blindness worldwide, reversible by surgery.',
    symptoms: 'Blurred, dimmed and yellowed vision, glare from lights, and fading colour perception.',
    src: 'guyton',
    labs: () => [
      L('Slit-lamp lens opacity', 1, 'present', 'absent', 'guyton', 'graded by density'),
      L('Visual acuity', 0.3, 'decimal', '1.0', 'guyton', 'reduced'),
    ],
  }),
  d('amd', 'Age-related macular degeneration', 'Ophthalmological', {
    cause: 'Age-related damage to the retinal pigment epithelium and photoreceptors at the macula.',
    mechanism: 'Metabolic waste (drusen) builds under the retinal pigment epithelium; in the "dry" form cells slowly die, while in the "wet" form leaky new vessels grow in and bleed, both destroying central vision.',
    visible: 'Yellow drusen deposits and pigment change at the macula; new vessels in wet AMD.',
    timeline: 'Progressive over years; wet AMD can cause sudden central loss and is treated with anti-VEGF injections.',
    symptoms: 'Loss of central vision, distortion of straight lines, difficulty reading and recognising faces.',
    src: 'guyton',
    labs: () => [
      L('OCT drusen / fluid', 1, 'present', 'absent', 'guyton', 'imaging marker'),
      L('Amsler grid distortion', 1, 'present', 'absent', 'guyton', 'home test'),
    ],
  }),
  // ============================ RESPIRATORY / INFECTIOUS ============================
  d('pneumonia', 'Community-acquired pneumonia', 'Infectious', {
    agent: 'Streptococcus pneumoniae (commonest), among others',
    cause: 'Infection of the lung alveoli by inhaled or aspirated bacteria (often pneumococcus).',
    mechanism: 'Bacteria multiply in the alveoli and the immune response floods them with neutrophils and fluid (consolidation), so that part of the lung can no longer exchange gas, dropping blood oxygen.',
    visible: 'Alveoli packed with neutrophils and fibrin — a consolidated, airless lobe.',
    timeline: 'Acute over days; responds to appropriate antibiotics, severity scored clinically.',
    symptoms: 'Fever, productive cough, pleuritic chest pain, breathlessness and crackles on listening.',
    src: 'murray',
    labs: () => [
      L('White cell count', 17, '10⁹/L', '4–11', 'tietz', 'neutrophilia'),
      L('C-reactive protein', 180, 'mg/L', '<5', 'tietz'),
      L('Chest X-ray consolidation', 1, 'present', 'absent', 'murray'),
      L('O₂ saturation', 90, '%', '>95', 'guyton', 'hypoxia'),
    ],
  }),
  // ============================ CANCER ============================
  d('hodgkinLymphoma', 'Hodgkin lymphoma', 'Cancer', {
    cause: 'A malignancy of B-cell origin marked by giant Reed–Sternberg cells, often EBV-associated.',
    mechanism: 'The rare Reed–Sternberg cells secrete cytokines that recruit a huge reactive crowd of normal immune cells, so the tumour is mostly bystanders. It spreads predictably from one lymph-node group to the next.',
    visible: 'Scattered binucleate "owl-eye" Reed–Sternberg cells in a sea of reactive lymphocytes.',
    timeline: 'Presents over weeks to months; one of the most curable cancers with modern therapy.',
    symptoms: 'Painless rubbery lymph nodes, night sweats, fever, weight loss and sometimes itch.',
    src: 'robbins',
    labs: () => [
      L('Node biopsy — Reed–Sternberg', 1, 'present', 'absent', 'robbins', 'diagnostic'),
      L('ESR', 70, 'mm/h', '<20', 'tietz', 'raised, prognostic'),
      L('Lactate dehydrogenase', 420, 'U/L', '<250', 'tietz'),
    ],
  }),
  // ============================ OBSTETRIC ============================
  d('preeclampsia', 'Pre-eclampsia', 'Obstetric', {
    cause: 'Poor remodelling of the placental spiral arteries in pregnancy, causing a diseased placenta.',
    mechanism: 'The under-perfused placenta releases factors (sFlt-1) that damage the mother\'s blood-vessel lining throughout the body, raising blood pressure and leaking protein into the urine after 20 weeks.',
    visible: 'Placental infarcts and a damaged, leaky maternal endothelium.',
    timeline: 'After 20 weeks of pregnancy; resolves after delivery, which is the definitive treatment.',
    symptoms: 'High blood pressure, protein in the urine, swelling, headache, visual spots; seizures if it becomes eclampsia.',
    src: 'robbins',
    labs: () => [
      L('Blood pressure', 160, 'mmHg systolic', '<140', 'guyton', 'hypertension'),
      L('Urine protein:creatinine', 45, 'mg/mmol', '<30', 'tietz', 'proteinuria'),
      L('Platelet count', 90, '10⁹/L', '150–400', 'tietz', 'falls in HELLP'),
      L('sFlt-1 : PlGF ratio', 120, 'ratio', '<38', 'robbins', 'placental marker'),
    ],
  }),
  // ============================ PLANT ============================
  d('dampingOff', 'Damping-off', 'Plant', {
    cause: 'Soil water-moulds (Pythium, Phytophthora) and fungi (Rhizoctonia) attacking seedlings.',
    mechanism: 'The pathogens rot the stem at the soil line of young seedlings, collapsing the water-conducting tissue so the seedling topples and dies — favoured by overwatering and cool, crowded conditions.',
    visible: 'Water-soaked, pinched, collapsing stems at the soil line; a web of mould on the surface.',
    timeline: 'Strikes seedlings within days of emergence; can wipe out a whole seed tray.',
    symptoms: 'Seedlings fail to emerge or suddenly keel over at the base; roots rot away.',
    src: 'agrios',
    labs: () => [
      L('Stem lesion at soil line', 1, 'present', 'absent', 'agrios', 'classic sign'),
      L('Pythium in culture', 1, 'present', 'absent', 'agrios'),
    ],
  }),
  d('verticilliumWilt', 'Verticillium wilt', 'Plant', {
    cause: 'The soil fungus Verticillium invading the plant\'s water-conducting xylem.',
    mechanism: 'The fungus grows inside the xylem vessels and the plant plugs them with gums and tyloses to stop its spread; this blocks water flow, so leaves wilt and yellow, often on just one side of the plant.',
    visible: 'Brown streaking in the vascular ring of a cut stem; blocked xylem vessels.',
    timeline: 'Appears in warm weather and worsens over a season; the fungus persists in soil for years.',
    symptoms: 'One-sided wilting, yellowing and leaf scorch, stunting, and vascular browning in the stem.',
    src: 'agrios',
    labs: () => [
      L('Vascular discoloration', 1, 'present', 'absent', 'agrios', 'cut-stem test'),
      L('Verticillium in culture', 1, 'present', 'absent', 'agrios'),
    ],
  }),
];
