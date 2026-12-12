// CHEMICAL LIBRARY — expansion pack 5. Same conventions as chemicals.js … chemicals4.js:
// a chemical is a diffusing agent; effects (if any) act on cells that carry the target.
// Every entry here is one the earlier packs did not already contain — a set of classic
// pharmacology and signalling tools. Values from Alberts, Lehninger/Guyton, Kandel and PubChem.
const c = (id, name, cat, o) => ({ id, name, cat, D: 500, halfLife: Infinity, effects: [], ...o });

export const CHEMICALS5 = [
  // ---------------------------------------------------------------- second-messenger tools
  c('forskolin', 'Forskolin', 'Signalling', {
    formula: 'C22H34O7', mw: 410.5, D: 350, src: 'alberts', smiles: null,
    mechanism: 'Directly activates almost all isoforms of adenylate cyclase, so cytosolic cAMP shoots up without touching any surface receptor. Downstream protein kinase A is switched on regardless of hormone input.',
    use: 'The standard way to raise cAMP in any cell to test whether a response runs through the cAMP/PKA pathway; from the Indian coleus plant.',
    hazard: 'Low; a research reagent and supplement.',
    effects: [],
  }),
  c('ionomycin', 'Ionomycin', 'Ionophores', {
    formula: 'C41H70O9', mw: 709.0, D: 350, src: 'alberts', smiles: null,
    mechanism: 'A calcium ionophore that carries Ca²⁺ across membranes down its gradient, flooding the cytosol with calcium independently of any channel. Often paired with a phorbol ester to mimic full antigen-receptor signalling.',
    use: 'Used to clamp cytosolic calcium high — to trigger exocytosis, activate lymphocytes, or calibrate calcium indicators.',
    hazard: 'Toxic reagent.',
    effects: [],
  }),
  c('bapta', 'BAPTA-AM', 'Signalling', {
    formula: 'C34H40N2O18', mw: 764.7, D: 400, src: 'alberts', smiles: null,
    mechanism: 'A fast calcium chelator delivered as a membrane-permeant acetoxymethyl ester; esterases inside the cell trap it, where it soaks up cytosolic calcium faster than the ion can act. It silences calcium signals.',
    use: 'Loaded into cells to buffer away calcium transients and test which responses depend on a calcium rise; faster than EGTA.',
    hazard: 'Low; a research reagent.',
    effects: [],
  }),
  c('pma', 'PMA (phorbol myristate acetate)', 'Signalling', {
    formula: 'C36H56O8', mw: 616.8, D: 300, src: 'alberts', smiles: null,
    mechanism: 'A diacylglycerol mimic that binds and strongly activates protein kinase C, but unlike DAG it is not degraded, so PKC stays on for hours. Chronic activation makes it a classic tumour promoter.',
    use: 'Used to switch on PKC, to trigger the neutrophil respiratory burst, and to differentiate cultured myeloid cells; the reference tumour promoter.',
    hazard: 'A potent tumour promoter; handle with care.',
    effects: [],
  }),
  // ---------------------------------------------------------------- ion-channel probes
  c('tetraethylammonium', 'Tetraethylammonium (TEA)', 'Cytoskeleton probes', {
    formula: 'C8H20N', mw: 130.3, D: 900, src: 'hille', smiles: 'CC[N+](CC)(CC)CC',
    mechanism: 'A quaternary ammonium ion that plugs the outer mouth of many voltage-gated potassium channels, so the repolarising potassium current is blocked and the action potential is prolonged.',
    use: 'The classic potassium-channel blocker; Hodgkin and Huxley–era voltage-clamp studies used it to separate the potassium current from the sodium current.',
    hazard: 'Toxic in quantity; a research reagent.',
    effects: [{ target: 'KV', kind: 'blocker', ec50: 1e-3, n: 1, kingdoms: ['animal'] }],
  }),
  c('fourAP', '4-Aminopyridine', 'Cytoskeleton probes', {
    formula: 'C5H6N2', mw: 94.1, D: 900, src: 'hille', smiles: 'Nc1ccncc1',
    mechanism: 'Blocks fast (A-type) voltage-gated potassium channels from inside, broadening the action potential and increasing transmitter release. In demyelinated nerve this helps restore conduction.',
    use: 'A potassium-channel blocker in electrophysiology; its slow-release form (dalfampridine) improves walking in multiple sclerosis.',
    hazard: 'Narrow safety margin; overdose causes seizures.',
    effects: [{ target: 'KV', kind: 'blocker', ec50: 1e-4, n: 1, kingdoms: ['animal'] }],
  }),
  c('veratridine', 'Veratridine', 'Toxins', {
    formula: 'C36H51NO11', mw: 673.8, D: 300, src: 'hille', smiles: null,
    mechanism: 'A plant alkaloid that binds voltage-gated sodium channels and holds them open, preventing inactivation. Cells depolarise persistently and fire repetitively — the opposite of a sodium blocker.',
    use: 'Used to force sodium channels open in channel research; a tool for studying persistent sodium currents.',
    hazard: 'Toxic; the active principle of sabadilla and hellebore.',
    effects: [{ target: 'NaV', kind: 'activator', ec50: 1e-6, n: 1, kingdoms: ['animal'] }],
  }),
  // ---------------------------------------------------------------- neurotransmitter-receptor tools
  c('strychnine', 'Strychnine', 'Toxins', {
    formula: 'C21H22N2O2', mw: 334.4, D: 400, src: 'kandel', smiles: null,
    mechanism: 'A competitive antagonist of the glycine receptor, the main inhibitory receptor of the spinal cord. With inhibition removed, motor neurons fire unopposed, so the whole body goes into violent convulsions.',
    use: 'The classic tool for identifying glycine-mediated inhibition; historically a rodenticide and poison.',
    hazard: 'Highly toxic; convulsant.',
    effects: [{ target: 'GlyR', kind: 'antagonist', receptor: 'GlyR', ec50: 1e-7, n: 1, kingdoms: ['animal'] }],
  }),
  c('muscimol', 'Muscimol', 'Signalling', {
    formula: 'C4H6N2O2', mw: 114.1, D: 500, src: 'kandel', smiles: null,
    mechanism: 'A potent agonist of the GABA_A receptor; it opens the chloride channel and hyperpolarises neurons, silencing them. From the fly-agaric mushroom.',
    use: 'Injected locally to reversibly switch off a brain region in neuroscience experiments — a "chemical lesion" that wears off.',
    hazard: 'Psychoactive; the intoxicant of Amanita muscaria.',
    effects: [{ target: 'GABAA', kind: 'agonist', receptor: 'GABAA', ec50: 1e-7, n: 1, emax: 1, kingdoms: ['animal'] }],
  }),
  // ---------------------------------------------------------------- transport ionophores
  c('monensin', 'Monensin', 'Ionophores', {
    formula: 'C36H62O11', mw: 670.9, D: 350, src: 'alberts', smiles: null,
    mechanism: 'A sodium-selective carrier ionophore that exchanges Na⁺ for H⁺ across membranes; inside the cell it neutralises the acidic Golgi and endosomes, so secretion and glycosylation stall.',
    use: 'Used to block protein secretion at the Golgi and, in veterinary medicine, as a coccidiostat and growth promoter in cattle.',
    hazard: 'Cardiotoxic; dangerous to horses even at low dose.',
    effects: [],
  }),
  c('gramicidin', 'Gramicidin A', 'Ionophores', {
    formula: 'C96H135N17O16', mw: 1811.3, D: 300, src: 'alberts', smiles: null,
    mechanism: 'Two molecules span the membrane end to end to form a narrow channel that lets monovalent cations (H⁺, Na⁺, K⁺) stream through, collapsing their gradients. Unlike carrier ionophores it is a true pore.',
    use: 'A model ion channel in biophysics and the antibacterial in some topical preparations; also used to make the cell membrane permeable to small cations in patch-clamp "perforated patch" recording.',
    hazard: 'Haemolytic; topical use only.',
    effects: [{ target: 'membrane-lipid', kind: 'lyse', ec50: 1e-6, n: 1, rate: 3e-4, kingdoms: ['bacteria'] }],
  }),
  // ---------------------------------------------------------------- signalling-pathway inhibitors
  c('wortmannin', 'Wortmannin', 'Signalling', {
    formula: 'C23H24O8', mw: 428.4, D: 350, src: 'alberts', smiles: null,
    mechanism: 'An irreversible inhibitor of phosphoinositide 3-kinase (PI3K); it blocks the lipid kinase that makes PIP₃, so the PI3K/Akt survival and growth pathway shuts down, as does PI3K-dependent membrane trafficking.',
    use: 'The reference PI3K inhibitor in signalling research; a fungal metabolite.',
    hazard: 'Toxic reagent.',
    effects: [],
  }),
  c('concanavalinA', 'Concanavalin A', 'Signalling', {
    formula: 'lectin', mw: 104000, D: 40, src: 'janeway', smiles: null,
    mechanism: 'A plant lectin that binds terminal mannose and glucose sugars on glycoproteins; by cross-linking surface receptors it clusters them, and on T cells this mimics antigen and drives mitosis.',
    use: 'A polyclonal T-cell mitogen used to test lymphocyte function, and a tool for probing and purifying glycoproteins.',
    hazard: 'Toxic if injected; a laboratory reagent from jack bean.',
    effects: [{ target: 'protein', kind: 'agonist', receptor: 'TCR', ec50: 1e-7, n: 1, emax: 0.5, kingdoms: ['animal'] }],
  }),
  // ---------------------------------------------------------------- metabolic / bioenergetic tools (novel)
  c('twoDG', '2-Deoxy-D-glucose', 'Metabolic poisons', {
    formula: 'C6H12O5', mw: 164.2, D: 600, src: 'lodish', smiles: 'OC[C@H]1OC(O)C[C@@H](O)[C@@H]1O',
    mechanism: 'Taken up like glucose and phosphorylated by hexokinase to 2-DG-6-phosphate, which cannot proceed down glycolysis and accumulates, inhibiting hexokinase and phosphoglucose isomerase. Glycolysis grinds to a halt.',
    use: 'A glycolysis blocker used to probe how much a cell relies on fermentation; tumour cells with the Warburg effect are especially sensitive.',
    hazard: 'Causes a glucopenia-like state; experimental.',
    effects: [],
  }),
  c('valinomycin', 'Valinomycin', 'Ionophores', {
    formula: 'C54H90N6O18', mw: 1111.3, D: 300, src: 'alberts', smiles: null,
    mechanism: 'A cyclic depsipeptide that wraps a single K⁺ ion in its hydrophobic shell and ferries it across the membrane, dissolving the potassium gradient. The membrane potential collapses toward the K⁺ equilibrium set by the ionophore.',
    use: 'The textbook potassium ionophore; used to clamp membrane potential and to demonstrate that selective ion flux sets Vm.',
    hazard: 'Toxic to mitochondria; a reagent only.',
    effects: [],
  }),
  c('nigericin', 'Nigericin', 'Ionophores', {
    formula: 'C40H68O11', mw: 724.9, D: 350, src: 'alberts', smiles: null,
    mechanism: 'An electroneutral K⁺/H⁺ antiporter ionophore: it exchanges potassium for protons across the membrane, dissipating the pH gradient while leaving charge balanced. Often paired with valinomycin to dismantle both halves of the proton motive force.',
    use: 'Used to collapse ΔpH, to activate the NLRP3 inflammasome experimentally, and to calibrate intracellular pH probes.',
    hazard: 'Toxic reagent.',
    effects: [],
  }),
  c('aflatoxin', 'Aflatoxin B1', 'Toxins', {
    formula: 'C17H12O6', mw: 312.3, D: 300, src: 'robbins', smiles: null,
    mechanism: 'A mould metabolite from Aspergillus that cytochrome P450 converts to a reactive epoxide; the epoxide binds guanine in DNA and causes a signature mutation in the p53 tumour-suppressor gene, driving liver cancer.',
    use: 'The archetypal dietary carcinogen, from mouldy grain and nuts; its p53 R249S signature links exposure to hepatocellular carcinoma.',
    hazard: 'A potent hepatocarcinogen; strictly limited in food.',
    effects: [{ target: 'bact-DNA', kind: 'dnaDamage', ec50: 1e-7, n: 1, kingdoms: [] }],
  }),
  c('okadaicAcid', 'Okadaic acid', 'Toxins', {
    formula: 'C44H68O13', mw: 805.0, D: 300, src: 'alberts', smiles: null,
    mechanism: 'A marine toxin that potently inhibits protein phosphatases 1 and 2A, so proteins stay phosphorylated. Signalling that depends on dephosphorylation runs unchecked, which is why it is also a tumour promoter.',
    use: 'The standard phosphatase inhibitor in signalling research; the cause of diarrhetic shellfish poisoning.',
    hazard: 'Toxic; a tumour promoter and the agent of shellfish poisoning.',
    effects: [],
  }),
];
