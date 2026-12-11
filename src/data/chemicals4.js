// CHEMICAL LIBRARY — junction and signalling pack. Same conventions as chemicals.js.
// These are the reagents used to probe cell–cell junctions in real experiments.
const c = (id, name, cat, o) => ({ id, name, cat, D: 500, halfLife: Infinity, effects: [], ...o });

export const CHEMICALS4 = [
  c('carbenoxolone', 'Carbenoxolone', 'Junction reagents', {
    formula: 'C34H50O7', mw: 570.8, D: 350, src: 'kandel', smiles: null,
    mechanism: 'A glycyrrhetinic-acid derivative that closes connexin gap-junction channels (and pannexins at lower doses). Coupled cells become electrically and chemically isolated — dye injected into one stays in it.',
    use: 'The standard gap-junction blocker: 50–100 µM abolishes dye coupling and desynchronises cardiomyocytes and astrocyte calcium waves in culture. IC50 for connexins ≈30 µM.',
    hazard: 'Low acute hazard; was once used to treat ulcers, with hypokalaemia from mineralocorticoid-like effects.',
    effects: [],
  }),
  c('heptanol', '1-Heptanol', 'Junction reagents', {
    formula: 'C7H16O', mw: 116.2, D: 800, src: 'kandel', smiles: 'CCCCCCCO',
    mechanism: 'A long-chain alcohol that dissolves into the membrane around connexons and shuts them. Fully reversible on washout, which made it the classic uncoupler of heart muscle.',
    use: '1–3 mM uncouples cardiomyocytes within minutes and slows conduction; washing out restores coupling.',
    hazard: 'Irritant; flammable liquid.',
    effects: [],
  }),
  c('egta', 'EGTA', 'Junction reagents', {
    formula: 'C14H24N2O10', mw: 380.4, D: 550, src: 'sambrook', smiles: 'OC(=O)CN(CC(=O)O)CCOCCOCCN(CC(=O)O)CC(=O)O',
    mechanism: 'Chelates Ca²⁺ about 100 000 times more strongly than Mg²⁺, so it removes calcium without stripping magnesium. Cadherin junctions, tight junctions and young desmosomes fall apart: the “calcium switch”.',
    use: '2 mM EGTA opens a confluent epithelial monolayer in 10–30 minutes; adding calcium back reseals it within an hour.',
    hazard: 'Low hazard. Starves cells of calcium if left on for hours.',
    effects: [{ target: 'protein', kind: 'detach', ec50: 5e-3, kingdoms: ['animal'] }],
  }),
  c('camp', 'Cyclic AMP (extracellular, Dictyostelium)', 'Signalling', {
    formula: 'C10H12N5O6P', mw: 329.2, D: 400, halfLife: 20, src: 'alberts',
    mechanism: 'Starving Dictyostelium amoebae release cAMP in pulses about every six minutes; neighbours move up the gradient and relay the pulse, so the population streams together into a slug of 10⁵ cells.',
    use: 'Extracellular phosphodiesterase destroys it within seconds, which is what turns a release into a travelling wave rather than a fog.',
    effects: [{ target: 'cAR1', kind: 'agonist', receptor: 'cAR1', ec50: 1e-8, n: 1, emax: 1 }],
  }),
  c('morphogen', 'Morphogen (generic)', 'Signalling', {
    formula: 'protein', mw: 40000, D: 400, halfLife: 40, src: 'alberts',
    mechanism: 'A diffusible signal released from a localized source and broken down everywhere else, so it settles into an exponential concentration gradient with decay length √(D·τ) ≈ 150 µm. Cells read their position from the local concentration and switch on different genes above different thresholds — the French-flag model (Wolpert 1969).',
    use: 'Bicoid, Sonic hedgehog, BMP and Wnt pattern tissues this way. A cell here adopts fate A nearest the source, fate B at intermediate concentration, and fate C far away.',
    effects: [],
  }),
  c('fibrinogen', 'Fibrinogen', 'Junction reagents', {
    formula: 'glycoprotein', mw: 340000, D: 20, halfLife: 3 * 86400, src: 'guyton',
    mechanism: 'The soluble plasma protein that bridges activated platelets (via αIIbβ3) and, in still blood, stacks red cells into rouleaux. Thrombin cuts it into fibrin, the mesh of a clot.',
    use: 'Plasma holds 2–4 g/L (6–12 µM). Raised levels in inflammation speed the erythrocyte sedimentation rate because rouleaux settle faster than single cells.',
    effects: [{ target: 'GPIIbIIIa', kind: 'agonist', receptor: 'P2Y1', ec50: 5e-5, n: 1, emax: 0.3 }],
  }),
];
