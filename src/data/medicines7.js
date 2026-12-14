// MEDICINES — expansion pack 7. Same engine and rules as medicines.js … medicines6.js: a drug
// acts only on cells carrying its molecular target. pk: { thalf (h), Vd (L), ka (1/h), F, route }.
// Every entry here is one the earlier packs did not already contain. Doses and kinetics from
// Goodman & Gilman, the BNF, WHO and DrugBank. Learning tool, not medical advice.
const m = (id, name, cat, o) => ({ id, name, cat, med: true, D: 450, halfLife: Infinity, effects: [], ...o });

export const MEDICINES7 = [
  // ---------------------------------------------------------------- antimicrobial
  m('amoxicillin', 'Amoxicillin', 'Antimicrobial', {
    cls: 'penicillin', formula: 'C16H19N3O5S', mw: 365.4, src: 'gg',
    target: 'Penicillin-binding proteins (transpeptidases)',
    mechanism: 'A broad-spectrum aminopenicillin that blocks the transpeptidases cross-linking peptidoglycan, so the growing cell wall fails and the bacterium lyses. Better oral absorption than penicillin and first-line for many common infections.',
    dose: '500 mg orally three times daily',
    pk: { thalf: 1.3, Vd: 20, ka: 1.5, F: 0.9, route: 'oral' },
    side: 'Diarrhoea, rash (notably with glandular fever), allergy including anaphylaxis.',
    resistance: 'Widespread β-lactamase production hydrolyses it; this is why it is often combined with clavulanate, and PBP changes give resistance in pneumococci.',
    effects: [{ target: 'PBP', kind: 'inhibitor', ec50: 1e-7, n: 1, cls: 'penicillin', kingdoms: ['bacteria'] }],
  }),
  m('cefuroxime', 'Cefuroxime', 'Antimicrobial', {
    cls: 'cephalosporin', formula: 'C16H16N4O8S', mw: 424.4, src: 'gg',
    target: 'Penicillin-binding proteins (transpeptidases)',
    mechanism: 'A second-generation cephalosporin that blocks cell-wall cross-linking, with more stability to β-lactamases than the early penicillins and useful Gram-negative cover for respiratory and urinary infections.',
    dose: '500 mg orally twice daily, or 750 mg–1.5 g IV',
    pk: { thalf: 1.7, Vd: 15, ka: 1.2, F: 0.5, route: 'oral' },
    side: 'Diarrhoea, rash, C. difficile colitis, rare cross-allergy with penicillins.',
    resistance: 'Extended-spectrum and AmpC β-lactamases hydrolyse it, and porin loss lowers entry in Gram-negatives.',
    effects: [{ target: 'PBP', kind: 'inhibitor', ec50: 1.5e-7, n: 1, cls: 'cephalosporin', kingdoms: ['bacteria'] }],
  }),
  m('trimethoprim', 'Trimethoprim', 'Antimicrobial', {
    cls: 'folateInhibitor', formula: 'C14H18N4O3', mw: 290.3, src: 'gg',
    target: 'Bacterial dihydrofolate reductase (DHFR)',
    mechanism: 'Selectively blocks the bacterial enzyme that regenerates tetrahydrofolate, starving the cell of the folate it needs to make DNA bases. Human DHFR is far less sensitive, giving selective toxicity; first-line for simple urinary infections.',
    dose: '200 mg orally twice daily',
    pk: { thalf: 10, Vd: 100, ka: 1.3, F: 0.95, route: 'oral' },
    side: 'Rash, hyperkalaemia, raised creatinine, bone-marrow suppression with long use.',
    resistance: 'Common via plasmid-borne resistant DHFR genes (dfr), so local resistance rates decide whether it is still useful empirically.',
    effects: [{ target: 'DHFR', kind: 'inhibitor', ec50: 5e-8, n: 1, cls: 'folateInhibitor', kingdoms: ['bacteria'] }],
  }),
  m('valaciclovir', 'Valaciclovir', 'Antimicrobial', {
    cls: 'antiviral', formula: 'C13H20N6O4', mw: 324.3, src: 'gg',
    target: 'Herpesvirus DNA polymerase',
    mechanism: 'A prodrug of aciclovir with far better oral absorption. Viral thymidine kinase does the first activation step, so the active drug accumulates only in infected cells, where it blocks and terminates the viral DNA polymerase.',
    dose: '500 mg–1 g orally two to three times daily',
    pk: { thalf: 3, Vd: 40, ka: 1.4, F: 0.55, route: 'oral' },
    side: 'Headache, nausea, rare renal crystal nephropathy if dehydrated.',
    resistance: 'Mutations in viral thymidine kinase (losing the activation step) give resistance, mainly in the immunocompromised.',
    effects: [{ target: 'viral-DNA-pol', kind: 'inhibitor', ec50: 3e-7, n: 1, cls: 'antiviral', kingdoms: ['virus'] }],
  }),
  // ---------------------------------------------------------------- respiratory
  m('budesonide', 'Budesonide', 'Respiratory', {
    cls: 'glucocorticoid', formula: 'C25H34O6', mw: 430.5, src: 'gg',
    target: 'Glucocorticoid receptor',
    mechanism: 'An inhaled corticosteroid that enters airway cells, binds the glucocorticoid receptor and switches off inflammatory genes. Extensive first-pass metabolism means the swallowed fraction has little effect, so it acts mainly in the lung.',
    dose: '200–400 µg inhaled twice daily',
    pk: { thalf: 2.8, Vd: 300, ka: 0.9, F: 0.1, route: 'inhaled' },
    side: 'Oral thrush, hoarse voice; systemic effects only at high dose.',
    resistance: 'No microbial resistance; steroid response is blunted in smokers and in some severe, neutrophilic asthma.',
    effects: [{ target: 'GR', kind: 'agonist', receptor: 'glucocorticoid', ec50: 2e-9, n: 1, cls: 'glucocorticoid', kingdoms: ['animal'] }],
  }),
  m('tiotropium', 'Tiotropium', 'Respiratory', {
    cls: 'antimuscarinic', formula: 'C19H22NO4S2', mw: 392.5, src: 'gg',
    target: 'Muscarinic M3 receptor (airway smooth muscle)',
    mechanism: 'A long-acting muscarinic antagonist that blocks M3 receptors on airway smooth muscle, preventing the vagal cholinergic tone that keeps airways constricted. Its slow dissociation gives once-daily bronchodilation in COPD.',
    dose: '18 µg inhaled once daily',
    pk: { thalf: 25, Vd: 32, ka: 0.8, F: 0.2, route: 'inhaled' },
    side: 'Dry mouth, constipation, urinary retention, worsening of narrow-angle glaucoma.',
    resistance: 'No microbial resistance; it relieves reversible bronchospasm only and does not slow the underlying COPD decline.',
    effects: [{ target: 'CHRM3', kind: 'antagonist', receptor: 'M3', ec50: 1e-9, n: 1, cls: 'antimuscarinic', kingdoms: ['animal'] }],
  }),
  // ---------------------------------------------------------------- endocrine
  m('canagliflozin', 'Canagliflozin', 'Endocrine', {
    cls: 'sglt2Inhibitor', formula: 'C24H25FO5S', mw: 444.5, src: 'gg',
    target: 'Sodium–glucose cotransporter 2 (SGLT2)',
    mechanism: 'Blocks SGLT2 in the proximal kidney tubule, so glucose that would be reabsorbed is lost in the urine instead. It lowers blood glucose insulin-independently and also protects the heart and kidneys.',
    dose: '100–300 mg orally once daily',
    pk: { thalf: 11, Vd: 120, ka: 1.0, F: 0.65, route: 'oral' },
    side: 'Genital thrush, urinary infection, volume depletion, rare euglycaemic ketoacidosis.',
    resistance: 'No microbial resistance; glucose lowering weakens as kidney function falls, since less glucose is filtered.',
    effects: [{ target: 'SGLT2', kind: 'inhibitor', ec50: 4e-9, n: 1, cls: 'sglt2Inhibitor', kingdoms: ['animal'] }],
  }),
  // ---------------------------------------------------------------- neurological / psychiatric
  m('amitriptyline', 'Amitriptyline', 'Neurological', {
    cls: 'tricyclic', formula: 'C20H23N', mw: 277.4, src: 'gg',
    target: 'Serotonin and noradrenaline transporters',
    mechanism: 'A tricyclic that blocks reuptake of both serotonin and noradrenaline, and also several receptors. At low doses it treats neuropathic pain and migraine prevention; at higher antidepressant doses its receptor blockade causes many side effects.',
    dose: '10–75 mg orally at night',
    pk: { thalf: 20, Vd: 1000, ka: 0.9, F: 0.5, route: 'oral' },
    side: 'Dry mouth, drowsiness, constipation, urinary retention; dangerous in overdose (cardiac arrhythmia).',
    resistance: 'No microbial resistance; benefit in pain builds over weeks and dosing is limited by its anticholinergic and cardiac effects.',
    effects: [{ target: 'SERT', kind: 'inhibitor', ec50: 3e-8, n: 1, cls: 'tricyclic', kingdoms: ['animal'] }],
  }),
  m('risperidone', 'Risperidone', 'Neurological', {
    cls: 'antipsychotic', formula: 'C23H27FN4O2', mw: 410.5, src: 'gg',
    target: 'Dopamine D2 and serotonin 5-HT2A receptors',
    mechanism: 'An atypical antipsychotic that blocks D2 receptors (easing psychotic symptoms) together with 5-HT2A receptors, which lessens the movement side effects seen with older drugs that block D2 alone.',
    dose: '2–6 mg orally daily',
    pk: { thalf: 20, Vd: 80, ka: 1.0, F: 0.7, route: 'oral' },
    side: 'Weight gain, raised prolactin, sedation, movement disorders at higher doses.',
    resistance: 'No microbial resistance; symptom control is partial and relapse is common if the drug is stopped.',
    effects: [{ target: 'DRD2', kind: 'antagonist', receptor: 'D2', ec50: 2e-9, n: 1, cls: 'antipsychotic', kingdoms: ['animal'] }],
  }),
  m('pramipexole', 'Pramipexole', 'Neurological', {
    cls: 'dopamineAgonist', formula: 'C10H17N3S', mw: 211.3, src: 'gg',
    target: 'Dopamine D2/D3 receptors',
    mechanism: 'A direct dopamine-receptor agonist that stimulates D2/D3 receptors in the striatum, standing in for the dopamine lost in Parkinson\'s disease without needing the surviving neurons to make it. Also used in restless-legs syndrome.',
    dose: '0.25–1 mg orally three times daily',
    pk: { thalf: 9, Vd: 500, ka: 1.0, F: 0.9, route: 'oral' },
    side: 'Nausea, sleepiness, hallucinations, and impulse-control disorders such as gambling.',
    resistance: 'No microbial resistance; as the disease advances the symptom window narrows and dyskinesias emerge.',
    effects: [{ target: 'DRD3', kind: 'agonist', receptor: 'D3', ec50: 1e-9, n: 1, cls: 'dopamineAgonist', kingdoms: ['animal'] }],
  }),
  // ---------------------------------------------------------------- immunology / biologics
  m('omalizumab', 'Omalizumab', 'Immunology', {
    cls: 'monoclonalAntibody', formula: 'protein', mw: 149000, src: 'gg',
    target: 'Free immunoglobulin E (IgE)',
    mechanism: 'A monoclonal antibody that binds free IgE and stops it docking onto mast cells and basophils, so an allergen can no longer trigger their degranulation. Used in severe allergic asthma and chronic hives.',
    dose: '150–375 mg subcutaneously every 2–4 weeks',
    pk: { thalf: 624, Vd: 7, ka: 0.02, F: 0.6, route: 'SC' },
    side: 'Injection-site reactions, rare anaphylaxis, headache.',
    resistance: 'No microbial resistance; it works only in IgE-driven disease and benefit is dosed by body weight and IgE level.',
    effects: [{ target: 'IgE', kind: 'antagonist', ec50: 5e-9, n: 1, cls: 'monoclonalAntibody', kingdoms: ['animal'] }],
  }),
  // ---------------------------------------------------------------- ophthalmic
  m('latanoprost', 'Latanoprost', 'General', {
    cls: 'prostaglandinAnalogue', formula: 'C26H40O5', mw: 432.6, src: 'gg',
    target: 'Prostaglandin F receptor (FP)',
    mechanism: 'A prostaglandin analogue eye drop that activates FP receptors to open the uveoscleral outflow pathway, draining more aqueous humour and lowering intra-ocular pressure. First-line for open-angle glaucoma.',
    dose: 'One drop (50 µg/mL) in the eye once at night',
    pk: { thalf: 0.3, Vd: 0.2, ka: 0, F: 1, route: 'topical' },
    side: 'Darkening and lengthening of eyelashes, iris browning, eye redness.',
    resistance: 'No microbial resistance; some eyes respond poorly, needing an added agent to reach target pressure.',
    effects: [{ target: 'PTGFR', kind: 'agonist', receptor: 'FP', ec50: 2e-9, n: 1, cls: 'prostaglandinAnalogue', kingdoms: ['animal'] }],
  }),
];
