// DISEASES. Each entry: cause, mechanism, what you see, timeline, symptoms, real laboratory values,
// plus the rules that change the simulation. Values from Robbins, Guyton & Hall, Harrison's and WHO/CDC.
import { V, NORMAL, mmToMgdl } from './values.js';
import { forEachCell, countCells, ringSpawn } from '../sim/disease.js';

const L = (name, value, unit, normal, src, note) => ({ name, value, unit, normal, src, note });
const d = (id, name, cat, o) => ({ id, name, cat, ...o });

// ============================ GENETIC ============================
export const GENETIC = [
  d('sickle', 'Sickle cell disease', 'Genetic', {
    gene: 'HBB (chr 11p15.4), c.20A>T, p.Glu6Val', inherit: 'autosomal recessive',
    cause: 'A single base change (GAG→GTG) in the beta-globin gene swaps glutamate for valine at position 6.',
    mechanism: 'Deoxygenated HbS exposes a hydrophobic valine patch, so molecules polymerise into stiff fibres. The red cell distorts into a crescent, loses flexibility, blocks capillaries and is destroyed early (haemolysis).',
    visible: 'Crescent-shaped red cells appear when O₂ falls; they jam in narrow vessels.',
    timeline: 'Sickling starts within seconds-minutes of low O₂ and reverses on re-oxygenation; after many cycles cells sickle permanently.',
    symptoms: 'Pain crises, anaemia, jaundice, stroke, acute chest syndrome, splenic infarction.',
    src: 'robbins',
    cellHook: (c, type, Lc, fx, dt, w) => {
      if (type.id !== 'rbc' || !c.flags.hbs) return;
      const hypoxic = Lc.o2 < 40 ? (40 - Lc.o2) / 40 : 0;
      const target = Math.min(1, hypoxic * (c.flags.hbsHomozygous ? 1.3 : 0.35) * (1 - (fx.agonist.HbF || 0)));
      c.sickle += (target - c.sickle) * Math.min(1, dt / 8);
      if (c.sickle > 0.6) { c.flags.sickleDamage = (c.flags.sickleDamage || 0) + dt; c.hookDmg = (c.hookDmg || 0) + (2.2e-5); }
      if (c.flags.sickleDamage > 1200) { c.lifespanS = Math.min(c.lifespanS, 17 * 86400); c.age = Math.min(c.age, c.lifespanS * 0.9); } // ~17 d survival
    },
    onApply: ({ world }, s) => { forEachCell(world, 'rbc', (c) => { c.flags.hbs = true; c.flags.hbsHomozygous = !s.trait; c.lifespanS = (s.trait ? 100 : 17) * 86400 * (0.8 + 0.4 * world.rng()); c.age = Math.min(c.age, c.lifespanS * 0.6); }); },
    labs: ({ world }) => {
      const rbc = world.cells.filter((c) => c.type === 'rbc');
      const sickled = rbc.filter((c) => c.sickle > 0.5).length;
      return [
        L('Haemoglobin', 7.5, 'g/dL', '13.5–17.5', 'robbins', 'chronic haemolytic anaemia'),
        L('Reticulocytes', 12, '%', '0.5–2.5', 'robbins', 'marrow compensating'),
        L('Total bilirubin', 3.2, 'mg/dL', '0.2–1.2', 'robbins', 'from haemolysis'),
        L('Sickled cells on film', rbc.length ? Math.round((sickled / rbc.length) * 100) : 0, '%', '0', 'sim', 'measured in this dish'),
        L('Haemoglobin electrophoresis', 'HbS 90%, HbF 8%', '', 'HbA 97%', 'robbins'),
      ];
    },
  }),
  d('thalassemia', 'Beta-thalassaemia major', 'Genetic', {
    gene: 'HBB (chr 11) — beta⁰/beta⁺ mutations', inherit: 'autosomal recessive',
    cause: 'Mutations that reduce or abolish beta-globin synthesis.',
    mechanism: 'Unpaired alpha-globin chains precipitate inside red-cell precursors, which die in the marrow (ineffective erythropoiesis). Surviving red cells are small, pale and short-lived; the marrow expands and iron overloads the organs.',
    visible: 'Microcytic, hypochromic red cells with target cells; smaller than normal.',
    timeline: 'Transfusion-dependent anaemia from 6–24 months of age, once fetal haemoglobin switches off.',
    symptoms: 'Severe anaemia, growth failure, bone deformity, hepatosplenomegaly, iron overload.',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'rbc', (c) => { c.flags.thal = true; c.sizeF = 0.78; c.lifespanS = 40 * 86400; c.health = Math.min(c.health, 0.8); }),
    labs: () => [
      L('Haemoglobin', 6.5, 'g/dL', '13.5–17.5', 'robbins'),
      L('MCV', 62, 'fL', '80–100', 'tietz', 'microcytic'),
      L('MCH', 19, 'pg', '27–33', 'tietz', 'hypochromic'),
      L('Ferritin', 2200, 'ng/mL', '30–300', 'tietz', 'iron overload from transfusions'),
      L('HbF', 95, '%', '<1', 'robbins'),
    ],
  }),
  d('cf', 'Cystic fibrosis', 'Genetic', {
    gene: 'CFTR (chr 7q31.2), most often F508del', inherit: 'autosomal recessive',
    cause: 'Loss-of-function mutations in the CFTR chloride channel; F508del misfolds and never reaches the surface.',
    mechanism: 'Epithelia cannot secrete Cl⁻, so the airway surface liquid dries out. Mucus becomes thick and sticky, cilia cannot clear it, and Pseudomonas and S. aureus colonise the lungs. Sweat ducts cannot reabsorb Cl⁻, hence salty sweat.',
    visible: 'Ciliated cells stop clearing; mucus accumulates and bacteria grow in it.',
    timeline: 'Lifelong; recurrent infection and progressive lung damage from early childhood.',
    symptoms: 'Chronic cough, recurrent chest infection, poor growth, pancreatic insufficiency, infertility.',
    src: 'robbins',
    onApply: ({ world }) => { for (const c of world.cells) { const t = world.typeOf(c); if (t && t.targets.includes('CFTR')) { c.lostTargets = [...(c.lostTargets || []), 'CFTR']; c.flags.cf = true; } } },
    cellHook: (c, type, Lc, fx, dt, w) => { if (c.flags.cf && type.id === 'ciliated') c.hookDmg = (c.hookDmg || 0) + (1.5e-6); },
    labs: () => [
      L('Sweat chloride', 102, 'mmol/L', '<30', 'robbins', '>60 confirms the diagnosis'),
      L('FEV₁ (% predicted)', 54, '%', '>80', 'robbins'),
      L('Faecal elastase', 35, 'µg/g', '>200', 'robbins', 'pancreatic insufficiency'),
    ],
  }),
  d('dmd', 'Duchenne muscular dystrophy', 'Genetic', {
    gene: 'DMD (chr Xp21.2) — deletions in ~65%', inherit: 'X-linked recessive',
    cause: 'Out-of-frame mutations abolish dystrophin, the protein linking the muscle cytoskeleton to the extracellular matrix.',
    mechanism: 'Without dystrophin the sarcolemma tears during contraction. Ca²⁺ floods in, proteases activate and fibres die; satellite cells regenerate until they are exhausted, then fat and fibrous tissue replace the muscle.',
    visible: 'Muscle fibres of uneven size; damaged fibres leak and die after contracting.',
    timeline: 'Weakness from age 3–5, wheelchair by ~12, cardiomyopathy and respiratory failure in the 20s–30s.',
    symptoms: 'Gower sign, calf pseudohypertrophy, progressive weakness, cardiomyopathy.',
    src: 'robbins',
    onApply: ({ world }) => forEachCell(world, 'skeletalMuscle', (c) => { c.flags.dmd = true; c.lostTargets = [...(c.lostTargets || []), 'dystrophin']; }),
    cellHook: (c, type, Lc, fx, dt, w) => { if (c.flags.dmd) { const work = c.phase2 || 0; c.hookDmg = (c.hookDmg || 0) + ((2e-6 + work * 6e-5)); c.membraneLeaky = work > 0.5; } },
    labs: () => [
      L('Creatine kinase', 14500, 'U/L', '30–200', 'robbins', 'leaks from damaged fibres'),
      L('Dystrophin on biopsy', 'absent', '', 'present', 'robbins'),
      L('Echo LV ejection fraction', 42, '%', '55–70', 'robbins', 'cardiomyopathy'),
    ],
  }),
  d('hemophilia', 'Haemophilia A', 'Genetic', {
    gene: 'F8 (chr Xq28) — intron-22 inversion in ~45% of severe cases', inherit: 'X-linked recessive',
    cause: 'Deficiency of clotting factor VIII.',
    mechanism: 'Platelets still plug the hole (primary haemostasis is normal), but without factor VIII the intrinsic tenase complex cannot amplify thrombin, so the fibrin mesh never forms. Bleeding restarts hours later, typically into joints and muscles.',
    visible: 'Platelets gather at an injury but the clot stays loose and washes away.',
    timeline: 'Bleeding minutes after injury is controlled; re-bleeding follows over hours.',
    symptoms: 'Haemarthrosis, muscle haematoma, prolonged bleeding after surgery.',
    src: 'robbins',
    onApply: ({ world }, s) => { world.immune.clotFactor = s.severity ?? 0.01; forEachCell(world, 'platelet', (c) => { c.flags.noFibrin = true; }); },
    onRemove: ({ world }) => { world.immune.clotFactor = 1; },
    cellHook: (c, type, Lc, fx, dt, w) => { if (c.flags.noFibrin && c.phase2 > 0.2) c.phase2 *= 1 - Math.min(0.9, dt * 0.05); },
    labs: () => [
      L('aPTT', 78, 's', '25–35', 'tietz', 'intrinsic pathway prolonged'),
      L('PT / INR', 1.0, 'INR', '0.9–1.2', 'tietz', 'normal'),
      L('Factor VIII activity', 0.8, '% of normal', '50–150', 'robbins', '<1% is severe'),
      L('Platelet count', 250, '×10⁹/L', '150–400', 'tietz', 'normal'),
    ],
  }),
  d('down', 'Down syndrome (trisomy 21)', 'Genetic', {
    gene: 'Three copies of chromosome 21', inherit: 'usually sporadic (maternal meiotic non-disjunction)',
    cause: 'Non-disjunction in meiosis leaves an extra chromosome 21 in the egg or sperm.',
    mechanism: 'A 50% increase in dosage of ~230 genes, APP and DYRK1A among them, alters development: intellectual disability, characteristic facial features, congenital heart disease, early Alzheimer pathology and a 10–20× higher leukaemia risk.',
    visible: 'Karyotype: 47,XX,+21 or 47,XY,+21 — three copies of chromosome 21.',
    timeline: 'Present from conception; incidence rises with maternal age (~1/1250 at 25, ~1/100 at 40).',
    symptoms: 'Hypotonia, developmental delay, AV septal defect, hearing loss, hypothyroidism.',
    src: 'robbins', karyotype: { extra: 21 },
    onApply: ({ world }) => { for (const c of world.cells) if (world.typeOf(c).kingdomName === 'animal') c.flags.trisomy21 = true; },
    labs: () => [
      L('Karyotype', '47,XY,+21', '', '46,XY', 'robbins'),
      L('TSH', 7.8, 'mIU/L', '0.4–4.0', 'tietz', 'hypothyroidism is common'),
      L('Prenatal screen: free beta-hCG', 2.4, 'MoM', '~1.0', 'robbins'),
      L('Prenatal screen: PAPP-A', 0.4, 'MoM', '~1.0', 'robbins'),
    ],
  }),
];

