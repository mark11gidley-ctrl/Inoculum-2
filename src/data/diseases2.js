// DISEASES part 2: cancer, metabolic/immune, neurological, blood & heart, plant & fish.
import { forEachCell, countCells, ringSpawn } from '../sim/disease.js';

const L = (name, value, unit, normal, src, note) => ({ name, value, unit, normal, src, note });
const d = (id, name, cat, o) => ({ id, name, cat, ...o });

export const CANCER = [
  d('tumor', 'Tumour growth (uncontrolled proliferation)', 'Cancer', {
    cause: 'Driver mutations in proto-oncogenes and tumour suppressors (often RAS, MYC, TP53, RB).',
    mechanism: 'The cell ignores the restriction point and contact inhibition, so it divides whether or not growth factors are present and keeps dividing when neighbours crowd it. Loss of p53 removes the DNA-damage checkpoint, so further mutations accumulate.',
    visible: 'One cell divides again and again, piling up into a dense disordered mass.',
    timeline: 'A 1 cm tumour (~10⁹ cells) represents about 30 doublings — often years of growth.',
    symptoms: 'Depends on the organ: a lump, obstruction, bleeding, weight loss.',
    src: 'hallgiaccia',
    onApply: ({ world }, s) => {
      const x = s.x ?? world.size / 2, y = s.y ?? world.size / 2;
      ringSpawn(world, s.cellType || 'fibroblast', x, y, 30, s.n ?? 3, { flags: { cancer: true, mhcNormal: false }, phase: 'G1' });
    },
    labs: ({ world }) => [
      L('Tumour cells in dish', world.cells.filter((c) => c.flags.cancer && c.alive).length, 'cells', '0', 'sim'),
      L('Ki-67 proliferation index', 62, '%', '<5 in resting tissue', 'robbins'),
      L('LDH', 420, 'U/L', '140–280', 'tietz', 'high turnover'),
    ],
  }),
  d('angiogenesis', 'Tumour angiogenesis', 'Cancer', {
    cause: 'Hypoxia in the centre of a growing tumour.',
    mechanism: 'Low O₂ stabilises HIF-1α, which switches on VEGF. VEGF makes nearby endothelial cells sprout new vessels toward the tumour. The new vessels are leaky and disorganised, which raises interstitial pressure and limits drug delivery.',
    visible: 'Endothelial cells migrate toward the tumour and form new sprouts.',
    timeline: 'A tumour cannot grow beyond about 1–2 mm without new vessels (the angiogenic switch).',
    symptoms: 'None directly; it enables further growth and metastasis.',
    src: 'hallgiaccia',
    onApply: ({ world }, s) => { ringSpawn(world, 'endothelial', world.size / 2 + 450, world.size / 2, 120, s.n ?? 12); world.env.o2 = Math.min(world.env.o2, 40); },
    worldHook: (w, dt, s) => {
      const tum = w.cells.filter((c) => c.flags.cancer && c.alive);
      if (!tum.length) return;
      const cx = tum.reduce((a, c) => a + c.x, 0) / tum.length, cy = tum.reduce((a, c) => a + c.y, 0) / tum.length;
      for (const c of w.cells) if (c.type === 'endothelial' && c.alive && !c.fixed) {
        const dx = cx - c.x, dy = cy - c.y, dd = Math.hypot(dx, dy) || 1;
        if (dd > 60) { c.x += (dx / dd) * 0.12 * dt; c.y += (dy / dd) * 0.12 * dt; c.glow = Math.max(c.glow, 0.3); }
      }
    },
    labs: () => [
      L('Plasma VEGF-A', 310, 'pg/mL', '<115', 'hallgiaccia'),
      L('Microvessel density', 78, 'vessels/mm²', '20–40', 'robbins'),
    ],
  }),
  d('metastasis', 'Metastasis', 'Cancer', {
    cause: 'Tumour cells acquire the ability to leave the primary site.',
    mechanism: 'Epithelial-to-mesenchymal transition switches off E-cadherin, so cells detach, digest the basement membrane with matrix metalloproteinases, enter a vessel, survive in the circulation and seed a distant organ. Fewer than 0.01% of circulating tumour cells succeed.',
    visible: 'Cancer cells detach from the mass, crawl away and travel with the flow.',
    timeline: 'Usually late in tumour evolution, though it can happen early.',
    symptoms: 'Depends on the site seeded: bone pain, breathlessness, jaundice, neurological signs.',
    src: 'hallgiaccia',
    onApply: ({ world }) => { for (const c of world.cells) if (c.flags.cancer) { c.flags.emt = true; c.detached = true; c.fixed = false; } },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (!c.flags.emt || !c.alive) return;
      c.persistT -= dt;
      if (c.persistT <= 0) { c.heading += (w.rng() - 0.5) * 1.5; c.persistT = 200 * (0.5 + w.rng()); }
      c.vx = Math.cos(c.heading) * 0.03; c.vy = Math.sin(c.heading) * 0.03;
    },
    labs: ({ world }) => [
      L('Circulating tumour cells', world.cells.filter((c) => c.flags.emt && c.alive).length, 'cells (dish)', '0', 'hallgiaccia'),
      L('E-cadherin on biopsy', 'lost', '', 'membranous', 'robbins'),
      L('Alkaline phosphatase', 230, 'U/L', '40–130', 'tietz', 'bone metastases'),
    ],
  }),
  d('cml', 'Chronic myeloid leukaemia (BCR-ABL)', 'Cancer', {
    gene: 'BCR-ABL1 fusion from t(9;22) — the Philadelphia chromosome',
    cause: 'A reciprocal translocation fuses BCR on chromosome 22 to ABL1 on chromosome 9.',
    mechanism: 'The fusion protein is a tyrosine kinase that is always on, driving myeloid proliferation without growth factors. Imatinib binds the inactive ATP pocket and switches it off — the first targeted cancer drug.',
    visible: 'A white-cell clone expands steadily; imatinib stops it within days.',
    timeline: 'Chronic phase 3–5 years untreated, then accelerated phase and blast crisis. On imatinib most patients have a near-normal life expectancy.',
    symptoms: 'Fatigue, splenomegaly, night sweats, very high white-cell count (often found by chance).',
    src: 'robbins',
    onApply: ({ world }, s) => ringSpawn(world, 'neutrophil', world.size / 2, world.size / 2, 200, s.n ?? 12, { flags: { cancer: true, bcrabl: true, mhcNormal: true } }),
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (!c.flags.bcrabl) return;
      if (fx.kinase > 0.5) { c.flags.cancer = false; c.hookDmg = (c.hookDmg || 0) + (8e-6); }
      else { c.flags.cancer = true; c.lifespanS = Math.max(c.lifespanS, 20 * 86400); }
    },
    labs: ({ world }) => [
      L('White cell count', 180, '×10⁹/L', '4.0–11.0', 'tietz', 'left-shifted myeloid series'),
      L('BCR-ABL1 transcript (IS)', world.cells.some((c) => c.flags.bcrabl && c.flags.cancer) ? 42 : 0.01, '%', '<0.01 (deep response)', 'robbins'),
      L('Cytogenetics', 't(9;22)(q34;q11) in 20/20 metaphases', '', 'normal karyotype', 'robbins'),
      L('Platelets', 620, '×10⁹/L', '150–400', 'tietz'),
    ],
  }),
  d('melanoma', 'Melanoma (BRAF V600E)', 'Cancer', {
    gene: 'BRAF c.1799T>A, p.Val600Glu in ~50% of cutaneous melanomas',
    cause: 'UV-induced DNA damage in melanocytes; BRAF V600E is the commonest driver.',
    mechanism: 'Mutant BRAF signals through MEK and ERK without upstream RAS input, so the melanocyte divides continuously. Melanoma carries many UV-signature mutations, which is why checkpoint inhibitors work well in it.',
    visible: 'Pigmented cells dividing and spreading irregularly.',
    timeline: 'Radial growth over months to years, then vertical growth and metastasis.',
    symptoms: 'Asymmetric, irregular, multi-coloured, enlarging pigmented lesion (ABCDE).',
    src: 'robbins',
    onApply: ({ world }, s) => ringSpawn(world, 'melanocyte', world.size / 2, world.size / 2, 60, s.n ?? 5, { flags: { cancer: true, braf: true, mhcNormal: true } }),
    labs: () => [
      L('Breslow thickness', 2.3, 'mm', 'n/a', 'robbins', '>1 mm prompts sentinel node biopsy'),
      L('BRAF mutation', 'V600E detected', '', 'wild type', 'robbins'),
      L('LDH', 390, 'U/L', '140–280', 'tietz', 'prognostic in stage IV'),
      L('Tumour mutational burden', 18, 'mut/Mb', '<5', 'robbins'),
    ],
  }),
];

