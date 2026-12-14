// CHEMICAL LIBRARY — expansion pack 6. Same conventions as chemicals.js … chemicals5.js:
// a chemical is a diffusing agent; effects (if any) act on cells that carry the target.
// A further set of classic cell-biology and pharmacology tools the earlier packs lacked.
// Values from Alberts, Lehninger/Guyton, Kandel and PubChem.
const c = (id, name, cat, o) => ({ id, name, cat, D: 500, halfLife: Infinity, effects: [], ...o });

export const CHEMICALS6 = [
  // ---------------------------------------------------------------- cytoskeleton
  c('jasplakinolide', 'Jasplakinolide', 'Cytoskeleton', {
    formula: 'C36H45BrN4O6', mw: 709.7, D: 300, src: 'alberts', smiles: null,
    mechanism: 'Binds and stabilises filamentous actin, driving polymerisation and freezing the actin network so it can no longer turn over. The mirror image of the cytochalasins, which cap and break filaments.',
    use: 'Used to lock actin in place and test which processes need dynamic filament turnover; from a marine sponge.',
    hazard: 'Toxic research reagent.',
    effects: [],
  }),
  c('vinblastine', 'Vinblastine', 'Cytoskeleton', {
    formula: 'C46H58N4O9', mw: 811.0, D: 300, src: 'alberts', smiles: null,
    mechanism: 'Binds tubulin at the vinca site and blocks microtubule assembly, so the mitotic spindle cannot form and dividing cells arrest in metaphase. A vinca alkaloid, used both as a tool and as a cancer drug.',
    use: 'Added to depolymerise microtubules and halt mitosis; from the Madagascar periwinkle.',
    hazard: 'Cytotoxic; a chemotherapy agent.',
    effects: [],
  }),
  // ---------------------------------------------------------------- proteostasis
  c('epoxomicin', 'Epoxomicin', 'Proteostasis', {
    formula: 'C28H50N4O7', mw: 554.7, D: 350, src: 'alberts', smiles: null,
    mechanism: 'Irreversibly and selectively inhibits the chymotrypsin-like site of the proteasome by forming a ring with its catalytic threonine, so ubiquitin-tagged proteins pile up undigested. More specific than MG132.',
    use: 'The reference tool for shutting down the proteasome to study protein turnover and ER stress; the parent of the drug carfilzomib.',
    hazard: 'Toxic research reagent.',
    effects: [],
  }),
  // ---------------------------------------------------------------- signalling kinases
  c('torin1', 'Torin 1', 'Signalling', {
    formula: 'C35H28N6O2', mw: 564.6, D: 300, src: 'alberts', smiles: null,
    mechanism: 'A potent ATP-competitive inhibitor of the mTOR kinase that blocks both mTORC1 and mTORC2, unlike rapamycin which only partly inhibits mTORC1. It shuts down growth signalling and strongly induces autophagy.',
    use: 'Used to block mTOR completely and trigger autophagy when testing nutrient and growth signalling.',
    hazard: 'Research reagent.',
    effects: [],
  }),
  c('ly294002', 'LY294002', 'Signalling', {
    formula: 'C19H17NO3', mw: 307.3, D: 350, src: 'alberts', smiles: null,
    mechanism: 'A reversible, ATP-competitive inhibitor of PI3-kinase, cutting production of the PIP3 lipid messenger and so switching off the AKT survival and growth pathway. The classic PI3K tool, complementing the irreversible wortmannin.',
    use: 'Added to block PI3K/AKT signalling and probe cell survival, growth and insulin responses.',
    hazard: 'Research reagent.',
    effects: [],
  }),
  c('h89', 'H-89', 'Signalling', {
    formula: 'C20H20BrN3O2S', mw: 462.4, D: 350, src: 'alberts', smiles: null,
    mechanism: 'An ATP-competitive inhibitor of protein kinase A (PKA), blocking the main effector of cAMP so the cell cannot translate a rise in cAMP into phosphorylation. Often used opposite forskolin, which raises cAMP.',
    use: 'Used to test which responses to cAMP run through PKA rather than other cAMP effectors.',
    hazard: 'Research reagent.',
    effects: [],
  }),
  c('go6983', 'Gö 6983', 'Signalling', {
    formula: 'C26H24N4O3', mw: 440.5, D: 350, src: 'alberts', smiles: null,
    mechanism: 'A broad-spectrum inhibitor of protein kinase C that competes at the ATP site across several PKC isoforms, blunting the arm of signalling that phorbol esters and diacylglycerol switch on.',
    use: 'Added to shut down PKC when dissecting the diacylglycerol/PKC branch of receptor signalling.',
    hazard: 'Research reagent.',
    effects: [],
  }),
  // ---------------------------------------------------------------- phosphatases
  c('calyculinA', 'Calyculin A', 'Signalling', {
    formula: 'C50H81N4O15P', mw: 1009.2, D: 300, src: 'alberts', smiles: null,
    mechanism: 'A potent inhibitor of protein phosphatases 1 and 2A, so phosphate groups the cell adds are no longer removed and phosphorylation runs away. It causes rapid hyper-phosphorylation and cytoskeletal collapse.',
    use: 'Used to preserve phosphorylation states and probe the balance between kinases and phosphatases; from a marine sponge.',
    hazard: 'Highly toxic; a tumour promoter.',
    effects: [],
  }),
  // ---------------------------------------------------------------- metabolism
  c('sodiumAzide', 'Sodium azide', 'Metabolism', {
    formula: 'NaN3', mw: 65.0, D: 900, src: 'guyton', smiles: '[Na+].[N-]=[N+]=[N-]',
    mechanism: 'Blocks cytochrome c oxidase (complex IV) of the electron transport chain, just like cyanide, so oxidative phosphorylation stops and the cell falls back on glycolysis. It also inhibits catalase.',
    use: 'A standard mitochondrial poison for metabolic experiments and, at low levels, a preservative; extremely hazardous.',
    hazard: 'Acutely toxic and explosive with heavy metals.',
    effects: [],
  }),
  // ---------------------------------------------------------------- ion channels
  c('apamin', 'Apamin', 'Channels', {
    formula: 'C79H131N31O24S4', mw: 2027.3, D: 200, src: 'kandel', smiles: null,
    mechanism: 'A small peptide from bee venom that selectively blocks small-conductance calcium-activated potassium (SK) channels, abolishing the slow after-hyperpolarisation that normally limits repetitive firing.',
    use: 'Used to identify SK-channel currents and study how neurons set their firing rate; the smallest neurotoxic peptide known.',
    hazard: 'Neurotoxic peptide.',
    effects: [],
  }),
  // ---------------------------------------------------------------- developmental signalling
  c('cyclopamine', 'Cyclopamine', 'Signalling', {
    formula: 'C27H41NO2', mw: 411.6, D: 300, src: 'alberts', smiles: null,
    mechanism: 'Binds Smoothened and blocks the Hedgehog signalling pathway, which patterns the embryo and keeps some stem-cell niches going. Over-active Hedgehog drives several cancers.',
    use: 'Used to switch off Hedgehog signalling in development and cancer studies; the natural product behind the drug vismodegib.',
    hazard: 'Teratogen — it causes one-eyed (cyclopic) lambs, which gave it its name.',
    effects: [],
  }),
  c('retinoicAcid', 'Retinoic acid', 'Signalling', {
    formula: 'C20H28O2', mw: 300.4, D: 300, src: 'alberts', smiles: null,
    mechanism: 'The active form of vitamin A; it enters the nucleus and binds retinoic-acid receptors that switch on patterning and differentiation genes. A morphogen that sets position along the body axis in the embryo.',
    use: 'Used to drive stem and progenitor cells to differentiate; as a drug it matures leukaemic promyelocytes and treats acne.',
    hazard: 'Potent teratogen; avoid in pregnancy.',
    effects: [],
  }),
];