// ============================ INFECTIOUS ============================
const inoculate = (id, n = 20, radius = 300) => ({ world }, s) => {
  const x = s.x ?? world.size / 2, y = s.y ?? world.size / 2;
  s.spawned = ringSpawn(world, id, x, y, radius, s.n ?? n).map((c) => c.id);
};

export const INFECTIOUS = [
  d('strepthroat', 'Streptococcal pharyngitis (strep throat)', 'Infectious', {
    agent: 'Streptococcus pyogenes (group A strep)',
    cause: 'Droplet spread of group A strep onto the pharyngeal mucosa.',
    mechanism: 'M protein resists phagocytosis while streptolysins damage host cells; the pharynx fills with neutrophils, giving exudate and swollen nodes. Antibodies to M protein can cross-react with heart and joint tissue weeks later (rheumatic fever).',
    visible: 'Chains of cocci multiplying; neutrophils arriving and engulfing them.',
    timeline: 'Incubation 2–5 days; untreated it resolves in 3–7 days but rheumatic fever may follow 2–4 weeks later.',
    symptoms: 'Sore throat, fever, tender cervical nodes, tonsillar exudate, no cough.',
    src: 'murray', onApply: inoculate('strep', 25),
    labs: () => [
      L('Rapid antigen test', 'positive', '', 'negative', 'cdc'),
      L('Throat culture', 'group A strep', '', 'normal flora', 'murray'),
      L('White cell count', 14.2, '×10⁹/L', '4.0–11.0', 'tietz', 'neutrophilia'),
      L('ASO titre (2 weeks later)', 480, 'IU/mL', '<200', 'murray'),
    ],
  }),
  d('mrsainf', 'MRSA skin and soft-tissue infection', 'Infectious', {
    agent: 'Methicillin-resistant Staphylococcus aureus',
    cause: 'MRSA enters through a break in the skin.',
    mechanism: 'mecA encodes PBP2a, a penicillin-binding protein that keeps building the cell wall while beta-lactams are bound to the usual PBPs. The abscess walls itself off, so antibiotics penetrate poorly and drainage is usually needed.',
    visible: 'Clusters of cocci that keep dividing even when penicillin is added; neutrophils pile up as pus.',
    timeline: 'Hours to days; the abscess matures over 3–5 days.',
    symptoms: 'Painful red swelling, pus, fever; can progress to bacteraemia.',
    src: 'cdc', onApply: inoculate('mrsa', 30, 200),
    labs: () => [
      L('Wound culture', 'S. aureus, oxacillin-resistant', '', 'no growth', 'clsi'),
      L('Oxacillin MIC', 32, 'µg/mL', '≤2 = susceptible', 'clsi'),
      L('Vancomycin MIC', 1, 'µg/mL', '≤2 = susceptible', 'clsi'),
      L('C-reactive protein', 86, 'mg/L', '<5', 'tietz'),
    ],
  }),
  d('sepsis', 'Sepsis', 'Infectious', {
    agent: 'Bacteraemia (here E. coli) with a dysregulated host response',
    cause: 'Bacteria reach the bloodstream and the immune response becomes systemic.',
    mechanism: 'LPS binds TLR4 on monocytes, releasing TNF-alpha and IL-1. Endothelium becomes leaky, nitric oxide drops blood pressure, clotting is activated everywhere (DIC) and tissue perfusion fails — organs fail even where there are no bacteria.',
    visible: 'Bacteria multiplying in the medium, neutrophils everywhere, endothelial cells failing.',
    timeline: 'Hours. Each hour of delayed antibiotics raises mortality by roughly 4–8%.',
    symptoms: 'Fever or hypothermia, tachycardia, tachypnoea, confusion, low blood pressure, low urine output.',
    src: 'robbins',
    onApply: (ctx, s) => { inoculate('ecoli', 40, 500)(ctx, s); ctx.world.env.temp = 39.2; },
    worldHook: (w, dt, s, t) => {
      const bact = countCells(w, 'ecoli');
      s.load = Math.min(1, bact / 120);
      if (s.load > 0.3) { w.env.acid += dt * 2e-7 * s.load; for (const c of w.cells) if (w.typeOf(c).kingdomName === 'animal' && c.alive) c.hookDmg = (c.hookDmg || 0) + (3e-6 * s.load); }
    },
    labs: ({ world }, s) => [
      L('Lactate', (1 + 5 * (s.load || 0)).toFixed(1), 'mmol/L', '0.5–2.2', 'tietz', '>4 marks septic shock'),
      L('White cell count', (4 + 18 * (s.load || 0)).toFixed(1), '×10⁹/L', '4.0–11.0', 'tietz'),
      L('Procalcitonin', (0.05 + 20 * (s.load || 0)).toFixed(2), 'ng/mL', '<0.5', 'tietz'),
      L('Blood culture', countCells(world, 'ecoli') > 0 ? 'positive — Gram-negative rods' : 'no growth', '', 'no growth', 'murray'),
      L('Mean arterial pressure', Math.round(92 - 40 * (s.load || 0)), 'mmHg', '70–100', 'guyton'),
    ],
  }),
  d('tb', 'Tuberculosis', 'Infectious', {
    agent: 'Mycobacterium tuberculosis',
    cause: 'Inhaled droplet nuclei reach the alveoli, where macrophages ingest the bacilli.',
    mechanism: 'The bacillus blocks phagosome–lysosome fusion and multiplies inside the macrophage. T cells wall the infection into a granuloma; the centre becomes caseous necrosis. In 5–10% the granuloma breaks down later and bacilli are coughed out.',
    visible: 'Acid-fast rods inside macrophages; the macrophage eventually bursts and releases them.',
    timeline: 'Latent for years; active disease develops over weeks–months. Treatment takes at least 6 months.',
    symptoms: 'Chronic cough, haemoptysis, night sweats, weight loss, fever.',
    src: 'who', onApply: (ctx, s) => { ringSpawn(ctx.world, 'macrophage', ctx.world.size / 2, ctx.world.size / 2, 260, s.hosts ?? 10); ringSpawn(ctx.world, 'mtb', ctx.world.size / 2, ctx.world.size / 2, 260, s.n ?? 14); },
    labs: ({ world }) => [
      L('Sputum smear (acid-fast)', countCells(world, 'mtb') > 5 ? 'positive' : 'negative', '', 'negative', 'who'),
      L('GeneXpert MTB/RIF', 'MTB detected, RIF resistance not detected', '', 'not detected', 'who'),
      L('Culture time to positive', 21, 'days', 'n/a', 'who', 'slow growth: doubling ≈20 h'),
      L('Tuberculin skin test', 17, 'mm induration', '<10 mm', 'cdc'),
      L('Chest X-ray', 'upper-lobe cavitation', '', 'clear', 'robbins'),
    ],
  }),
  d('cholera', 'Cholera', 'Infectious', {
    agent: 'Vibrio cholerae O1/O139',
    cause: 'Drinking water or food contaminated with the organism.',
    mechanism: 'Cholera toxin B subunits bind GM1 ganglioside; the A subunit ADP-ribosylates Gs-alpha, locking adenylate cyclase on. cAMP opens CFTR and the enterocyte pours Cl⁻, Na⁺ and water into the gut — up to 1 L per hour of rice-water stool.',
    visible: 'Comma-shaped bacteria swarming over the enterocytes, which then secrete continuously.',
    timeline: 'Incubation 12 h – 5 days; death from dehydration can follow within hours of onset.',
    symptoms: 'Painless watery diarrhoea, vomiting, cramps, sunken eyes, shock.',
    src: 'who', onApply: inoculate('vibrio', 25, 300),
    worldHook: (w, dt, s) => {
      const v = countCells(w, 'vibrio');
      if (v > 3) for (const c of w.cells) if (c.type === 'enterocyte' && c.alive) { c.flags.secreting = true; c.phase2 = Math.min(1, (c.phase2 || 0) + dt * 0.01); }
    },
    labs: () => [
      L('Stool dark-field', 'darting motile vibrios', '', 'none', 'murray'),
      L('Serum Na⁺', 128, 'mmol/L', '135–145', 'tietz'),
      L('Serum K⁺', 2.9, 'mmol/L', '3.5–5.1', 'tietz', 'lost in stool'),
      L('HCO₃⁻', 12, 'mmol/L', '22–29', 'tietz', 'metabolic acidosis'),
      L('Stool output', 850, 'mL/h', '0', 'who'),
    ],
  }),
  d('influenza', 'Influenza', 'Infectious', {
    agent: 'Influenza A virus',
    cause: 'Inhaled droplets carrying influenza A.',
    mechanism: 'Haemagglutinin binds sialic acid on airway epithelium; the virus replicates in the nucleus and buds out, with neuraminidase cutting it free. Ciliated cells are stripped away, which is why bacterial pneumonia often follows.',
    visible: 'Virions budding from infected ciliated cells, which then die and detach.',
    timeline: 'Incubation 1–4 days; fever 3–5 days; cough and fatigue 1–2 weeks.',
    symptoms: 'Abrupt fever, myalgia, headache, dry cough, sore throat.',
    src: 'cdc',
    onApply: ({ world }, s) => {
      ringSpawn(world, 'ciliated', world.size / 2, world.size / 2, 320, s.hosts ?? 25, { fixed: true });
      ringSpawn(world, 'influenza', world.size / 2, world.size / 2, 300, s.n ?? 12);
    },
    labs: ({ world }) => [
      L('Rapid influenza antigen', 'influenza A positive', '', 'negative', 'cdc'),
      L('RT-PCR Ct value', 22, 'cycles', 'not detected', 'cdc', 'lower Ct = more virus'),
      L('White cell count', 3.4, '×10⁹/L', '4.0–11.0', 'tietz', 'lymphopenia is common'),
      L('Infected cells in dish', world.cells.filter((c) => c.infections.some((f) => f.agent === 'influenza')).length, 'cells', '0', 'sim'),
    ],
  }),
  d('covid', 'COVID-19', 'Infectious', {
    agent: 'SARS-CoV-2',
    cause: 'Inhaled aerosols carrying SARS-CoV-2.',
    mechanism: 'Spike binds ACE2 and is primed by TMPRSS2. The virus destroys type II pneumocytes, which make surfactant, so alveoli collapse; in severe disease an exaggerated cytokine response and microthrombi cause diffuse alveolar damage.',
    visible: 'Type II alveolar cells infected and lysing; surfactant production stops.',
    timeline: 'Incubation 2–7 days; deterioration, when it happens, around day 7–10.',
    symptoms: 'Fever, cough, loss of smell, breathlessness, fatigue.',
    src: 'cdc',
    onApply: ({ world }, s) => {
      ringSpawn(world, 'alveolarII', world.size / 2, world.size / 2, 320, s.hosts ?? 24, { fixed: true });
      ringSpawn(world, 'sarscov2', world.size / 2, world.size / 2, 300, s.n ?? 12);
    },
    labs: () => [
      L('SARS-CoV-2 RT-PCR', 'detected', '', 'not detected', 'cdc'),
      L('D-dimer', 1850, 'ng/mL FEU', '<500', 'tietz', 'microthrombi'),
      L('Ferritin', 1100, 'ng/mL', '30–300', 'tietz', 'inflammation'),
      L('Lymphocytes', 0.6, '×10⁹/L', '1.0–4.0', 'tietz', 'lymphopenia'),
      L('SpO₂ on air', 88, '%', '95–100', 'guyton'),
    ],
  }),
  d('hivdisease', 'HIV infection / AIDS', 'Infectious', {
    agent: 'Human immunodeficiency virus type 1',
    cause: 'Sexual, blood-borne or vertical transmission of HIV-1.',
    mechanism: 'gp120 binds CD4 plus CCR5 or CXCR4. Reverse transcriptase copies the RNA genome into DNA, which integrates into the host chromosome and persists for life. CD4⁺ T cells are killed directly and by pyroptosis; below 200 cells/µL opportunistic infections appear.',
    visible: 'CD4⁺ T cells infected one by one, budding virus and dying; the CD4 count falls.',
    timeline: 'Seroconversion illness 2–4 weeks; 8–10 years of clinical latency untreated; AIDS when CD4 < 200/µL.',
    symptoms: 'Early: fever, rash, sore throat. Late: weight loss, thrush, opportunistic infection, Kaposi sarcoma.',
    src: 'robbins',
    onApply: ({ world }, s) => {
      ringSpawn(world, 'cd4', world.size / 2, world.size / 2, 380, s.hosts ?? 30);
      ringSpawn(world, 'hiv', world.size / 2, world.size / 2, 360, s.n ?? 10);
    },
    labs: ({ world }, s, t) => {
      const cd4 = countCells(world, 'cd4');
      return [
        L('HIV antibody/antigen (4th gen)', 'reactive', '', 'non-reactive', 'cdc'),
        L('HIV-1 RNA (viral load)', 86000, 'copies/mL', 'undetectable on therapy', 'cdc'),
        L('CD4⁺ count', cd4 * 20, 'cells/µL (scaled)', '500–1500', 'janeway', 'scaled from the cells in this dish'),
        L('CD4:CD8 ratio', 0.3, 'ratio', '1.0–3.0', 'janeway'),
      ];
    },
  }),
  d('malaria', 'Malaria (P. falciparum)', 'Infectious', {
    agent: 'Plasmodium falciparum',
    cause: 'Bite of an infected female Anopheles mosquito.',
    mechanism: 'Merozoites invade red cells, digest haemoglobin and store the toxic haem as hemozoin. Every 48 h the cell bursts, releasing 16–32 new merozoites — the synchronous rupture causes the fever spikes. Infected cells stick to endothelium (PfEMP1), blocking cerebral capillaries.',
    visible: 'Ring forms inside red cells, maturing to schizonts, then the cell bursts.',
    timeline: 'Incubation 7–14 days; 48-hour cycles of fever thereafter.',
    symptoms: 'Fever paroxysms, chills, headache, anaemia, jaundice; cerebral malaria is often fatal.',
    src: 'who',
    onApply: ({ world }, s) => {
      ringSpawn(world, 'rbc', world.size / 2, world.size / 2, 350, s.hosts ?? 40);
      ringSpawn(world, 'plasmodium', world.size / 2, world.size / 2, 340, s.n ?? 8);
    },
    labs: ({ world }) => {
      const rbc = world.cells.filter((c) => c.type === 'rbc' && c.alive);
      const inf = rbc.filter((c) => c.infections.length).length;
      return [
        L('Thick/thin film', inf ? 'P. falciparum ring forms seen' : 'no parasites', '', 'negative', 'who'),
        L('Parasitaemia', rbc.length ? ((inf / rbc.length) * 100).toFixed(1) : '0', '% of red cells', '0', 'sim', '>5% is severe malaria'),
        L('Haemoglobin', 8.1, 'g/dL', '13.5–17.5', 'who'),
        L('Platelets', 72, '×10⁹/L', '150–400', 'tietz', 'thrombocytopenia is typical'),
      ];
    },
  }),
  d('candidiasis', 'Candidiasis (thrush)', 'Infectious', {
    agent: 'Candida albicans',
    cause: 'Overgrowth of commensal Candida after antibiotics, steroids, diabetes or immunosuppression.',
    mechanism: 'At 37 °C with serum the yeast switches to invasive hyphae, which secrete candidalysin and push between epithelial cells. Normally neutrophils and resident bacteria hold it in check.',
    visible: 'Budding yeast turning into long hyphae that invade the epithelium.',
    timeline: 'Days; faster when neutrophils are low.',
    symptoms: 'White plaques on mucosa, soreness, burning; bloodstream infection in the immunocompromised.',
    src: 'murray', onApply: inoculate('candida', 18, 250),
    labs: () => [
      L('KOH microscopy', 'budding yeast with pseudohyphae', '', 'none', 'murray'),
      L('Germ-tube test', 'positive at 2 h', '', 'negative', 'murray'),
      L('Beta-D-glucan', 180, 'pg/mL', '<60', 'murray', 'invasive disease'),
    ],
  }),
];

export { CANCER, METABOLIC, NEURO, BLOOD_HEART, PLANT_FISH } from './diseases2.js';
import { CANCER, METABOLIC, NEURO, BLOOD_HEART, PLANT_FISH } from './diseases2.js';
export const DISEASES = [...GENETIC, ...INFECTIOUS, ...CANCER, ...METABOLIC, ...NEURO, ...BLOOD_HEART, ...PLANT_FISH];