export const METABOLIC = [
  d('t1d', 'Type 1 diabetes', 'Metabolic & immune', {
    cause: 'Autoimmune destruction of pancreatic beta cells (anti-GAD65, anti-IA2 antibodies).',
    mechanism: 'Autoreactive CD8⁺ T cells kill insulin-producing beta cells. With no insulin, muscle and fat cannot take up glucose, the liver keeps making more, and fat breakdown produces ketoacids.',
    visible: 'Cytotoxic T cells destroying beta cells one by one; insulin secretion stops.',
    timeline: 'Months to years of silent beta-cell loss, then sudden symptoms once ~80–90% are gone.',
    symptoms: 'Thirst, polyuria, weight loss, fatigue; ketoacidosis if untreated.',
    src: 'guyton',
    onApply: ({ world }) => { forEachCell(world, 'betaCell', (c) => { c.flags.autoimmuneTarget = true; }); world.immune.cd8Active = true; },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.autoimmuneTarget && !(fx.agonist.GR > 0.5)) c.hookDmg = (c.hookDmg || 0) + (6e-6); },
    labs: ({ world }) => [
      L('Fasting glucose', 14.8, 'mmol/L (266 mg/dL)', '3.9–5.6 (70–100)', 'guyton'),
      L('HbA1c', 10.4, '%', '<5.7', 'tietz'),
      L('C-peptide', 0.08, 'nmol/L', '0.37–1.47', 'tietz', 'no endogenous insulin'),
      L('Anti-GAD65', 'positive', '', 'negative', 'robbins'),
      L('Beta cells remaining', countCells(world, 'betaCell'), 'cells (dish)', 'all', 'sim'),
      L('Beta-hydroxybutyrate', 3.8, 'mmol/L', '<0.6', 'tietz', 'ketoacidosis'),
    ],
  }),
  d('t2d', 'Type 2 diabetes', 'Metabolic & immune', {
    cause: 'Insulin resistance (obesity, inactivity, genetics) with progressive beta-cell failure.',
    mechanism: 'Muscle and fat respond poorly to insulin, so beta cells secrete more; after years they cannot keep up and glucose rises. Metformin lowers hepatic glucose output through AMPK rather than by adding insulin.',
    visible: 'Insulin is present but muscle and fat cells take up far less glucose.',
    timeline: 'Years of rising insulin, then rising glucose; complications over decades.',
    symptoms: 'Often silent; thirst, blurred vision, slow-healing wounds, neuropathy.',
    src: 'guyton',
    onApply: ({ world }, s) => { s.resistance = s.resistance ?? 0.8; for (const c of world.cells) { const t = world.typeOf(c); if (t && t.targets.includes('insulinR')) c.flags.insulinResistant = s.resistance; } },
    cellHook: (c, type, Lc, fx) => { if (c.flags.insulinResistant && fx.agonist.insulinR) fx.agonist.insulinR *= 1 - c.flags.insulinResistant; },
    labs: () => [
      L('Fasting glucose', 8.9, 'mmol/L (160 mg/dL)', '3.9–5.6 (70–100)', 'guyton'),
      L('HbA1c', 8.2, '%', '<5.7', 'tietz', '≥6.5% diagnoses diabetes'),
      L('Fasting insulin', 168, 'pmol/L', '18–173', 'tietz', 'high despite high glucose'),
      L('C-peptide', 1.9, 'nmol/L', '0.37–1.47', 'tietz', 'beta cells still working'),
      L('Triglycerides', 2.9, 'mmol/L', '<1.7', 'tietz'),
    ],
  }),
  d('ms', 'Multiple sclerosis', 'Metabolic & immune', {
    cause: 'Autoimmune attack on central nervous system myelin (genetic risk plus EBV and low vitamin D).',
    mechanism: 'Autoreactive T cells cross the blood–brain barrier and, with macrophages, strip myelin from axons. Saltatory conduction fails, so impulses slow or stop; later axon loss makes disability permanent.',
    visible: 'Oligodendrocytes destroyed; demyelinated axons conduct slowly.',
    timeline: 'Relapses over days with recovery over weeks; secondary progression after 10–20 years.',
    symptoms: 'Optic neuritis, numbness, weakness, double vision, bladder problems, fatigue.',
    src: 'robbins',
    onApply: ({ world }) => { forEachCell(world, 'oligodendrocyte', (c) => { c.flags.demyelinating = true; }); world.immune.cd8Active = true; },
    cellHook: (c, type, Lc, fx, dt) => { if (c.flags.demyelinating) c.hookDmg = (c.hookDmg || 0) + ((fx.agonist.GR > 0.4 ? 1e-6 : 5e-6)); },
    labs: () => [
      L('CSF oligoclonal bands', 'present (not in serum)', '', 'absent', 'robbins'),
      L('CSF IgG index', 1.2, 'ratio', '<0.7', 'tietz'),
      L('MRI brain', 'periventricular T2 lesions, one enhancing', '', 'normal', 'robbins'),
      L('Visual evoked potential P100', 142, 'ms', '<115', 'kandel', 'slowed conduction'),
    ],
  }),
  d('ra', 'Rheumatoid arthritis', 'Metabolic & immune', {
    cause: 'Autoimmunity against citrullinated proteins in the synovium (anti-CCP), linked to HLA-DRB1.',
    mechanism: 'The synovium becomes an inflamed pannus full of T cells, B cells and macrophages making TNF-α and IL-6. RANKL drives osteoclasts, which erode bone, while proteases destroy cartilage.',
    visible: 'Macrophages and lymphocytes crowd the joint lining; osteoclasts eat into bone.',
    timeline: 'Insidious onset over weeks–months; erosions can appear within the first 2 years.',
    symptoms: 'Symmetrical small-joint pain and swelling, morning stiffness over an hour, fatigue.',
    src: 'robbins',
    onApply: ({ world }, s) => { ringSpawn(world, 'macrophage', world.size / 2, world.size / 2, 250, s.n ?? 10); ringSpawn(world, 'osteoclast', world.size / 2, world.size / 2, 150, 4); world.immune.inflamed = true; },
    cellHook: (c, type, Lc, fx, dt) => { if (type.id === 'chondrocyte') c.hookDmg = (c.hookDmg || 0) + (3e-6 * (1 - Math.max(fx.agonist.GR || 0, fx.antagonist.TNF || 0))); },
    labs: () => [
      L('Anti-CCP antibody', 180, 'U/mL', '<20', 'robbins', 'highly specific'),
      L('Rheumatoid factor', 96, 'IU/mL', '<14', 'tietz'),
      L('ESR', 58, 'mm/h', '<20', 'tietz'),
      L('C-reactive protein', 42, 'mg/L', '<5', 'tietz'),
      L('Haemoglobin', 10.8, 'g/dL', '13.5–17.5', 'tietz', 'anaemia of chronic disease'),
    ],
  }),
  d('allergy', 'Allergy and anaphylaxis', 'Metabolic & immune', {
    cause: 'IgE sensitisation to an otherwise harmless antigen (food, venom, drug, pollen).',
    mechanism: 'First exposure makes IgE, which coats mast cells. On re-exposure the allergen cross-links IgE, the mast cell degranulates within seconds and releases histamine, tryptase and leukotrienes. Vessels leak, airways constrict and blood pressure falls.',
    visible: 'Mast cells emptying their granules; histamine spreading through the dish.',
    timeline: 'Seconds to minutes after re-exposure; a second (biphasic) wave can follow 4–12 h later.',
    symptoms: 'Urticaria, angioedema, wheeze, vomiting, collapse.',
    src: 'janeway',
    onApply: ({ world }, s) => { ringSpawn(world, 'mast', world.size / 2, world.size / 2, 300, s.n ?? 14, { flags: { sensitized: true } }); forEachCell(world, 'basophil', (c) => { c.flags.sensitized = true; }); },
    labs: ({ world }) => [
      L('Serum tryptase', world.cells.some((c) => c.flags.degranulated) ? 28 : 4, 'µg/L', '<11.4', 'janeway', 'peaks 1–2 h after anaphylaxis'),
      L('Total IgE', 480, 'IU/mL', '<100', 'tietz'),
      L('Specific IgE', 'class 4 (strongly positive)', '', 'class 0', 'janeway'),
      L('Degranulated mast cells', world.cells.filter((c) => c.flags.degranulated).length, 'cells (dish)', '0', 'sim'),
    ],
  }),
];

