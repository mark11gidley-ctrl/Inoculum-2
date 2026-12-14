// DISEASES — expansion pack 9. Same shape as diseases.js … diseases8.js.
// Values from Robbins, Guyton & Hall, Harrison's, Tietz reference ranges and WHO/CDC.
// Learning tool, not medical advice.
const L = (name, value, unit, normal, src, note) => ({ name, value, unit, normal, src, note });
const d = (id, name, cat, o) => ({ id, name, cat, ...o });

export const DISEASES9 = [
  // ============================ DERMATOLOGICAL ============================
  d('vitiligo', 'Vitiligo', 'Dermatological', {
    cause: 'Autoimmune destruction of melanocytes, so patches of skin lose their pigment.',
    mechanism: 'Cytotoxic T cells attack melanocytes, aided by their own oxidative stress; where the pigment cells die the skin and hair turn chalk-white in sharply defined patches that often spread symmetrically.',
    visible: 'Depigmented macules with no melanocytes on biopsy; Wood\'s lamp makes them glow.',
    timeline: 'Chronic, with unpredictable spread and occasional spontaneous repigmentation.',
    symptoms: 'White patches, usually painless, on the face, hands and around body openings; sunburn-prone.',
    src: 'robbins',
    labs: () => [
      L('Skin melanocytes in lesion', 0, 'per field', 'present', 'robbins', 'absent on biopsy'),
      L('Anti-thyroid antibodies', 1, 'present', 'absent', 'robbins', 'associated autoimmunity'),
      L('Wood\'s-lamp accentuation', 1, 'present', 'absent', 'robbins', 'bright blue-white'),
    ],
  }),
  d('pemphigus', 'Pemphigus vulgaris', 'Dermatological', {
    cause: 'Autoantibodies against desmoglein, the glue that holds skin cells together.',
    mechanism: 'IgG against desmoglein-3 (and -1) breaks the desmosomes between keratinocytes, so the cells fall apart (acantholysis) and the epidermis splits, forming fragile blisters that rupture into raw erosions.',
    visible: 'Intra-epidermal blisters with rounded, separated keratinocytes; IgG net pattern on immunofluorescence.',
    timeline: 'Chronic and, untreated, life-threatening from fluid loss and infection.',
    symptoms: 'Flaccid blisters and painful mouth and skin erosions; gentle pressure extends a blister (Nikolsky sign).',
    src: 'robbins',
    labs: () => [
      L('Anti-desmoglein-3 IgG', 120, 'U/mL', '<20', 'robbins', 'ELISA'),
      L('Direct immunofluorescence', 1, 'net IgG', 'negative', 'robbins', 'fish-net around cells'),
      L('Nikolsky sign', 1, 'present', 'absent', 'robbins', 'skin shears with pressure'),
    ],
  }),
  // ============================ RHEUMATOLOGICAL ============================
  d('scleroderma', 'Systemic sclerosis (scleroderma)', 'Rheumatological', {
    cause: 'Autoimmune activation of fibroblasts that lay down too much collagen, with small-vessel damage.',
    mechanism: 'Endothelial injury and immune signals drive myofibroblasts to flood the skin and organs with collagen; the skin thickens and tightens, and fibrosis plus vascular narrowing injure the lungs, gut and kidneys.',
    visible: 'Dense dermal collagen with lost appendages; onion-skin arteriolar walls.',
    timeline: 'Chronic and progressive; lung fibrosis and renal crisis drive mortality.',
    symptoms: 'Tight shiny skin, Raynaud\'s colour changes, reflux, and breathlessness from lung involvement.',
    src: 'robbins',
    labs: () => [
      L('Anti-Scl-70 (topoisomerase I)', 1, 'positive', 'negative', 'robbins', 'diffuse disease'),
      L('Anti-centromere antibody', 1, 'positive', 'negative', 'robbins', 'limited disease'),
      L('Nailfold capillary dropout', 1, 'present', 'absent', 'robbins', 'capillaroscopy'),
    ],
  }),
  d('ankylosingSpondylitis', 'Ankylosing spondylitis', 'Rheumatological', {
    cause: 'A seronegative spondyloarthritis strongly linked to the HLA-B27 tissue type.',
    mechanism: 'Chronic inflammation at the entheses (where ligaments meet bone) in the spine and sacroiliac joints heals by new bone formation; over years the vertebrae fuse into a rigid "bamboo spine".',
    visible: 'Sacroiliitis and bridging syndesmophytes fusing the vertebrae on X-ray.',
    timeline: 'Begins in young adults; decades of stiffening if untreated.',
    symptoms: 'Inflammatory back pain worse at rest and better with exercise, morning stiffness, and a stooped fused spine late on.',
    src: 'robbins',
    labs: () => [
      L('HLA-B27', 1, 'positive', 'often negative', 'robbins', '>90% of patients'),
      L('C-reactive protein', 32, 'mg/L', '<5', 'tietz', 'raised in active disease'),
      L('Sacroiliitis grade', 3, 'grade', '0', 'robbins', 'MRI/X-ray'),
    ],
  }),
  d('giantCellArteritis', 'Giant-cell (temporal) arteritis', 'Rheumatological', {
    cause: 'Granulomatous inflammation of large and medium arteries in people over 50.',
    mechanism: 'T cells and macrophages invade the artery wall, forming giant cells that fragment the elastic lamina; the lumen narrows and can occlude — if the ophthalmic artery is hit, the patient goes suddenly, permanently blind.',
    visible: 'Granulomas and multinucleate giant cells in a fragmented arterial wall on biopsy.',
    timeline: 'Acute to subacute; an emergency because blindness can strike within days.',
    symptoms: 'New temporal headache, scalp tenderness, jaw claudication, and visual loss; often with polymyalgia.',
    src: 'robbins',
    labs: () => [
      L('ESR', 90, 'mm/h', '<20', 'tietz', 'often very high'),
      L('C-reactive protein', 80, 'mg/L', '<5', 'tietz', 'raised'),
      L('Temporal artery biopsy', 1, 'giant cells', 'normal', 'robbins', 'skip lesions possible'),
    ],
  }),
  // ============================ SYSTEMIC ============================
  d('sarcoidosis', 'Sarcoidosis', 'Systemic', {
    cause: 'An unknown trigger provokes exaggerated granuloma formation, most often in the lungs and lymph nodes.',
    mechanism: 'Th1 lymphocytes and macrophages build non-caseating granulomas that distort tissue; the granuloma macrophages also make vitamin D, which can raise blood calcium.',
    visible: 'Tight, non-caseating epithelioid granulomas with giant cells; no organisms.',
    timeline: 'Variable — many resolve spontaneously, some become chronic and fibrotic.',
    symptoms: 'Cough and breathlessness, fatigue, erythema nodosum, and sometimes eye or heart involvement.',
    src: 'robbins',
    labs: () => [
      L('Serum ACE', 90, 'U/L', '8–52', 'tietz', 'granuloma marker'),
      L('Serum calcium', 2.75, 'mmol/L', '2.2–2.6', 'tietz', 'macrophage vitamin D'),
      L('CXR bilateral hilar nodes', 1, 'present', 'absent', 'robbins', 'classic finding'),
    ],
  }),
  // ============================ GASTROINTESTINAL ============================
  d('achalasia', 'Achalasia', 'Gastrointestinal', {
    cause: 'Loss of the inhibitory neurons of the oesophageal myenteric plexus.',
    mechanism: 'Without inhibitory (nitric-oxide) neurons the lower oesophageal sphincter cannot relax and the oesophageal body loses its coordinated peristalsis, so food stacks up above a tight, closed sphincter.',
    visible: 'A dilated oesophagus tapering to a "bird-beak" sphincter; absent ganglion cells.',
    timeline: 'Slowly progressive over years; raises oesophageal cancer risk.',
    symptoms: 'Difficulty swallowing both solids and liquids, regurgitation, chest pain and weight loss.',
    src: 'robbins',
    labs: () => [
      L('LES relaxation (manometry)', 10, '% relaxation', '>90', 'robbins', 'fails to relax'),
      L('Barium bird-beak taper', 1, 'present', 'absent', 'robbins', 'imaging'),
      L('Myenteric ganglion cells', 0, 'per field', 'present', 'robbins', 'absent'),
    ],
  }),
  // ============================ ENDOCRINE ============================
  d('conn', 'Primary hyperaldosteronism (Conn syndrome)', 'Endocrine', {
    cause: 'An adrenal adenoma or hyperplasia secretes aldosterone independent of control.',
    mechanism: 'Excess aldosterone makes the kidney retain sodium and water and dump potassium and hydrogen ions, raising blood pressure and lowering potassium — a treatable cause of hypertension.',
    visible: 'A golden adrenal cortical adenoma of zona-glomerulosa-type cells.',
    timeline: 'Chronic; a common secondary cause of resistant high blood pressure.',
    symptoms: 'Hard-to-control hypertension, muscle weakness and cramps from low potassium, and excess urination.',
    src: 'robbins',
    labs: () => [
      L('Aldosterone:renin ratio', 60, 'ratio', '<20', 'tietz', 'screening test'),
      L('Serum potassium', 3.0, 'mmol/L', '3.5–5.0', 'tietz', 'often low'),
      L('Blood pressure', 170, 'mmHg systolic', '<140', 'guyton', 'resistant hypertension'),
    ],
  }),
  // ============================ OPHTHALMOLOGICAL ============================
  d('retinoblastoma', 'Retinoblastoma', 'Ophthalmological', {
    cause: 'Loss of both copies of the RB1 tumour-suppressor gene in a developing retinal cell.',
    mechanism: 'With no functional RB protein the cell-cycle brake is gone, so immature retinal cells divide unchecked into a tumour; the inherited form carries one faulty copy in every cell, giving early, often bilateral tumours.',
    visible: 'Small round blue tumour cells with rosettes; calcification on imaging.',
    timeline: 'Appears in early childhood, usually before age five.',
    symptoms: 'A white pupil reflex (leukocoria) instead of red-eye in photos, a squint, and a red painful eye late on.',
    src: 'robbins',
    labs: () => [
      L('RB1 both alleles lost', 1, 'present', 'absent', 'robbins', 'Knudson two-hit'),
      L('Leukocoria', 1, 'present', 'absent', 'robbins', 'white pupil'),
      L('Intra-ocular calcification', 1, 'present', 'absent', 'robbins', 'on ultrasound/CT'),
    ],
  }),
  // ============================ NEUROLOGICAL ============================
  d('menieres', 'Ménière disease', 'Neurological', {
    cause: 'Excess endolymph fluid distends the inner-ear labyrinth (endolymphatic hydrops).',
    mechanism: 'A build-up of endolymph stretches the membranes of the cochlea and vestibule; periodic ruptures or pressure swings fire the hair cells abnormally, causing attacks of spinning vertigo and fluctuating hearing loss.',
    visible: 'A swollen endolymphatic space (hydrops) on specialised MRI.',
    timeline: 'Recurrent attacks over years; hearing often declines step by step.',
    symptoms: 'Episodes of rotational vertigo lasting hours, a roaring tinnitus, ear fullness and fluctuating low-tone hearing loss.',
    src: 'guyton',
    labs: () => [
      L('Low-tone sensorineural loss', 40, 'dB', '<25', 'guyton', 'audiogram'),
      L('Caloric response', 50, '% of normal', '>75', 'guyton', 'reduced on affected side'),
      L('Endolymphatic hydrops (MRI)', 1, 'present', 'absent', 'robbins', 'delayed-gadolinium'),
    ],
  }),
];
