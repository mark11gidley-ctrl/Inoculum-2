// CHEMICALS, PART 3 — metabolites, buffers, dyes, stains, solvents, detergents, reagents
// and the hazardous agents the simulation represents by mechanism only.
// Sources: Alberts, Guyton & Hall, Goodman & Gilman, Tietz, BioNumbers, PubChem,
// Taiz & Zeiger, Sambrook (Molecular Cloning), CLSI, WHO.
const c = (id, name, cat, o) => ({ id, name, cat, D: 500, halfLife: Infinity, effects: [], ...o });

export const CHEMICALS3 = [
  // ---------------------------------------------------------------- central metabolites
  c('succinate', 'Succinate', 'Metabolites', {
    formula: 'C4H6O4', mw: 118.1, D: 700, src: 'alberts',
    use: 'Feeds electrons straight into complex II, bypassing the first complex entirely. Used in isolated mitochondria to test respiration downstream of a rotenone block, and it accumulates in inflamed tissue as a signal in its own right.',
    effects: [{ target: 'mitochondrial-complex-II', kind: 'substrate', ec50: 2e-4, n: 1, emax: 1 }],
  }),
  c('alphaKetoglutarate', 'α-Ketoglutarate', 'Metabolites', {
    formula: 'C5H6O5', mw: 146.1, D: 700, src: 'alberts',
    use: 'A Krebs intermediate that is also the co-substrate of the enzymes that erase DNA and histone methylation, and of the oxygen sensors that control HIF. The cycle therefore reports on the epigenome as well as on fuel.',
    effects: [{ target: 'TET2', kind: 'substrate', ec50: 1e-4, n: 1, emax: 1 }],
  }),
  c('acetylCoA', 'Acetyl-CoA', 'Metabolites', {
    formula: 'C23H38N7O17P3S', mw: 809.6, D: 300, src: 'alberts',
    use: 'Every fuel converges on this molecule, and it is also the acetyl donor for histone acetylation. When it is plentiful the genome is more open; when it is scarce, less so.',
    effects: [{ target: 'histone-acetyltransferase', kind: 'substrate', ec50: 1e-5, n: 1, emax: 1 }],
  }),
  c('nadh', 'NADH', 'Metabolites', {
    formula: 'C21H29N7O14P2', mw: 665.4, D: 300, src: 'alberts',
    use: 'The main electron carrier out of glycolysis and the Krebs cycle. It is naturally fluorescent, so the NADH/NAD⁺ ratio can be read in a living cell without any dye at all.',
    effects: [{ target: 'mitochondrial-complex-I', kind: 'substrate', ec50: 1e-5, n: 1, emax: 1 }],
  }),
  c('nad', 'NAD⁺', 'Metabolites', {
    formula: 'C21H27N7O14P2', mw: 663.4, D: 300, src: 'alberts',
    use: 'The oxidised partner of NADH, and the substrate consumed by sirtuins and by PARP during DNA repair. Its decline with age is why nicotinamide riboside supplements are studied.',
    effects: [{ target: 'SIRT1', kind: 'substrate', ec50: 2e-4, n: 1, emax: 1 }],
  }),
  c('atpChem', 'ATP (extracellular)', 'Signalling', {
    formula: 'C10H16N5O13P3', mw: 507.2, D: 350, halfLife: 60, src: 'robbins',
    use: 'Inside the cell it is energy; outside it is an alarm, because only damaged cells leak it. It opens P2X7 channels on immune cells and triggers the inflammasome, and ectonucleotidases clear it within a minute.',
    effects: [{ target: 'P2X7', kind: 'agonist', receptor: 'P2X7', ec50: 1e-4, n: 1.5, emax: 1 }],
  }),
  c('camp', 'Cyclic AMP', 'Signalling', {
    formula: 'C10H12N5O6P', mw: 329.2, D: 400, halfLife: 30, src: 'alberts',
    use: 'The first second messenger ever identified. Added to cells as a membrane-permeable analogue, it mimics almost any hormone that works through a Gs-coupled receptor.',
    effects: [{ target: 'PKA', kind: 'agonist', ec50: 1e-6, n: 1.5, emax: 1 }],
  }),
  c('dag', 'Diacylglycerol', 'Signalling', {
    formula: 'C39H72O5', mw: 621, D: 50, halfLife: 120, src: 'alberts',
    use: 'Stays in the membrane after PIP₂ is cut and recruits protein kinase C to it. Phorbol esters mimic it and do not break down, which is why they are such powerful tumour promoters.',
    effects: [{ target: 'PKC', kind: 'agonist', ec50: 1e-6, n: 1.5, emax: 1 }],
  }),
  c('ip3', 'Inositol trisphosphate', 'Signalling', {
    formula: 'C6H15O15P3', mw: 420.1, D: 280, halfLife: 20, src: 'alberts',
    use: 'The soluble half of the PIP₂ split. It diffuses to the ER and opens calcium channels there, which is how a surface receptor raises calcium throughout the cell within a second.',
    effects: [{ target: 'IP3-receptor', kind: 'agonist', ec50: 2e-7, n: 2, emax: 1 }],
  }),
  c('ceramide', 'Ceramide', 'Signalling', {
    formula: 'C34H67NO3', mw: 537.9, D: 20, src: 'alberts',
    use: 'A lipid that doubles as a death signal: it clusters in the membrane, pulls receptors together and pushes the cell towards apoptosis. It also makes up much of the skin barrier.',
    effects: [{ target: 'caspase', kind: 'agonist', ec50: 5e-6, n: 1.5, emax: 0.8 }],
  }),
  c('prostaglandinE2', 'Prostaglandin E₂', 'Signalling', {
    formula: 'C20H32O5', mw: 352.5, D: 350, halfLife: 60, src: 'gg',
    use: 'Made on demand from arachidonic acid by COX enzymes, and gone within a minute. It causes fever, pain sensitisation and vasodilation — and protects the stomach lining, which is why blocking it causes ulcers.',
    effects: [{ target: 'EP2', kind: 'agonist', receptor: 'EP2', ec50: 2e-9, n: 1, emax: 1 }],
  }),
  c('leukotrieneB4', 'Leukotriene B₄', 'Signalling', {
    formula: 'C20H32O4', mw: 336.5, D: 350, halfLife: 300, src: 'janeway',
    use: 'The strongest neutrophil attractant the body makes, built from arachidonic acid by 5-lipoxygenase. Montelukast blocks a related cysteinyl leukotriene, not this one.',
    effects: [{ target: 'BLT1', kind: 'agonist', receptor: 'BLT1', ec50: 1e-9, n: 1, emax: 1 }],
  }),
  c('nitricOxide', 'Nitric oxide', 'Signalling', {
    formula: 'NO', mw: 30.01, D: 3300, halfLife: 2, src: 'guyton',
    use: 'A gas that works as a signal: it diffuses straight through membranes, lasts seconds, and relaxes blood vessels by raising cyclic GMP. Nitroglycerine has worked for angina since 1879 by releasing it.',
    effects: [{ target: 'guanylate-cyclase', kind: 'agonist', ec50: 1e-8, n: 1, emax: 1 }],
  }),
  c('hydrogenSulfide', 'Hydrogen sulfide', 'Signalling', {
    formula: 'H2S', mw: 34.08, D: 1700, halfLife: 30, src: 'guyton',
    use: 'Poisonous at high concentration and a signalling molecule at low: it relaxes vessels and modifies protein cysteines. Gut bacteria make it constantly, and the colon lining oxidises it as fast as it arrives.',
    hazard: 'Toxic gas at high concentration; it inhibits cytochrome c oxidase. Represented by mechanism of action only and handled in sealed systems with gas detection in real laboratories.',
    effects: [{ target: 'mitochondrial-complex-IV', kind: 'inhibitor', ec50: 1e-4, n: 1.5, emax: 1 }],
  }),
  c('carbonMonoxide', 'Carbon monoxide', 'Signalling', {
    formula: 'CO', mw: 28.01, D: 2000, src: 'guyton',
    use: 'Made in small amounts whenever haem is broken down, where it acts as a weak vasodilator. At higher levels it binds haemoglobin 230 times more tightly than oxygen does.',
    hazard: 'Toxic gas. Represented by mechanism — haemoglobin and cytochrome binding — only.',
    effects: [{ target: 'hemoglobin', kind: 'inhibitor', ec50: 5e-7, n: 1, emax: 1 }],
  }),
  c('betaHydroxybutyrate', 'β-Hydroxybutyrate', 'Metabolites', {
    formula: 'C4H8O3', mw: 104.1, D: 800, acid: { pKa: 4.4, n: 1 }, src: 'tietz',
    use: 'The main ketone body. The brain runs on it during fasting, and it also inhibits histone deacetylases, so a fast changes gene expression as well as fuel.',
    effects: [{ target: 'HDAC', kind: 'inhibitor', ec50: 2e-3, n: 1, emax: 0.6 }],
  }),
  c('urea', 'Urea', 'Metabolites', {
    formula: 'CH4N2O', mw: 60.06, D: 1380, osmI: 1, src: 'tietz',
    use: 'How mammals excrete nitrogen, and a permeant osmolyte: it crosses membranes freely, so it raises osmolality without drawing water for long. At molar concentrations it unfolds proteins, which is how it is used in the laboratory.',
    effects: [{ target: 'protein', kind: 'denature', ec50: 4, n: 2, emax: 1 }],
  }),
  c('creatinine', 'Creatinine', 'Metabolites', {
    formula: 'C4H7N3O', mw: 113.1, D: 900, src: 'tietz',
    use: 'A waste product made at a steady rate by muscle and filtered by the kidney, which is exactly why its blood level is used to estimate kidney function.',
    effects: [],
  }),
  c('bilirubin', 'Bilirubin', 'Metabolites', {
    formula: 'C33H36N4O6', mw: 584.7, D: 200, src: 'tietz',
    use: 'What haem becomes after a red cell is broken down. It is yellow, which is why jaundice is visible, and in newborns it can cross into the brain — the reason for blue-light phototherapy.',
    effects: [{ target: 'membrane-lipid', kind: 'disrupt', ec50: 3e-4, n: 2, emax: 0.5 }],
  }),
  c('cholesterolChem', 'Cholesterol', 'Lipids', {
    formula: 'C27H46O', mw: 386.7, D: 30, src: 'alberts',
    use: 'Fills the gaps between phospholipid tails, making a membrane both stiffer and less leaky. It is also the starting material for every steroid hormone, bile acid and vitamin D.',
    effects: [{ target: 'membrane-lipid', kind: 'stabilise', ec50: 1e-5, n: 1, emax: 1 }],
  }),
  c('arachidonicAcid', 'Arachidonic acid', 'Lipids', {
    formula: 'C20H32O2', mw: 304.5, D: 300, src: 'gg',
    use: 'Sits in membrane phospholipids until phospholipase A₂ cuts it free, after which it becomes prostaglandins, leukotrienes or endocannabinoids depending on which enzyme reaches it first.',
    effects: [{ target: 'COX1', kind: 'substrate', ec50: 1e-5, n: 1, emax: 1 }],
  }),
  c('palmitate', 'Palmitate', 'Lipids', {
    formula: 'C16H32O2', mw: 256.4, D: 300, src: 'alberts',
    use: 'The commonest saturated fatty acid. Burned for energy, it yields over twice as much ATP per gram as glucose; in excess it stresses the ER and causes insulin resistance in culture.',
    effects: [{ target: 'TLR4', kind: 'agonist', receptor: 'TLR4', ec50: 2e-4, n: 1.5, emax: 0.5 }],
  }),
  c('oleate', 'Oleate', 'Lipids', {
    formula: 'C18H34O2', mw: 282.5, D: 300, src: 'alberts',
    use: 'A monounsaturated fatty acid that cells store harmlessly as triglyceride, and which protects against the damage palmitate causes. Olive oil is mostly this.',
    effects: [{ target: 'PPARγ', kind: 'agonist', ec50: 5e-5, n: 1, emax: 0.6 }],
  }),

  // ---------------------------------------------------------------- buffers and salts
  c('pbsChem', 'Phosphate buffer', 'Buffers', {
    formula: 'Na2HPO4/NaH2PO4', mw: 141.96, D: 750, buffer: { pKa: 7.2, cap: 1.2 }, osmI: 2, src: 'sambrook',
    use: 'Buffers almost exactly at physiological pH and is what phosphate-buffered saline is built from. It precipitates with calcium and magnesium, so it is left out of media that need them.',
    effects: [],
  }),
  c('bicarbonateChem', 'Sodium bicarbonate', 'Buffers', {
    formula: 'NaHCO3', mw: 84.01, D: 1180, buffer: { pKa: 6.1, cap: 1.5 }, osmI: 2, src: 'guyton',
    use: 'The body\'s main buffer, and the one in culture medium. It only works because the lungs can blow off the carbon dioxide, which is what makes an open system buffer far better than its pKa suggests.',
    effects: [],
  }),
  c('ammoniumChloride', 'Ammonium chloride', 'Ions & salts', {
    formula: 'NH4Cl', mw: 53.49, D: 1900, osmI: 2, acid: { pKa: 9.25, n: 1 }, src: 'sambrook',
    use: 'Used to neutralise acidic organelles: the uncharged ammonia slips in and mops up protons. That makes it a quick way to test whether something depends on lysosomal pH.',
    effects: [{ target: 'lysosome', kind: 'alkalinise', ec50: 5e-3, n: 1, emax: 1 }],
  }),
  c('magnesiumChloride', 'Magnesium chloride', 'Ions & salts', {
    formula: 'MgCl2', mw: 95.21, D: 1250, osmI: 3, ions: { mg: 1 }, src: 'tietz',
    use: 'Every polymerase and most kinases need magnesium, which is why its concentration is the first thing to adjust when a PCR fails. In the body it also blocks NMDA channels at rest.',
    effects: [{ target: 'DNA-polymerase', kind: 'cofactor', ec50: 1e-3, n: 1, emax: 1 }],
  }),
  c('egta', 'EGTA', 'Chelators', {
    formula: 'C14H24N2O10', mw: 380.4, D: 450, osmI: 1, src: 'sambrook',
    use: 'Binds calcium about 100,000 times more tightly than magnesium, so it can strip calcium out of a solution while leaving magnesium-dependent enzymes working. EDTA cannot make that distinction.',
    effects: [{ target: 'calcium', kind: 'chelate', ec50: 1e-4, n: 1, emax: 1 }],
  }),
  c('deferoxamine', 'Deferoxamine', 'Chelators', {
    formula: 'C25H48N6O8', mw: 560.7, D: 350, src: 'gg',
    use: 'A siderophore from a bacterium, used as a drug to strip iron out of people who are overloaded by repeated transfusion. In culture it starves cells of iron and switches on the hypoxia response.',
    effects: [{ target: 'iron', kind: 'chelate', ec50: 1e-5, n: 1, emax: 1 }, { target: 'HIF1A', kind: 'agonist', ec50: 1e-5, n: 1, emax: 0.8 }],
  }),

  // ---------------------------------------------------------------- dyes and stains
  c('trypanBlue', 'Trypan blue', 'Dyes & stains', {
    formula: 'C34H24N6Na4O14S4', mw: 872.9, D: 300, src: 'sambrook',
    use: 'Cannot cross an intact membrane, so it stains only cells that are already dead. The oldest and still the commonest way to count how many cells in a flask are alive.',
    effects: [],
  }),
  c('propidiumIodide', 'Propidium iodide', 'Dyes & stains', {
    formula: 'C27H34I2N4', mw: 668.4, D: 350, src: 'sambrook',
    use: 'Fluoresces red once it reaches DNA, and like trypan blue it is shut out of living cells. Paired with a green viability dye it separates live, dying and dead cells by flow cytometry.',
    effects: [{ target: 'DNA', kind: 'intercalate', ec50: 1e-6, n: 1, emax: 0.3 }],
  }),
  c('calceinAM', 'Calcein-AM', 'Dyes & stains', {
    formula: 'C46H46N2O23', mw: 994.9, D: 300, src: 'sambrook',
    use: 'Invisible until an intracellular esterase cuts it, which only happens inside a living cell with working enzymes. It then becomes trapped and brightly green.',
    effects: [],
  }),
  c('fluo4', 'Fluo-4 calcium indicator', 'Dyes & stains', {
    formula: 'C36H30F2N2O13', mw: 736.6, D: 300, src: 'sambrook',
    use: 'Brightens up to a hundredfold when calcium binds, which is how calcium waves and action potentials are filmed in living cells.',
    effects: [{ target: 'calcium', kind: 'chelate', ec50: 3.5e-7, n: 1, emax: 0.1 }],
  }),
  c('crystalViolet', 'Crystal violet', 'Dyes & stains', {
    formula: 'C25H30ClN3', mw: 408, D: 350, src: 'murray',
    use: 'The first stain in the Gram procedure, and separately a way to count surviving adherent cells: stain the plate, dissolve the dye and read the absorbance.',
    effects: [{ target: 'peptidoglycan', kind: 'bind', ec50: 1e-5, n: 1, emax: 0.2 }],
  }),
  c('safranin', 'Safranin', 'Dyes & stains', {
    formula: 'C20H19ClN4', mw: 350.8, D: 400, src: 'murray',
    use: 'The counterstain of the Gram stain: it colours the cells that lost the crystal violet pink, which is what makes Gram-negative bacteria visible.',
    effects: [],
  }),
  c('methyleneBlue', 'Methylene blue', 'Dyes & stains', {
    formula: 'C16H18ClN3S', mw: 319.9, D: 400, src: 'gg',
    use: 'A stain, and also a drug: it accepts electrons from NADPH and hands them to methaemoglobin, which is the standard treatment for methaemoglobinaemia.',
    effects: [{ target: 'hemoglobin', kind: 'reduce', ec50: 1e-5, n: 1, emax: 1 }],
  }),
  c('eosinChem', 'Eosin Y', 'Dyes & stains', {
    formula: 'C20H6Br4Na2O5', mw: 691.9, D: 350, src: 'robbins',
    use: 'The pink half of the haematoxylin and eosin stain on which almost all of histopathology rests: it binds protein, so cytoplasm turns pink while nuclei stay blue.',
    effects: [],
  }),
  c('haematoxylin', 'Haematoxylin', 'Dyes & stains', {
    formula: 'C16H14O6', mw: 302.3, D: 350, src: 'robbins',
    use: 'Extracted from logwood and used since the 1860s. With a metal mordant it binds nucleic acid and stains nuclei blue-purple — the other half of every H&E slide.',
    effects: [],
  }),
  c('gfpChem', 'Green fluorescent protein', 'Reagents', {
    formula: 'protein', mw: 26900, D: 87, src: 'alberts',
    use: 'A jellyfish protein that folds its own fluorophore without any added cofactor, which is why fusing it to a gene makes that gene visible in a living animal.',
    effects: [],
  }),

  // ---------------------------------------------------------------- solvents and detergents
  c('ethanolChem', 'Ethanol', 'Solvents', {
    formula: 'C2H6O', mw: 46.07, D: 1240, osmI: 1, src: 'gg',
    use: 'A solvent, a disinfectant at 70%, and a drug: it potentiates GABA-A receptors and blocks NMDA. Pure ethanol disinfects worse than 70%, because it fixes the cell before it can get inside.',
    effects: [{ target: 'GABA-A', kind: 'positiveModulator', receptor: 'GABA-A', ec50: 2e-2, n: 1, emax: 0.6 }, { target: 'protein', kind: 'denature', ec50: 7, n: 3, emax: 1 }],
  }),
  c('methanolChem', 'Methanol', 'Solvents', {
    formula: 'CH4O', mw: 32.04, D: 1500, osmI: 1, src: 'gg',
    use: 'Used cold to fix cells to a slide. As a poison it is dangerous not in itself but through the formate its own liver enzymes make, which is why the treatment is to give ethanol or fomepizole.',
    hazard: 'Toxic by ingestion. Represented by mechanism — alcohol dehydrogenase conversion to formate, then complex IV inhibition and optic nerve damage — only.',
    effects: [{ target: 'protein', kind: 'denature', ec50: 6, n: 3, emax: 1 }, { target: 'alcohol-dehydrogenase', kind: 'substrate', ec50: 1e-2, n: 1, emax: 1 }],
  }),
  c('tritonX100', 'Triton X-100', 'Detergents', {
    formula: 'C14H22O(C2H4O)n', mw: 625, D: 300, src: 'sambrook',
    use: 'A non-ionic detergent that opens membranes without destroying most protein structure, which is what makes it the standard permeabilising agent before antibody staining.',
    effects: [{ target: 'membrane-lipid', kind: 'permeabilise', ec50: 2e-4, n: 2, emax: 1 }],
  }),
  c('sds', 'Sodium dodecyl sulfate', 'Detergents', {
    formula: 'C12H25NaO4S', mw: 288.4, D: 350, osmI: 2, src: 'sambrook',
    use: 'Strips every membrane and unfolds every protein, giving each a uniform charge-to-mass ratio — which is exactly why SDS-PAGE separates proteins by size alone.',
    effects: [{ target: 'membrane-lipid', kind: 'lyse', ec50: 5e-5, n: 2, emax: 1 }, { target: 'protein', kind: 'denature', ec50: 1e-4, n: 2, emax: 1 }],
  }),
  c('saponin', 'Saponin', 'Detergents', {
    formula: 'C58H94O27', mw: 1223, D: 200, src: 'sambrook',
    use: 'A plant glycoside that punches holes specifically where cholesterol is, so it opens the plasma membrane while leaving organelle membranes largely intact.',
    effects: [{ target: 'membrane-lipid', kind: 'permeabilise', ec50: 1e-5, n: 2, emax: 0.9 }],
  }),
  c('digitonin', 'Digitonin', 'Detergents', {
    formula: 'C56H92O29', mw: 1229, D: 200, src: 'sambrook',
    use: 'Like saponin but sharper: at low concentration it selectively permeabilises the plasma membrane, which is how cytosol is separated from organelles in a living cell.',
    effects: [{ target: 'membrane-lipid', kind: 'permeabilise', ec50: 5e-6, n: 2, emax: 0.9 }],
  }),
  c('glutaraldehyde', 'Glutaraldehyde', 'Fixatives', {
    formula: 'C5H8O2', mw: 100.1, D: 900, src: 'sambrook',
    use: 'Cross-links proteins through their amine groups in seconds, preserving structure well enough for electron microscopy. It destroys most antigens in the process.',
    effects: [{ target: 'protein', kind: 'crosslink', ec50: 1e-3, n: 2, emax: 1 }],
  }),
  c('formaldehydeChem', 'Formaldehyde', 'Fixatives', {
    formula: 'CH2O', mw: 30.03, D: 1600, src: 'robbins',
    use: 'The standard fixative: it cross-links protein more gently and reversibly than glutaraldehyde, which is why antibodies can still find their targets afterwards.',
    hazard: 'A respiratory irritant and a recognised carcinogen. Represented by mechanism — protein and DNA cross-linking — only; real use requires a fume hood.',
    effects: [{ target: 'protein', kind: 'crosslink', ec50: 1e-2, n: 2, emax: 1 }],
  }),

  // ---------------------------------------------------------------- laboratory reagents
  c('cytochalasinD', 'Cytochalasin D', 'Reagents', {
    formula: 'C30H37NO6', mw: 507.6, D: 400, src: 'alberts',
    use: 'Caps the growing end of an actin filament, so the whole network stops turning over. Cells stop crawling and round up within minutes — the quickest way to show something needs actin.',
    effects: [{ target: 'actin', kind: 'inhibitor', ec50: 2e-7, n: 1.5, emax: 1 }],
  }),
  c('blebbistatin', 'Blebbistatin', 'Reagents', {
    formula: 'C18H16N2O2', mw: 292.3, D: 400, src: 'alberts',
    use: 'Stops myosin II specifically, so a cell keeps its actin but cannot pull on it. Muscle relaxes and dividing cells fail at the final pinch.',
    effects: [{ target: 'myosin', kind: 'inhibitor', ec50: 5e-6, n: 1.5, emax: 1 }],
  }),
  c('brefeldinA', 'Brefeldin A', 'Reagents', {
    formula: 'C16H24O4', mw: 280.4, D: 400, src: 'alberts',
    use: 'Collapses the Golgi back into the ER within minutes, so secretion stops completely. Used to trap cytokines inside immune cells for staining.',
    effects: [{ target: 'ARF1', kind: 'inhibitor', ec50: 1e-7, n: 1.5, emax: 1 }],
  }),
  c('rapamycinChem', 'Rapamycin', 'Reagents', {
    formula: 'C51H79NO13', mw: 914.2, D: 250, src: 'gg',
    use: 'Found in soil from Easter Island, it inhibits mTOR and so switches cells from growth to autophagy. It is a transplant drug, a stent coating and the best-studied lifespan-extending molecule in mice.',
    effects: [{ target: 'mTOR', kind: 'inhibitor', ec50: 1e-9, n: 1.5, emax: 1 }],
  }),
  c('tunicamycin', 'Tunicamycin', 'Reagents', {
    formula: 'C39H64N4O16', mw: 844.9, D: 300, src: 'alberts',
    use: 'Blocks the first step of N-linked glycosylation, so glycoproteins fold wrongly and the ER fills with them. A second, independent way to cause ER stress.',
    effects: [{ target: 'GPT', kind: 'inhibitor', ec50: 1e-7, n: 1.5, emax: 1 }],
  }),
  c('mg132', 'MG132', 'Reagents', {
    formula: 'C26H41N3O5', mw: 475.6, D: 350, src: 'alberts',
    use: 'Inhibits the proteasome, so everything tagged for destruction piles up instead. Used to catch short-lived proteins in the act of being degraded.',
    effects: [{ target: 'proteasome', kind: 'inhibitor', ec50: 5e-7, n: 1.5, emax: 1 }],
  }),
  c('actinomycinD', 'Actinomycin D', 'Reagents', {
    formula: 'C62H86N12O16', mw: 1255.4, D: 250, src: 'gg',
    use: 'Wedges into DNA and stops RNA polymerase, so transcription halts. It is also a chemotherapy drug for Wilms tumour and rhabdomyosarcoma.',
    effects: [{ target: 'RNA-polymerase', kind: 'inhibitor', ec50: 1e-8, n: 1.5, emax: 1 }],
  }),
  c('etoposideChem', 'Etoposide', 'Reagents', {
    formula: 'C29H32O13', mw: 588.6, D: 300, src: 'gg',
    use: 'Traps topoisomerase II while the DNA is cut, turning a repair enzyme into a source of double-strand breaks. Used both as chemotherapy and as a controlled way to damage DNA in the laboratory.',
    effects: [{ target: 'topoisomerase', kind: 'inhibitor', ec50: 1e-6, n: 1.5, emax: 1 }],
  }),
  c('hydrogenPeroxideChem', 'Hydrogen peroxide', 'Reagents', {
    formula: 'H2O2', mw: 34.01, D: 1400, halfLife: 600, src: 'alberts',
    use: 'A disinfectant, a signalling molecule at nanomolar levels, and the standard way to impose oxidative stress. Catalase destroys it so fast that the bubbles on a cut are the enzyme working.',
    effects: [{ target: 'protein', kind: 'oxidise', ec50: 1e-4, n: 1.5, emax: 1 }],
  }),
  c('tempol', 'TEMPOL', 'Reagents', {
    formula: 'C9H18NO2', mw: 172.2, D: 600, src: 'alberts',
    use: 'A stable radical that mimics superoxide dismutase, so it mops up superoxide catalytically. Used to show that an effect really does depend on reactive oxygen.',
    effects: [{ target: 'superoxide', kind: 'scavenge', ec50: 1e-5, n: 1, emax: 1 }],
  }),
  c('nacetylcysteine', 'N-acetylcysteine', 'Reagents', {
    formula: 'C5H9NO3S', mw: 163.2, D: 700, src: 'gg',
    use: 'Supplies the cysteine needed to make glutathione, which is why it is the antidote to paracetamol overdose. In culture it is the standard general antioxidant.',
    effects: [{ target: 'glutathione', kind: 'substrate', ec50: 1e-3, n: 1, emax: 1 }],
  }),
  c('doxycyclineChem', 'Doxycycline (as an inducer)', 'Reagents', {
    formula: 'C22H24N2O8', mw: 444.4, D: 400, src: 'sambrook',
    use: 'An antibiotic put to a second use: engineered promoters switch on or off in its presence, which is how a gene is turned on in a living mouse by changing its drinking water.',
    effects: [{ target: 'tetR', kind: 'inducer', ec50: 1e-7, n: 1.5, emax: 1 }, { target: 'ribosome-30S', kind: 'inhibitor', ec50: 2e-6, n: 1.5, emax: 1, cls: 'tetracycline', kingdoms: ['bacteria'] }],
  }),
  c('puromycin', 'Puromycin', 'Reagents', {
    formula: 'C22H29N7O5', mw: 471.5, D: 400, src: 'sambrook',
    use: 'Mimics a charged tRNA and gets stitched onto the growing chain, which then falls off the ribosome. It kills any cell that lacks a resistance gene, so it is the standard selection reagent.',
    effects: [{ target: 'ribosome', kind: 'inhibitor', ec50: 2e-6, n: 1.5, emax: 1 }],
  }),
  c('trypsinChem', 'Trypsin', 'Reagents', {
    formula: 'protein', mw: 23300, D: 90, src: 'sambrook',
    use: 'Cuts after lysine and arginine, which includes the adhesion proteins holding cells to a flask. Left too long it cuts surface receptors too, which is why the exposure is timed.',
    effects: [{ target: 'cadherin', kind: 'degrade', ec50: 1e-7, n: 1, emax: 1 }, { target: 'integrin-β1', kind: 'degrade', ec50: 1e-7, n: 1, emax: 1 }],
  }),
  c('lysozymeChem', 'Lysozyme', 'Reagents', {
    formula: 'protein', mw: 14300, D: 100, src: 'janeway',
    use: 'Cuts the sugar backbone of peptidoglycan, which bursts Gram-positive bacteria. It is in tears, saliva and egg white, and it was the first enzyme whose structure was solved.',
    effects: [{ target: 'peptidoglycan', kind: 'degrade', ec50: 1e-7, n: 1, emax: 1, kingdoms: ['bacteria'] }],
  }),
  c('proteinaseK', 'Proteinase K', 'Reagents', {
    formula: 'protein', mw: 28900, D: 85, src: 'sambrook',
    use: 'A fungal protease that keeps working in detergent and at 60 °C, which is why it is used to destroy every protein in a sample and leave the DNA intact.',
    effects: [{ target: 'protein', kind: 'degrade', ec50: 1e-7, n: 1, emax: 1 }],
  }),
  c('dnaseChem', 'DNase I', 'Reagents', {
    formula: 'protein', mw: 31000, D: 90, src: 'sambrook',
    use: 'Cuts free DNA, which stops dissolved genomes from making a cell suspension stringy. Inhaled, it thins the sputum in cystic fibrosis for the same reason.',
    effects: [{ target: 'DNA', kind: 'degrade', ec50: 1e-7, n: 1, emax: 1 }],
  }),

  // ---------------------------------------------------------------- plant and agricultural
  c('auxinIAA', 'Indole-3-acetic acid (auxin)', 'Plant hormones', {
    formula: 'C10H9NO2', mw: 175.2, D: 600, src: 'taiz',
    use: 'The hormone that makes a plant grow towards light and roots grow down. It is moved cell to cell by specific exporters, which is what gives a plant direction at all.',
    effects: [{ target: 'auxin-R', kind: 'agonist', receptor: 'TIR1', ec50: 1e-8, n: 1, emax: 1, kingdoms: ['plant'] }],
  }),
  c('abscisicAcid', 'Abscisic acid', 'Plant hormones', {
    formula: 'C15H20O4', mw: 264.3, D: 500, src: 'taiz',
    use: 'The drought hormone: it closes stomata within minutes and keeps seeds dormant. A plant that cannot make it wilts in ordinary soil.',
    effects: [{ target: 'PYR1', kind: 'agonist', receptor: 'PYR1', ec50: 1e-7, n: 1, emax: 1, kingdoms: ['plant'] }],
  }),
  c('ethyleneChem', 'Ethylene', 'Plant hormones', {
    formula: 'C2H4', mw: 28.05, D: 1500, src: 'taiz',
    use: 'A gas hormone that ripens fruit, and the reason one ripe banana ripens the whole bowl. Commercial fruit is shipped unripe and gassed with it on arrival.',
    effects: [{ target: 'ethylene-R', kind: 'antagonist', receptor: 'ETR1', ec50: 1e-9, n: 1, emax: 1, kingdoms: ['plant'] }],
  }),
  c('glyphosate', 'Glyphosate', 'Agrochemicals', {
    formula: 'C3H8NO5P', mw: 169.1, D: 600, src: 'taiz',
    use: 'Blocks EPSP synthase, an enzyme in the pathway that makes aromatic amino acids. Animals do not have that pathway at all, which is the basis of its selectivity.',
    hazard: 'An agricultural herbicide. Represented by mechanism of action only; classification of its human health risk remains disputed between agencies.',
    effects: [{ target: 'EPSPS', kind: 'inhibitor', ec50: 1e-5, n: 1.5, emax: 1, kingdoms: ['plant', 'bacteria'] }],
  }),
  c('paraquatChem', 'Paraquat', 'Agrochemicals', {
    formula: 'C12H14N2', mw: 186.3, D: 600, src: 'gg',
    use: 'Steals electrons from photosystem I and hands them to oxygen, producing superoxide faster than any cell can cope with. It is used in the laboratory precisely because its oxidative mechanism is so clean.',
    hazard: 'Highly toxic herbicide with no antidote; banned or restricted in many countries. Represented by mechanism — redox cycling and superoxide generation — only.',
    effects: [{ target: 'photosystem-I', kind: 'redoxCycle', ec50: 1e-6, n: 1.5, emax: 1 }, { target: 'superoxide', kind: 'generate', ec50: 1e-5, n: 1.5, emax: 1 }],
  }),
  c('atrazine', 'Atrazine', 'Agrochemicals', {
    formula: 'C8H14ClN5', mw: 215.7, D: 550, src: 'taiz',
    use: 'Binds the D1 protein of photosystem II and stops electron transfer, so the plant bleaches. Resistant weeds carry a single changed amino acid at that site.',
    hazard: 'A restricted herbicide, banned in the European Union. Represented by mechanism of action only.',
    effects: [{ target: 'photosystem-II', kind: 'inhibitor', ec50: 1e-7, n: 1.5, emax: 1, kingdoms: ['plant'] }],
  }),
  c('neonicotinoid', 'Imidacloprid', 'Agrochemicals', {
    formula: 'C9H10ClN5O2', mw: 255.7, D: 550, src: 'gg',
    use: 'Locks open the insect nicotinic receptor, which it binds far more tightly than the mammalian one. Sub-lethal doses impair honeybee navigation and memory.',
    hazard: 'An insecticide restricted for outdoor use in the European Union because of harm to pollinators. Mechanism of action only.',
    effects: [{ target: 'neonicotinoid-site', kind: 'agonist', receptor: 'nAChR-insect', ec50: 1e-8, n: 1.5, emax: 1 }],
  }),
  c('rotenoneChem', 'Rotenone', 'Agrochemicals', {
    formula: 'C23H22O6', mw: 394.4, D: 400, src: 'gg',
    use: 'A plant-derived inhibitor of mitochondrial complex I. Used for decades as a fish poison, and in the laboratory to model the dopamine neuron loss of Parkinson\'s disease.',
    hazard: 'Toxic pesticide. Represented by mechanism — complex I inhibition — only.',
    effects: [{ target: 'mitochondrial-complex-I', kind: 'inhibitor', ec50: 5e-9, n: 1.5, emax: 1 }],
  }),

  // ---------------------------------------------------------------- toxins, by mechanism only
  c('tetrodotoxinChem', 'Tetrodotoxin', 'Toxins', {
    formula: 'C11H17N3O8', mw: 319.3, D: 500, src: 'hille',
    use: 'Plugs the outer mouth of the voltage-gated sodium channel with near-perfect specificity, which is how those channels were characterised in the first place.',
    hazard: 'A potent natural neurotoxin found in pufferfish and some other animals. Represented strictly by mechanism of action — selective Nav blockade causing paralysis — with no information on sources, extraction or handling.',
    effects: [{ target: 'Nav', kind: 'blocker', ec50: 1e-8, n: 1, emax: 1 }],
  }),
  c('saxitoxinChem', 'Saxitoxin', 'Toxins', {
    formula: 'C10H17N7O4', mw: 299.3, D: 500, src: 'hille',
    use: 'Blocks the same sodium channel site as tetrodotoxin from a completely different chemical scaffold — the reason shellfish beds are tested for it before harvest.',
    hazard: 'The agent of paralytic shellfish poisoning, produced by certain algal blooms. Mechanism of action only; monitoring limits are set by food-safety regulators.',
    effects: [{ target: 'Nav', kind: 'blocker', ec50: 2e-8, n: 1, emax: 1 }],
  }),
  c('batrachotoxinChem', 'Batrachotoxin', 'Toxins', {
    formula: 'C31H42N2O6', mw: 538.7, D: 400, src: 'hille',
    use: 'Does the opposite of tetrodotoxin: it holds the sodium channel permanently open, so the nerve cannot reset. Found in poison dart frogs, which acquire it from their diet.',
    hazard: 'An extremely potent natural neurotoxin. Represented only as a mechanism — persistent Nav activation — with no sourcing or handling information.',
    effects: [{ target: 'Nav', kind: 'persistentActivator', ec50: 1e-8, n: 1, emax: 1 }],
  }),
  c('conotoxinChem', 'ω-Conotoxin', 'Toxins', {
    formula: 'peptide', mw: 2639, D: 200, src: 'hille',
    use: 'A cone snail peptide that blocks the N-type calcium channel carrying pain signals into the spinal cord. A synthetic version is a licensed analgesic.',
    hazard: 'A venom peptide. Mechanism of action only — selective Cav2.2 blockade.',
    effects: [{ target: 'Cav2.2', kind: 'blocker', ec50: 1e-9, n: 1, emax: 1 }],
  }),
  c('alphaBungarotoxin', 'α-Bungarotoxin', 'Toxins', {
    formula: 'peptide', mw: 7983, D: 110, src: 'hille',
    use: 'Binds the muscle nicotinic receptor essentially irreversibly, which is how that receptor was first purified and how myasthenia gravis was explained.',
    hazard: 'A snake venom peptide. Mechanism of action only — irreversible nicotinic receptor blockade at the neuromuscular junction.',
    effects: [{ target: 'nicotinic', kind: 'blocker', receptor: 'nAChR', ec50: 1e-9, n: 1, emax: 1 }],
  }),
  c('alphaAmanitin', 'α-Amanitin', 'Toxins', {
    formula: 'C39H54N10O14S', mw: 918.9, D: 300, src: 'alberts',
    use: 'Jams RNA polymerase II, so the cell cannot make messenger RNA at all. It is the reason death cap poisoning destroys the liver, and a standard laboratory tool for blocking transcription.',
    hazard: 'The lethal toxin of Amanita mushrooms. Represented by mechanism of action only — irreversible RNA polymerase II inhibition.',
    effects: [{ target: 'RNA-polymerase-II', kind: 'inhibitor', ec50: 1e-8, n: 1.5, emax: 1 }],
  }),
  c('ricinMechanism', 'Ribosome-inactivating lectin (ricin class)', 'Toxins', {
    formula: 'protein', mw: 60000, D: 60, src: 'alberts',
    use: 'Represented only as a mechanism: the B chain binds a cell surface sugar, the A chain reaches the cytosol and clips one adenine out of the large ribosomal subunit, which stops translation permanently.',
    hazard: 'A regulated select agent. This entry models the mechanism — catalytic depurination of 28S rRNA — and deliberately carries no information about sources, preparation or handling.',
    effects: [{ target: 'ribosome', kind: 'inhibitor', ec50: 1e-11, n: 1, emax: 1, kingdoms: ['mammal'] }],
  }),
  c('botulinumMechanism', 'SNARE-cleaving neurotoxin (botulinum class)', 'Toxins', {
    formula: 'protein', mw: 150000, D: 40, src: 'gg',
    use: 'Cuts the SNARE proteins a nerve terminal needs to release acetylcholine, so the muscle cannot be told to contract. The same mechanism, in microgram doses, treats dystonia and spasticity.',
    hazard: 'A regulated select agent, and separately a licensed medicine. This entry models the mechanism — SNAP-25 and VAMP cleavage — only, with no information on sources or preparation.',
    effects: [{ target: 'SNAP25', kind: 'cleave', ec50: 1e-12, n: 1, emax: 1 }],
  }),
  c('tetanusMechanism', 'VAMP-cleaving neurotoxin (tetanus class)', 'Toxins', {
    formula: 'protein', mw: 150000, D: 40, src: 'gg',
    use: 'The mirror image of the botulinum mechanism: it travels up the nerve to the spinal cord and cuts the SNARE proteins of inhibitory neurons, so muscles cannot be told to relax.',
    hazard: 'A bacterial neurotoxin, prevented by routine vaccination. Mechanism of action only — VAMP cleavage in inhibitory interneurons.',
    effects: [{ target: 'VAMP2', kind: 'cleave', ec50: 1e-12, n: 1, emax: 1 }],
  }),
  c('diphtheriaMechanism', 'EF-2 ribosylating toxin (diphtheria class)', 'Toxins', {
    formula: 'protein', mw: 58000, D: 60, src: 'murray',
    use: 'Adds an ADP-ribose group to elongation factor 2, which stops protein synthesis for good. A single molecule in the cytosol is enough to kill the cell.',
    hazard: 'A bacterial exotoxin, prevented by vaccination. Mechanism of action only; the engineered form is used in licensed targeted cancer therapies.',
    effects: [{ target: 'EEF2', kind: 'ribosylate', ec50: 1e-12, n: 1, emax: 1, kingdoms: ['mammal'] }],
  }),
  c('choleraMechanism', 'Gs-locking toxin (cholera class)', 'Toxins', {
    formula: 'protein', mw: 84000, D: 55, src: 'murray',
    use: 'Locks the Gs protein in its active state, so adenylate cyclase never switches off. Cyclic AMP rises, chloride pours out of the gut and water follows it.',
    hazard: 'A bacterial enterotoxin. Mechanism of action only; the non-toxic B subunit is widely used as a laboratory tracer.',
    effects: [{ target: 'Gs-alpha', kind: 'ribosylate', ec50: 1e-10, n: 1, emax: 1 }, { target: 'CFTR', kind: 'activator', ec50: 1e-10, n: 1, emax: 1 }],
  }),
  c('pertussisMechanism', 'Gi-blocking toxin (pertussis class)', 'Toxins', {
    formula: 'protein', mw: 105000, D: 50, src: 'murray',
    use: 'Modifies Gi so it can no longer inhibit adenylate cyclase. Because it blocks one specific branch of signalling, it is the standard tool for testing whether a receptor couples through Gi.',
    hazard: 'A bacterial toxin, prevented by vaccination. Mechanism of action only.',
    effects: [{ target: 'Gi-alpha', kind: 'ribosylate', ec50: 1e-10, n: 1, emax: 1 }],
  }),
  c('poreFormingMechanism', 'Cholesterol-dependent pore-forming toxin', 'Toxins', {
    formula: 'protein', mw: 53000, D: 65, src: 'murray',
    use: 'Oligomerises on any membrane containing cholesterol and punches a pore tens of nanometres across. Streptococcal and listerial toxins work this way, and at low dose it is used deliberately to permeabilise cells.',
    hazard: 'A bacterial cytolysin. Mechanism of action only — cholesterol-dependent pore formation.',
    effects: [{ target: 'membrane-lipid', kind: 'pore', ec50: 1e-9, n: 2, emax: 1 }],
  }),
  c('cyanideMechanism', 'Cytochrome oxidase inhibitor (cyanide class)', 'Toxins', {
    formula: 'CN−', mw: 26.02, D: 1700, src: 'gg',
    use: 'Binds the iron of cytochrome c oxidase, so the electron transport chain stops at the last step. Oxygen is still in the blood, which is why the tissues are pink and the person is dying.',
    hazard: 'A rapidly acting metabolic poison. Mechanism of action only — complex IV inhibition; antidotes work by providing an alternative binding site.',
    effects: [{ target: 'mitochondrial-complex-IV', kind: 'inhibitor', ec50: 1e-5, n: 1.5, emax: 1 }],
  }),
  c('organophosphateMechanism', 'Acetylcholinesterase inhibitor (organophosphate class)', 'Toxins', {
    formula: 'varies', mw: 250, D: 500, src: 'gg',
    use: 'Phosphorylates the active site of acetylcholinesterase, so acetylcholine accumulates and every cholinergic synapse fires continuously. The same mechanism, used gently, treats myasthenia and glaucoma.',
    hazard: 'This covers insecticides and chemical warfare agents alike. Represented strictly by mechanism — covalent cholinesterase inhibition, reversible early with an oxime — and carries no information on identity, synthesis or sourcing of any specific agent.',
    effects: [{ target: 'acetylcholinesterase', kind: 'inhibitor', ec50: 1e-8, n: 1.5, emax: 1 }],
  }),
  c('heavyMetalMechanism', 'Thiol-binding heavy metal (mercury/lead class)', 'Toxins', {
    formula: 'varies', mw: 200, D: 700, src: 'gg',
    use: 'Binds protein cysteine thiols indiscriminately, so enzymes across the cell lose activity at once. Lead additionally mimics calcium, which is how it damages the developing brain.',
    hazard: 'Environmental toxic metals. Mechanism of action only — thiol binding and calcium mimicry; chelation is the clinical countermeasure.',
    effects: [{ target: 'protein', kind: 'bindThiol', ec50: 1e-6, n: 1.5, emax: 1 }],
  }),
];