export const NEURO = [
  d('parkinsons', "Parkinson's disease", 'Neurological', {
    cause: 'Loss of dopaminergic neurons in the substantia nigra; α-synuclein aggregates (Lewy bodies).',
    mechanism: 'Misfolded α-synuclein spreads between neurons and impairs mitochondrial complex I. Dopamine input to the striatum falls, so the basal-ganglia circuit cannot initiate movement. Symptoms appear once 60–80% of nigral neurons are gone.',
    visible: 'Dopaminergic neurons accumulating inclusions, then dying; dopamine release falls.',
    timeline: 'Prodromal loss of smell and REM sleep disorder years earlier; motor symptoms progress over decades.',
    symptoms: 'Resting tremor, rigidity, bradykinesia, postural instability.',
    src: 'kandel',
    onApply: ({ world }) => forEachCell(world, 'dopaNeuron', (c) => { c.flags.synuclein = true; }),
    cellHook: (c, type, Lc, fx, dt) => {
      if (!c.flags.synuclein) return;
      c.flags.lewy = Math.min(1, (c.flags.lewy || 0) + dt * 4e-6 * (fx.ox < 0.6 ? 2 : 1));
      c.hookDmg = (c.hookDmg || 0) + (3e-6 * (1 + c.flags.lewy));
      if (fx.agonist.D2) c.glow = Math.max(c.glow, 0.4);
    },
    labs: ({ world }) => [
      L('Surviving dopaminergic neurons', countCells(world, 'dopaNeuron'), 'cells (dish)', 'all', 'sim'),
      L('DaTscan striatal uptake', 'reduced, asymmetric', '', 'symmetric comma shape', 'kandel'),
      L('CSF α-synuclein seeding assay', 'positive', '', 'negative', 'kandel'),
      L('Levodopa challenge (UPDRS-III)', 42, '% improvement', 'n/a', 'kandel', '>30% supports the diagnosis'),
    ],
  }),
  d('alzheimers', "Alzheimer's disease", 'Neurological', {
    cause: 'Amyloid-β plaques and tau neurofibrillary tangles; APOE ε4 is the main genetic risk factor.',
    mechanism: 'Amyloid-β 42 aggregates outside neurons while hyperphosphorylated tau forms tangles inside them. Synapses are lost first, microglia become chronically activated, and the hippocampus and cortex atrophy.',
    visible: 'Plaques between neurons, microglia clustering around them, synapses lost.',
    timeline: 'Amyloid builds up 15–20 years before symptoms; dementia then progresses over 5–10 years.',
    symptoms: 'Short-term memory loss, word-finding difficulty, disorientation, later personality change.',
    src: 'kandel',
    onApply: ({ world }) => { for (const c of world.cells) { const t = world.typeOf(c); if (t && ['motorNeuron', 'sensoryNeuron', 'dopaNeuron'].includes(t.id)) c.flags.amyloid = true; } },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (c.flags.amyloid) { c.flags.plaque = Math.min(1, (c.flags.plaque || 0) + dt * 2e-6); c.hookDmg = (c.hookDmg || 0) + (1.5e-6 * c.flags.plaque); }
      if (type.id === 'microglia' && w.cells.some((o) => o.flags.plaque > 0.3 && Math.hypot(o.x - c.x, o.y - c.y) < 120)) c.glow = Math.max(c.glow, 0.35);
    },
    labs: () => [
      L('CSF amyloid-β 42', 410, 'pg/mL', '>700', 'kandel', 'low because it is deposited in plaques'),
      L('CSF phospho-tau 181', 92, 'pg/mL', '<60', 'kandel'),
      L('Amyloid PET', 'positive', '', 'negative', 'kandel'),
      L('MMSE', 19, '/30', '27–30', 'kandel'),
    ],
  }),
];

