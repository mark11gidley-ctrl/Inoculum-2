// LAB TOOLS metadata. The bench behaviour lives in src/ui/labtools.js; this is the catalogue
// shown in the palette and the encyclopedia.
const t = (id, name, cat, glyph, o) => ({ id, name, cat, glyph, ...o });

export const TOOLS = [
  t('microscope', 'Light microscope', 'Microscopy', '🔬', {
    sub: 'Brightfield, phase, darkfield, DIC',
    desc: 'Objectives 4×, 10×, 40× and 100× oil, with coarse and fine focus and an iris diaphragm. Total magnification is objective × eyepiece (10×), so 40× gives 400×.',
    detail: 'Resolution is limited by diffraction: d = 0.61 λ / NA. With λ = 550 nm and a 1.25 NA oil lens that is about 270 nm, which is why bacteria are visible but ribosomes are not. Closing the diaphragm adds contrast but costs resolution.',
    src: 'murray',
  }),
  t('fluormicro', 'Fluorescence microscope', 'Microscopy', '🟢', {
    sub: 'Multi-channel, filter cubes',
    desc: 'Excites each fluorophore at its own wavelength and images the longer-wavelength emission through a dichroic mirror and emission filter.',
    detail: 'Channels here: DAPI (nucleus, 358/461 nm), GFP (488/509), MitoTracker (579/599) and propidium iodide (535/617, dead cells only). The Stokes shift is what makes the separation possible.',
    src: 'alberts',
  }),
  t('em', 'Electron microscope view', 'Microscopy', '⚫', {
    sub: 'TEM-style greyscale ultrastructure',
    desc: 'Electrons have a far shorter wavelength than light, so a TEM resolves to ~0.1 nm and shows membranes, cristae and ribosomes.',
    detail: 'Samples must be fixed, dehydrated, embedded, sectioned to 70 nm and stained with heavy metals — the cell is dead, and artefacts are a real risk. Nothing living is ever seen in a TEM.',
    src: 'alberts',
  }),
  t('pipette', 'Micropipettes (P2–P1000)', 'Liquid handling', '💧', {
    sub: 'Accurate transfer from 0.2 µL to 1000 µL',
    desc: 'An air-displacement pipette with a disposable tip. Use the smallest pipette that covers the volume: a P1000 set to 2 µL is wildly inaccurate.',
    detail: 'Working ranges: P2 0.2–2 µL, P20 2–20 µL, P200 20–200 µL, P1000 100–1000 µL. Accuracy is about ±1% at full volume and much worse below 10% of range. Push to the first stop to draw, the second to expel.',
    src: 'murray',
  }),
  t('centrifuge', 'Centrifuge', 'Separation', '🌀', {
    sub: 'Pellet cells by relative centrifugal force',
    desc: 'Spinning converts rotor speed into RCF: g = 1.118 × 10⁻⁵ × r(cm) × rpm². Denser particles sediment first.',
    detail: 'Typical settings: 300 × g for 5 min to pellet mammalian cells gently, 5000 × g for bacteria, 100 000 × g for membranes and ribosomes (ultracentrifuge). Too fast and mammalian cells lyse.',
    src: 'alberts',
  }),
  t('incubator', 'CO₂ incubator', 'Culture', '🌡', {
    sub: '37 °C, 5% CO₂, humidified',
    desc: 'Holds temperature, CO₂ and humidity steady. The 5% CO₂ balances the bicarbonate buffer in the medium to pH 7.4.',
    detail: 'Bacterial incubators run at 37 °C without CO₂; fungi at 25–30 °C; plant tissue at 25 °C with a light cycle. Humidity stops the medium evaporating and becoming hypertonic.',
    src: 'murray',
  }),
  t('bsc', 'Biosafety cabinet', 'Culture', '🛡', {
    sub: 'Class II laminar flow',
    desc: 'HEPA-filtered downflow protects the culture, and an inward air curtain at the sash protects the worker. Exhaust is HEPA-filtered.',
    detail: 'Class II is standard for BSL-2 work (cell culture, most bacteria). It is not a fume hood: volatile chemicals are not removed. Keep work 10 cm inside the sash and do not block the grilles.',
    src: 'who',
  }),
  t('hemocytometer', 'Haemocytometer + trypan blue', 'Counting', '🔢', {
    sub: 'Cell count and viability',
    desc: 'A ruled chamber 0.1 mm deep. Each large square is 1 mm², so one square holds 0.1 µL; cells/mL = mean count per square × 10⁴ × dilution.',
    detail: 'Trypan blue is excluded by intact membranes, so only dead cells stain blue. Viability = live / total × 100. Above 0.4% trypan blue, or after 5 minutes, live cells start to stain too.',
    src: 'alberts',
  }),
  t('spectro', 'Spectrophotometer (OD600)', 'Counting', '📈', {
    sub: 'Turbidity of a bacterial culture',
    desc: 'Light scattering at 600 nm tracks bacterial density. For E. coli, OD600 of 1.0 ≈ 8 × 10⁸ cells/mL in a 1 cm path.',
    detail: 'Above OD 0.8 the relationship bends because of multiple scattering — dilute before reading. Beer–Lambert (A = εcl) applies to absorbing solutions; for cells it is scatter, not absorbance.',
    src: 'bionumbers',
  }),
  t('flow', 'Flow cytometer', 'Counting', '📊', {
    sub: 'Per-cell scatter and fluorescence',
    desc: 'Cells pass single file through a laser. Forward scatter scales with size, side scatter with internal complexity (granularity), and detectors read each fluorescence channel.',
    detail: 'Typical use: gate lymphocytes on FSC/SSC, then count CD4⁺ cells; or stain with PI to measure DNA content and read the cell-cycle distribution (G1 peak, S shoulder, G2/M peak at twice the intensity).',
    src: 'janeway',
  }),
  t('patch', 'Patch clamp', 'Electrophysiology', '⚡', {
    sub: 'Whole-cell current and voltage clamp',
    desc: 'A fire-polished glass pipette seals onto the membrane (>1 GΩ), then suction breaks the patch to give electrical access to the whole cell.',
    detail: 'Current clamp injects current and records voltage (action potentials); voltage clamp holds the voltage and records current (channel kinetics). Hodgkin and Huxley did the equivalent with the squid giant axon in 1952.',
    src: 'hh',
  }),
  t('gel', 'Gel electrophoresis', 'Molecular', '🧬', {
    sub: 'Separate DNA by size',
    desc: 'DNA is uniformly negative, so it moves towards the anode. Migration distance varies with the log of fragment length in base pairs.',
    detail: 'Agarose percentage sets the range: 0.7% resolves 1–20 kb, 2% resolves 100–2000 bp. A ladder of known sizes runs alongside. Stain with a DNA-binding dye and read under UV or blue light.',
    src: 'alberts',
  }),
  t('pcr', 'PCR thermal cycler', 'Molecular', '🔁', {
    sub: 'Denature 95 °C, anneal 55–65 °C, extend 72 °C',
    desc: 'Each cycle doubles the target: 2ⁿ amplification, so 30 cycles from a single molecule give ~10⁹ copies if efficiency were perfect.',
    detail: 'Annealing temperature is set about 5 °C below the primer melting temperature. Taq polymerase extends at ~1 kb/min at 72 °C. Efficiency is really 90–100%, and the reaction plateaus when reagents run out.',
    src: 'alberts',
  }),
  t('elisa', 'ELISA plate reader', 'Molecular', '🧪', {
    sub: 'Quantify an antigen or antibody',
    desc: 'Sandwich ELISA: capture antibody, sample, detection antibody, enzyme conjugate, substrate. Colour intensity is proportional to the amount captured.',
    detail: 'Read against a standard curve fitted with a four-parameter logistic. Samples must fall on the linear part of the curve; above the top standard, dilute and repeat.',
    src: 'janeway',
  }),
  t('western', 'Western blot', 'Molecular', '🩹', {
    sub: 'Detect a specific protein by size',
    desc: 'SDS-PAGE separates denatured proteins by molecular weight, they are transferred to a membrane, then a primary and an enzyme-linked secondary antibody reveal the band.',
    detail: 'SDS gives every protein a uniform negative charge-to-mass ratio, so migration depends on size alone. A loading control (GAPDH, actin) shows the lanes were loaded equally.',
    src: 'alberts',
  }),
  t('agar', 'Agar plates & streaking', 'Microbiology', '🥣', {
    sub: 'Isolate single colonies',
    desc: 'A four-quadrant streak dilutes the inoculum across the plate until single cells are separated. Each gives one colony — a clone of about 10⁸ cells.',
    detail: 'Blood agar shows haemolysis (beta for group A strep), MacConkey selects Gram-negatives and shows lactose fermentation, chocolate agar grows fastidious organisms. Flame or discard the loop between quadrants.',
    src: 'murray',
  }),
  t('disk', 'Disk diffusion (Kirby–Bauer)', 'Microbiology', '⭕', {
    sub: 'Antibiotic sensitivity testing',
    desc: 'Antibiotic diffuses from a paper disk into the agar, creating a gradient. Where the concentration exceeds the MIC, no growth occurs — a clear zone.',
    detail: 'Zone diameter is measured in millimetres and compared with CLSI/EUCAST breakpoints for sensitive, intermediate or resistant. A bigger zone means a lower MIC, but only within the same drug.',
    src: 'murray',
  }),
  t('gram', 'Gram stain workflow', 'Microbiology', '🟣',  {
    sub: 'Crystal violet, iodine, decolourise, safranin',
    desc: 'The thick peptidoglycan of Gram-positives traps the crystal violet–iodine complex through the alcohol step, so they stay purple; Gram-negatives lose it and take up the pink counterstain.',
    detail: 'Over-decolourising turns Gram-positives pink — the commonest error. Mycobacteria stain poorly either way because of their waxy wall, and need the Ziehl–Neelsen acid-fast stain.',
    src: 'murray',
  }),
  t('autoclave', 'Autoclave', 'Safety', '♨', {
    sub: '121 °C, 15 psi, 15 minutes',
    desc: 'Saturated steam under pressure kills bacterial spores, which survive boiling. Dry heat at the same temperature is far less effective because steam transfers heat so much better.',
    detail: 'Sterilisation follows D and z values: for Geobacillus spores D₁₂₁ ≈ 1.5 min and z ≈ 10 °C, so 15 minutes gives ~10 log reductions. Biological indicators confirm each load.',
    src: 'murray',
  }),
];