export const BLOOD_HEART = [
  d('irondef', 'Iron-deficiency anaemia', 'Blood & heart', {
    cause: 'Chronic blood loss, poor intake or malabsorption.',
    mechanism: 'Without iron the marrow cannot build haem, so precursors divide an extra time and red cells come out small and pale. Oxygen delivery falls and the heart compensates by beating faster.',
    visible: 'Red cells smaller and paler than normal, central pallor over a third of the diameter.',
    timeline: 'Iron stores (ferritin) fall first over months, then haemoglobin.',
    symptoms: 'Fatigue, pallor, breathlessness on exertion, brittle nails, pica.',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'rbc', (c) => { c.sizeF = 0.82; c.flags.hypochromic = true; }),
    labs: () => [
      L('Haemoglobin', 9.2, 'g/dL', '13.5–17.5', 'tietz'),
      L('MCV', 71, 'fL', '80–100', 'tietz', 'microcytic'),
      L('Ferritin', 6, 'ng/mL', '30–300', 'tietz', 'the most useful single test'),
      L('Transferrin saturation', 7, '%', '20–50', 'tietz'),
      L('Red cell distribution width', 18.5, '%', '11.5–14.5', 'tietz'),
    ],
  }),
  d('mi', 'Heart attack (myocardial infarction)', 'Blood & heart', {
    cause: 'A coronary plaque ruptures and a thrombus occludes the artery.',
    mechanism: 'Cardiomyocytes downstream lose their oxygen supply. ATP falls within seconds, the Na⁺/K⁺ pump stops, cells swell and stop contracting within about a minute; irreversible necrosis begins after 20–30 minutes and spreads from endocardium outward over 3–6 hours.',
    visible: 'Beating stops in the ischaemic zone; those cells swell, then die.',
    timeline: 'Reversible for the first ~20 min; most muscle is lost by 6 h. "Time is muscle."',
    symptoms: 'Crushing central chest pain, sweating, nausea, breathlessness, radiation to arm or jaw.',
    src: 'robbins',
    onApply: ({ world }, s) => { world.env.o2 = s.o2 ?? 8; world.injuries.push({ x: world.size / 2, y: world.size / 2, r: s.r ?? 400 }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if (type.id !== 'cardiomyocyte') return;
      if (Lc.o2 < 20) {
        c.flags.ischaemic = true; c.flags.ischT = (c.flags.ischT || 0) + dt;
        c.beatPh = c.beatPh; c.phase2 = 0; // contraction stops within ~1 min of occlusion
        if (c.flags.ischT > 1200) c.hookDmg = (c.hookDmg || 0) + 1.2e-4; // necrosis begins after 20-30 min
      } else if (c.flags.ischaemic && c.flags.ischT < 1200) { c.flags.ischaemic = false; c.flags.ischT = 0; }
    },
    labs: ({ world }) => {
      const isch = world.cells.filter((c) => c.flags.ischaemic).length;
      return [
        L('High-sensitivity troponin I', isch ? 4200 : 8, 'ng/L', '<34 (men), <16 (women)', 'tietz', 'rises 2–3 h after onset'),
        L('ECG', 'ST elevation in leads II, III, aVF', '', 'normal', 'guyton'),
        L('Creatine kinase-MB', 48, 'ng/mL', '<5', 'tietz'),
        L('Ischaemic cardiomyocytes', isch, 'cells (dish)', '0', 'sim'),
      ];
    },
  }),
  d('atherosclerosis', 'Atherosclerosis', 'Blood & heart', {
    cause: 'LDL retention in the arterial wall, driven by high LDL, smoking, hypertension and diabetes.',
    mechanism: 'LDL crosses damaged endothelium and is oxidised. Monocytes enter, become macrophages, eat the oxidised LDL through scavenger receptors and turn into foam cells. A lipid core forms under a fibrous cap; when the cap ruptures, thrombosis follows.',
    visible: 'Monocytes crossing the endothelium and swelling into lipid-filled foam cells.',
    timeline: 'Fatty streaks from the teens; clinically silent for decades until a plaque ruptures.',
    symptoms: 'None until stenosis causes angina or claudication, or rupture causes infarction.',
    src: 'robbins',
    onApply: ({ world }, s) => { ringSpawn(world, 'monocyte', world.size / 2, world.size / 2, 350, s.n ?? 14); world.env.add('fattyacid', 'flood', { conc: 2e-4 }); },
    cellHook: (c, type, Lc, fx, dt) => {
      if ((type.id !== 'macrophage' && type.id !== 'monocyte') || !(Lc.chems && Lc.chems.fattyacid > 5e-5)) return;
      c.flags.foam = Math.min(1, (c.flags.foam || 0) + dt * 2e-4);
      c.sizeF = 1 + 0.35 * c.flags.foam;
      if (c.flags.foam > 0.9) c.hookDmg = (c.hookDmg || 0) + (1e-6);
    },
    labs: ({ world }) => [
      L('LDL cholesterol', 4.9, 'mmol/L (190 mg/dL)', '<3.0 (<116)', 'tietz'),
      L('HDL cholesterol', 0.8, 'mmol/L (31 mg/dL)', '>1.0 (>40)', 'tietz'),
      L('Foam cells in dish', world.cells.filter((c) => c.flags.foam > 0.5).length, 'cells', '0', 'sim'),
      L('Coronary calcium score', 410, 'Agatston', '0', 'robbins'),
    ],
  }),
];

export const PLANT_FISH = [
  d('tmv', 'Tobacco mosaic virus', 'Plant & fish', {
    agent: 'Tobacco mosaic virus (TMV)',
    cause: 'Mechanical transmission through wounds — on hands, tools or by contact between leaves.',
    mechanism: 'The rod-shaped virus replicates in the cytoplasm and moves cell to cell through plasmodesmata using its movement protein. Infected cells lose chloroplast function, giving the light-and-dark mosaic. TMV was the first virus ever described (Beijerinck, 1898).',
    visible: 'A mosaic of pale and dark green patches as chloroplasts fail in infected cells.',
    timeline: 'Symptoms 7–14 days after inoculation; the virus survives for years in dried plant debris.',
    symptoms: 'Mosaic mottling, leaf curling, stunting, lower yield.',
    src: 'agrios',
    onApply: ({ world }, s) => { for (const c of world.cells) if (world.typeOf(c).kingdomName === 'plant' && world.rng() < (s.frac ?? 0.5)) c.infections.push({ agent: 'tmv', progress: 0.2, t: 0, dur: 7 * 86400, kind: 5, dmg: 1e-7 }); },
    cellHook: (c) => { if (c.infections.some((f) => f.agent === 'tmv')) { c.infView = 5 + Math.min(0.99, c.infections[0].progress); c.flags.mosaic = true; } },
    labs: ({ world }) => [
      L('ELISA for TMV coat protein', 'positive (OD 1.8)', '', 'negative (OD <0.2)', 'agrios'),
      L('Infected plant cells', world.cells.filter((c) => c.flags.mosaic).length, 'cells (dish)', '0', 'sim'),
      L('Chlorophyll content', 1.1, 'mg/g fresh weight', '2.0–3.0', 'taiz'),
    ],
  }),
  d('blight', 'Potato late blight', 'Plant & fish', {
    agent: 'Phytophthora infestans (an oomycete, not a true fungus)',
    cause: 'Wind-blown sporangia landing on wet leaves at 10–24 °C.',
    mechanism: 'Zoospores encyst and germinate, pushing haustoria into living cells to feed, then kill the tissue. One lesion can produce hundreds of thousands of sporangia, so a field can collapse in days.',
    visible: 'Water-soaked dark lesions spreading across leaf tissue with white sporulation at the edges.',
    timeline: '3–5 days from infection to new spores in humid weather.',
    symptoms: 'Leaf lesions, white mould underneath, tuber rot. Cause of the Irish famine of 1845–52.',
    src: 'agrios',
    onApply: ({ world }, s) => { for (const c of world.cells) if (world.typeOf(c).kingdomName === 'plant' && world.rng() < (s.frac ?? 0.4)) c.flags.blight = 0.05; },
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (!c.flags.blight) return;
      const wet = Lc.osm < 120 ? 1 : 0.3, temp = Lc.temp > 8 && Lc.temp < 26 ? 1 : 0.2;
      c.flags.blight = Math.min(1, c.flags.blight + dt * 6e-6 * wet * temp);
      c.hookDmg = (c.hookDmg || 0) + (8e-6 * c.flags.blight);
      if (c.flags.blight > 0.5) for (const o of w.cells) if (!o.flags.blight && w.typeOf(o).kingdomName === 'plant' && Math.hypot(o.x - c.x, o.y - c.y) < 90 && w.rng() < dt * 2e-4) o.flags.blight = 0.03;
    },
    labs: ({ world }) => [
      L('Microscopy', 'coenocytic hyphae with lemon-shaped sporangia', '', 'none', 'agrios'),
      L('Affected leaf cells', world.cells.filter((c) => c.flags.blight > 0.3).length, 'cells (dish)', '0', 'sim'),
      L('Lateral flow test', 'Phytophthora positive', '', 'negative', 'agrios'),
    ],
  }),
  d('ich', 'White spot disease (ich)', 'Plant & fish', {
    agent: 'Ichthyophthirius multifiliis (a ciliate protozoan)',
    cause: 'Introduction of infected fish or water; stress and poor water quality let it take hold.',
    mechanism: 'The trophont burrows under the epidermis and feeds — each one is a visible white spot. It drops off, encysts and divides into hundreds of free-swimming theronts. Only the free-swimming stage can be treated, which is why timing matters.',
    visible: 'Pinhead white spots on skin and gills; damaged epithelium and heavy mucus.',
    timeline: 'The cycle takes about 7 days at 25 °C but 5 weeks at 10 °C — warming the tank speeds it up so treatment works sooner.',
    symptoms: 'White spots, flashing against objects, rapid gill movement, lethargy; gill damage can suffocate the fish.',
    src: 'noga',
    onApply: ({ world }, s) => { for (const c of world.cells) { const t = world.typeOf(c); if (t && t.group === 'fish' && world.rng() < (s.frac ?? 0.5)) c.flags.ich = 0.1; } },
    cellHook: (c, type, Lc, fx, dt) => {
      if (!c.flags.ich) return;
      const rate = Lc.temp > 20 ? 1.6 : Lc.temp > 12 ? 1 : 0.35;
      c.flags.ich = Math.min(1, c.flags.ich + dt * 3e-6 * rate);
      c.hookDmg = (c.hookDmg || 0) + (5e-6 * c.flags.ich);
      if (type.id === 'fishMucus') c.phase2 = Math.min(1, (c.phase2 || 0) + dt * 1e-3);
    },
    labs: ({ world }) => [
      L('Skin scrape microscopy', 'large ciliate with horseshoe-shaped macronucleus', '', 'none', 'noga'),
      L('Affected fish cells', world.cells.filter((c) => c.flags.ich > 0.2).length, 'cells (dish)', '0', 'sim'),
      L('Water temperature', world.env.temp.toFixed(1), '°C', 'drives the cycle speed', 'noga'),
    ],
  }),
];
